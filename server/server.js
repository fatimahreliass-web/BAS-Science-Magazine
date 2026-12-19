const express = require("express");
const path = require("path");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const contentDatabase = require("./content-db");
const registerArticleLikes = require("./article-likes");

const publicationCopy = "https://bas-science-publication.fatima-elias-bashaer.chatgpt.site";

const magazineSections = [
    {"id":1,"slug":"science-unlocked","name_en":"Science Unlocked","name_ar":"العلوم بين أيدينا","name_fr":"La science décryptée"},
    {"id":2,"slug":"science-on-a-plate","name_en":"Science on a Plate","name_ar":"العلم على مائدتنا","name_fr":"La science dans l’assiette"},
    {"id":3,"slug":"future-lab","name_en":"Future Lab","name_ar":"مختبر المستقبل","name_fr":"Le labo du futur"},
    {"id":4,"slug":"planet-earth","name_en":"Planet Earth","name_ar":"كوكب الأرض","name_fr":"Planète Terre"},
    {"id":5,"slug":"mind-lab","name_en":"Mind Lab","name_ar":"مختبر العقل","name_fr":"Le labo du cerveau"},
    {"id":6,"slug":"inside-life","name_en":"Inside Life","name_ar":"داخل عالم الحياة","name_fr":"Au cœur du vivant"},
    {"id":7,"slug":"science-voices","name_en":"Science Voices","name_ar":"أصوات علمية","name_fr":"Voix de la science"},
    {"id":8,"slug":"science-in-action","name_en":"Science in Action","name_ar":"العلم في العمل","name_fr":"La science en action"},
    {"id":9,"slug":"science-playground","name_en":"Science Playground","name_ar":"ملعب العلوم","name_fr":"La science en jeu"},
];

// Only use this for representations that never depend on the visitor's session.
function cachePublicResponse(res, seconds = 60) {
    res.set("Cache-Control", "public, max-age=0, must-revalidate");
    res.set("Vercel-CDN-Cache-Control", "public, s-maxage=" + seconds);
}

function articleSummary(article) {
    const { content_en, content_ar, content_fr, ...summary } = article;
    return summary;
}

async function sortByLikes(req, articles) {
    try {
        const totals = await registerArticleLikes.likeTotals(req);
        const counts = new Map(totals.map(row => [String(row.article_id), Number(row.likes)]));
        const likes = article => counts.get(String(article.id)) ?? 0;
        articles.sort((a, b) => likes(b) - likes(a));
    } catch (error) {
        console.error("ARTICLE RANKING ERROR:", error.code || error.message);
    }
}

async function servePublishedCopy(req, res, collection) {
    // Keep the existing public links readable when Supabase is unavailable.
    // Admin writes and likes continue to use Supabase.
    try {
        const file = collection === "articles" && req.query.order === "likes"
            ? "articles-ranked"
            : collection;
        let rows = magazineSections;
        if (collection !== "categories") {
            const response = await fetch(publicationCopy + "/data/" + file + ".json", {
                signal: AbortSignal.timeout(5000)
            });
            if (!response.ok) return false;
            rows = await response.json();
            if (file === "articles-ranked" && Array.isArray(rows)) await sortByLikes(req, rows);
        }
        if (!Array.isArray(rows) || rows.length === 0) return false;

        const mediaFields = {
            students: ["photo"],
            articles: ["main_image"],
            issues: ["cover_image", "pdf_file"]
        };
        function withMedia(row) {
            const result = { ...row };
            for (const field of mediaFields[collection] ?? []) {
                if (result[field]?.startsWith("/images/")) {
                    result[field] = publicationCopy + result[field];
                }
            }
            return file.startsWith("articles") && req.query.view === "summary" ? articleSummary(result) : result;
        }

        res.set("Cache-Control", "no-store");
        res.set("X-BAS-Data-Source", "published-copy");
        if (req.params.id != null) {
            const row = rows.find(item => String(item.id) === req.params.id);
            if (row) res.json(withMedia(row));
            else res.status(404).json({ success: false, message: "Not found." });
        } else {
            res.json(rows.map(withMedia));
        }
        return true;
    } catch (error) {
        console.error("Published magazine copy could not be loaded:", error.message);
        return false;
    }
}

const app = express();
const PORT = process.env.PORT || 3000;

/* =========================================================
   BASIC MIDDLEWARE
========================================================= */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================================================
   AUTHENTICATION - VERCEL SAFE
========================================================= */

const AUTH_COOKIE = "bas_admin_token";

const AUTH_SECRET = process.env.SESSION_SECRET || (process.env.SUPABASE_SECRET_KEY
    ? crypto.createHmac("sha256", process.env.SUPABASE_SECRET_KEY).update("BAS admin sessions").digest("hex")
    : crypto.randomBytes(32).toString("hex"));

const AUTH_MAX_AGE = 1000 * 60 * 60 * 8; // 8 hours


function parseCookies(req) {
    const header = req.headers.cookie || "";

    const cookies = {};

    header.split(";").forEach(part => {
        const index = part.indexOf("=");

        if (index === -1) return;

        const key = part.slice(0, index).trim();
        const value = part.slice(index + 1).trim();

        try {
            cookies[key] = decodeURIComponent(value);
        } catch {
            cookies[key] = value;
        }
    });

    return cookies;
}


function createAuthToken(user) {
    const payload = {
        id: user.id,
        username: user.username,
        exp: Date.now() + AUTH_MAX_AGE
    };

    const encoded = Buffer
        .from(JSON.stringify(payload))
        .toString("base64url");

    const signature = crypto
        .createHmac("sha256", AUTH_SECRET)
        .update(encoded)
        .digest("base64url");

    return encoded + "." + signature;
}


function verifyAuthToken(token) {
    try {
        if (!token) return null;

        const parts = token.split(".");

        if (parts.length !== 2) return null;

        const encoded = parts[0];
        const signature = parts[1];

        const expected = crypto
            .createHmac("sha256", AUTH_SECRET)
            .update(encoded)
            .digest("base64url");

        const signatureBuffer = Buffer.from(signature);
        const expectedBuffer = Buffer.from(expected);

        if (
            signatureBuffer.length !== expectedBuffer.length
        ) {
            return null;
        }

        if (
            !crypto.timingSafeEqual(
                signatureBuffer,
                expectedBuffer
            )
        ) {
            return null;
        }

        const payload = JSON.parse(
            Buffer
                .from(encoded, "base64url")
                .toString("utf8")
        );

        if (!payload.exp || payload.exp < Date.now()) {
            return null;
        }

        return payload;

    } catch (error) {
        return null;
    }
}


function getLoggedInUser(req) {
    const cookies = parseCookies(req);

    return verifyAuthToken(
        cookies[AUTH_COOKIE]
    );
}


function requireLogin(req, res, next) {

    const user = getLoggedInUser(req);

    if (user) {
        req.user = user;
        return next();
    }

    return res.status(401).json({
        success: false,
        message: "Authentication required."
    });
}


app.use("/api", (req, res, next) => {
    req.contentDb = contentDatabase(req, Boolean(getLoggedInUser(req)));
    next();
});

/* =========================================================
   LOGIN
========================================================= */

app.post("/api/login", async (req, res) => {

    try {

        const { username, password } = req.body;

        if (!username || !password) {

            return res.status(400).json({
                success: false,
                message: "Username and password are required."
            });
        }


        const user = await req.contentDb.getOne(
            "users",
            "username",
            username
        );


        if (!user) {

            return res.status(401).json({
                success: false,
                message: "Invalid username or password. To activate the magazine admin account, use the owner setup link."
            });
        }


        const validPassword =
            bcrypt.compareSync(
                password,
                user.password_hash
            );


        if (!validPassword) {

            return res.status(401).json({
                success: false,
                message: "Invalid username or password. To activate the magazine admin account, use the owner setup link."
            });
        }


        const token = createAuthToken(user);


        const isProduction =
            process.env.VERCEL === "1";


        const securePart =
            isProduction ? "; Secure" : "";


        res.setHeader(
            "Set-Cookie",
            `${AUTH_COOKIE}=${encodeURIComponent(token)}; Max-Age=${AUTH_MAX_AGE / 1000}; Path=/; HttpOnly; SameSite=Lax${securePart}`
        );


        return res.json({
            success: true,
            message: "Login successful.",
            username: user.username
        });

    } catch (error) {

        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});


/* =========================================================
   CHECK AUTH
========================================================= */

app.get("/api/auth", (req, res) => {

    const user = getLoggedInUser(req);

    if (user) {

        return res.json({
            loggedIn: true,
            user: {
                id: user.id,
                username: user.username
            }
        });
    }

    return res.json({
        loggedIn: false
    });
});


/* =========================================================
   LOGOUT
========================================================= */

app.post("/api/logout", (req, res) => {

    const isProduction =
        process.env.VERCEL === "1";

    const securePart =
        isProduction ? "; Secure" : "";


    res.setHeader(
        "Set-Cookie",
        `${AUTH_COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${securePart}`
    );


    return res.json({
        success: true
    });
});


/* =========================================================
   STATUS
========================================================= */

app.get("/api/status", async (req, res) => {

    try {

        const categories =
            await req.contentDb.getAll("categories");

        const issues =
            await req.contentDb.getAll("issues");

        const students =
            await req.contentDb.getAll("students");

        const articles =
            await req.contentDb.getAll("articles");


        return res.json({
            success: true,

            database: process.env.VERCEL === "1" ? "magazine" : "supabase",

            counts: {
                categories: categories.length,
                issues: issues.length,
                students: students.length,
                articles: articles.length
            }
        });

    } catch (error) {

        console.error("STATUS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to read database status."
        });
    }
});


/* =========================================================
   FILE UPLOAD
   VERCEL SAFE - MEMORY STORAGE
========================================================= */

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: { fileSize: 4 * 1024 * 1024 },
});


app.post(
    "/api/upload",
    requireLogin,
    upload.single("file"),
    async (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: "No file uploaded."
                });
            }


            if (process.env.VERCEL === "1") {
                return res.json(await req.contentDb.upload(req.file));
            }

            const extension =
                path.extname(
                    req.file.originalname
                );


            const originalName =
                path.basename(
                    req.file.originalname,
                    extension
                );


            const safeName =
                originalName
                    .replace(
                        /[^a-zA-Z0-9-_]/g,
                        "-"
                    );


            const fileName =
                `${Date.now()}-${safeName}${extension}`;


            const supabase =
                require("./supabase");


            const {
                data,
                error
            } = await supabase.storage
                .from("bas-media")
                .upload(
                    fileName,
                    req.file.buffer,
                    {
                        contentType:
                            req.file.mimetype,

                        upsert: false
                    }
                );


            if (error) {
                throw error;
            }


            const {
                data: publicData
            } = supabase.storage
                .from("bas-media")
                .getPublicUrl(
                    data.path
                );


            return res.json({
                success: true,
                url: publicData.publicUrl,
                path: data.path,
                fileName
            });

        } catch (error) {

            console.error(
                "UPLOAD ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Upload failed.",
                error: error.message
            });
        }
    }
);


/* =========================================================
   ISSUES
========================================================= */


/* GET ALL ISSUES */

app.get("/api/issues", async (req, res) => {

    try {

        const issues =
            await req.contentDb.getAll(
                "issues",
                {
                    order: {
                        column: "issue_number",
                        ascending: false
                    }
                }
            );


        if (req.query.view === "public") cachePublicResponse(res);
        return res.json(issues);

    } catch (error) {

        console.error(
            "GET ISSUES ERROR:",
            error
        );
        if (await servePublishedCopy(req, res, "issues")) return;

        return res.status(500).json({
            success: false,
            message: "Failed to load issues."
        });
    }
});


/* GET ONE ISSUE */

app.get("/api/issues/:id", async (req, res) => {

    try {

        const issue =
            await req.contentDb.getOne(
                "issues",
                "id",
                req.params.id
            );


        if (!issue) {

            return res.status(404).json({
                success: false,
                message: "Issue not found."
            });
        }


        return res.json(issue);

    } catch (error) {

        console.error(
            "GET ISSUE ERROR:",
            error
        );
        if (await servePublishedCopy(req, res, "issues")) return;

        return res.status(500).json({
            success: false,
            message: "Failed to load issue."
        });
    }
});


/* CREATE ISSUE */

app.post(
    "/api/issues",
    requireLogin,
    async (req, res) => {

        try {

            const issue =
                await req.contentDb.insert(
                    "issues",
                    req.body
                );


            return res.json({
                success: true,
                issue
            });

        } catch (error) {

            console.error(
                "CREATE ISSUE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to create issue.",
                error: error.message
            });
        }
    }
);


/* UPDATE ISSUE */

app.put(
    "/api/issues/:id",
    requireLogin,
    async (req, res) => {

        try {

            const issue =
                await req.contentDb.update(
                    "issues",
                    req.params.id,
                    req.body
                );


            return res.json({
                success: true,
                issue
            });

        } catch (error) {

            console.error(
                "UPDATE ISSUE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to update issue.",
                error: error.message
            });
        }
    }
);


/* DELETE ISSUE */

app.delete(
    "/api/issues/:id",
    requireLogin,
    async (req, res) => {

        try {

            await req.contentDb.remove(
                "issues",
                req.params.id
            );


            return res.json({
                success: true
            });

        } catch (error) {

            console.error(
                "DELETE ISSUE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to delete issue.",
                error: error.message
            });
        }
    }
);


/* =========================================================
   CATEGORIES
========================================================= */


/* GET */

app.get(
    "/api/categories",
    async (req, res) => {

        try {

            const categories =
                await req.contentDb.getAll(
                    "categories",
                    {
                        order: {
                            column: "display_order",
                            ascending: true
                        }
                    }
                );


            if (req.query.view === "public") cachePublicResponse(res);
            return res.json(categories);

        } catch (error) {

            console.error(
                "GET CATEGORIES ERROR:",
                error
            );
            if (await servePublishedCopy(req, res, "categories")) return;

            return res.status(500).json({
                success: false,
                message: "Failed to load categories."
            });
        }
    }
);


/* CREATE */

app.post(
    "/api/categories",
    requireLogin,
    async (req, res) => {

        try {

            const category =
                await req.contentDb.insert(
                    "categories",
                    req.body
                );


            return res.json({
                success: true,
                category
            });

        } catch (error) {

            console.error(
                "CREATE CATEGORY ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to create category.",
                error: error.message
            });
        }
    }
);


/* UPDATE */

app.put(
    "/api/categories/:id",
    requireLogin,
    async (req, res) => {

        try {

            const category =
                await req.contentDb.update(
                    "categories",
                    req.params.id,
                    req.body
                );


            return res.json({
                success: true,
                category
            });

        } catch (error) {

            console.error(
                "UPDATE CATEGORY ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to update category.",
                error: error.message
            });
        }
    }
);


/* DELETE */

app.delete(
    "/api/categories/:id",
    requireLogin,
    async (req, res) => {

        try {

            await req.contentDb.remove(
                "categories",
                req.params.id
            );


            return res.json({
                success: true
            });

        } catch (error) {

            console.error(
                "DELETE CATEGORY ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to delete category.",
                error: error.message
            });
        }
    }
);


/* =========================================================
   STUDENTS
========================================================= */


/* GET */

app.get(
    "/api/students",
    async (req, res) => {

        try {

            const students =
                await req.contentDb.getAll(
                    "students"
                );


            if (req.query.view === "public") cachePublicResponse(res);

            // Replace Aya's previous portrait while preserving future admin uploads.
            const previousAyaPhoto = "https://bxrzebqvfekqncrjdmyf.supabase.co/storage/v1/object/public/bas-media/1793899754434-Smiling-Student-in-School-Uniform.png";
            return res.json(students.map(student =>
                String(student.id) === "20" && student.name === "Yara Zouhair Mortada" && !student.photo
                    ? { ...student, photo: "/images/yara-mortada.svg" }
                    :
                String(student.id) === "9" && student.name === "Chahed Mohammad Rifai" && !student.photo
                    ? { ...student, photo: "/images/chahed-rifai.svg" }
                    :
                String(student.id) === "14" && student.name === "Fatima Maarouf Mcheik" && !student.photo
                    ? { ...student, photo: "/images/fatima-mcheik.svg" }
                    :
                String(student.id) === "1" && student.name === "Aya Ahmad Saalouk" &&
                (!student.photo || student.photo === previousAyaPhoto)
                    ? { ...student, photo: "/images/aya-saalouk.svg" }
                    : student
            ));

        } catch (error) {

            console.error(
                "GET STUDENTS ERROR:",
                error
            );
            if (await servePublishedCopy(req, res, "students")) return;

            return res.status(500).json({
                success: false,
                message: "Failed to load students."
            });
        }
    }
);


/* CREATE */

app.post(
    "/api/students",
    requireLogin,
    async (req, res) => {

        try {

            const student =
                await req.contentDb.insert(
                    "students",
                    req.body
                );


            return res.json({
                success: true,
                student
            });

        } catch (error) {

            console.error(
                "CREATE STUDENT ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to create student.",
                error: error.message
            });
        }
    }
);


/* UPDATE */

app.put(
    "/api/students/:id",
    requireLogin,
    async (req, res) => {

        try {

            const student =
                await req.contentDb.update(
                    "students",
                    req.params.id,
                    req.body
                );


            return res.json({
                success: true,
                student
            });

        } catch (error) {

            console.error(
                "UPDATE STUDENT ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to update student.",
                error: error.message
            });
        }
    }
);


/* DELETE */

app.delete(
    "/api/students/:id",
    requireLogin,
    async (req, res) => {

        try {

            await req.contentDb.remove(
                "students",
                req.params.id
            );


            return res.json({
                success: true
            });

        } catch (error) {

            console.error(
                "DELETE STUDENT ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to delete student.",
                error: error.message
            });
        }
    }
);


/* =========================================================
   ARTICLES
========================================================= */


registerArticleLikes(app, requireLogin, parseCookies);

/* GET */

app.get(
    "/api/articles",
    async (req, res) => {

        try {

            const summary = req.query.view === "summary";
            const database = summary ? contentDatabase(req, false) : req.contentDb;
            const rows = await database.getAll("articles", { summary });
            const articles = summary
                ? rows.filter(article => article.status === "published").map(articleSummary)
                : rows;


            if (req.query.order === "likes") {
                res.set("Cache-Control", "no-store");
                await sortByLikes(req, articles);
            }

            if (summary) cachePublicResponse(res, req.query.order === "likes" ? 30 : 60);
            return res.json(articles);

        } catch (error) {

            console.error(
                "GET ARTICLES ERROR:",
                error
            );
            if (await servePublishedCopy(req, res, "articles")) return;

            return res.status(500).json({
                success: false,
                message: "Failed to load articles."
            });
        }
    }
);


/* GET ONE */

app.get(
    "/api/articles/:id",
    async (req, res) => {

        try {

            const publicView = req.query.view === "public";
            const database = publicView ? contentDatabase(req, false) : req.contentDb;
            const article =
                await database.getOne(
                    "articles",
                    "id",
                    req.params.id
                );


            if (!article || (publicView && article.status !== "published")) {

                return res.status(404).json({
                    success: false,
                    message: "Article not found."
                });
            }


            if (publicView) cachePublicResponse(res);
            return res.json(article);

        } catch (error) {

            console.error(
                "GET ARTICLE ERROR:",
                error
            );
            if (await servePublishedCopy(req, res, "articles")) return;

            return res.status(500).json({
                success: false,
                message: "Failed to load article."
            });
        }
    }
);


/* CREATE */

app.post(
    "/api/articles",
    requireLogin,
    async (req, res) => {

        try {

            const article =
                await req.contentDb.insert(
                    "articles",
                    req.body
                );


            return res.json({
                success: true,
                article
            });

        } catch (error) {

            console.error(
                "CREATE ARTICLE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to create article.",
                error: error.message
            });
        }
    }
);


/* UPDATE */

app.put(
    "/api/articles/:id",
    requireLogin,
    async (req, res) => {

        try {

            const article =
                await req.contentDb.update(
                    "articles",
                    req.params.id,
                    req.body
                );


            return res.json({
                success: true,
                article
            });

        } catch (error) {

            console.error(
                "UPDATE ARTICLE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to update article.",
                error: error.message
            });
        }
    }
);


/* DELETE */

app.delete(
    "/api/articles/:id",
    requireLogin,
    async (req, res) => {

        try {

            await req.contentDb.remove(
                "articles",
                req.params.id
            );


            return res.json({
                success: true
            });

        } catch (error) {

            console.error(
                "DELETE ARTICLE ERROR:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Failed to delete article.",
                error: error.message
            });
        }
    }
);


app.get("/api/admin/backup", requireLogin, async (req, res) => {
    try {
        const backup = await req.contentDb.backup();
        res.set("Cache-Control", "private, no-store");
        res.attachment("BAS_Magazine_Data_" + backup.created_at.slice(0, 10) + ".json");
        return res.json(backup);
    } catch (error) {
        console.error("MAGAZINE BACKUP ERROR:", error.message);
        return res.status(503).json({ message: "Could not export magazine data." });
    }
});

/* =========================================================
   ADMIN HOME
========================================================= */

app.get("/admin", (req, res) => {

    const user = getLoggedInUser(req);

    if (user) {
        return res.redirect(
            "/admin/dashboard.html"
        );
    }

    return res.redirect(
        "/admin/login.html"
    );
});


/* =========================================================
   STATIC FILES
========================================================= */

// Always serve the current homepage at the shared URL, without conditional
// responses that could keep an older HTML layout in browsers or CDN caches.
app.get(["/", "/index.html"], (req, res) => {
    delete req.headers["if-none-match"];
    delete req.headers["if-modified-since"];
    res.set({
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "CDN-Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
        "Pragma": "no-cache",
        "Expires": "0"
    });
    const page = req.path === "/" ? "welcome.html" : "index.html";
    res.sendFile(path.resolve(__dirname, "../public", page), {
        etag: false,
        lastModified: false,
        cacheControl: false
    });
});

app.use(
    express.static(
        path.resolve(
            __dirname,
            "../public"
        ), {
            setHeaders(res, file) {
                if (/\.(?:webp|avif|png|jpe?g|svg|gif|mp4|mp3)$/i.test(file)) {
                    res.set("Cache-Control", "public, max-age=86400");
                }
            }
        }
    )
);


app.use(
    "/admin",
    express.static(
        path.resolve(
            __dirname,
            "../admin"
        )
    )
);


/* =========================================================
   LOCAL SERVER
========================================================= */

if (require.main === module) {

    app.listen(PORT, () => {

        console.log(
            "=== BAS SERVER READY ==="
        );

        console.log(
            `BAS Science Magazine is running at http://localhost:${PORT}`
        );

    });
}


/* =========================================================
   EXPORT FOR VERCEL
========================================================= */

module.exports = app;