const { createHash, randomUUID } = require("node:crypto");
const supabase = require("./supabase");

const READER_COOKIE = "bas_article_reader";
const READER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const COOKIE_AGE = 365 * 24 * 60 * 60 * 1000;

const likesService = "https://bas-science-publication.fatima-elias-bashaer.chatgpt.site/api/bas-likes/";

async function fetchLikes(req, action, body) {
    const token = req.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
    if (!token) throw new Error("Vercel runtime identity unavailable.");
    const response = await fetch(likesService + action, {
        method: body ? "POST" : "GET",
        headers: {
            Authorization: "Bearer " + token,
            ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10000),
        redirect: "error",
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Likes service HTTP " + response.status);
    return response.json();
}

async function likeTotals(req) {
    if (process.env.VERCEL === "1") return fetchLikes(req, "totals");
    const { data, error } = await supabase.rpc("article_like_totals");
    if (error) throw error;
    return data;
}

module.exports = function registerArticleLikes(app, requireLogin, parseCookies) {
    async function articleLike(req, res) {
        res.set("Cache-Control", "private, no-store");

        const articleId = Number(req.params.id);
        if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(articleId)) {
            return res.status(400).json({ message: "Invalid article ID." });
        }

        const write = req.method === "PUT";
        const desiredState = write ? req.body?.liked : null;
        if (write && typeof desiredState !== "boolean") {
            return res.status(400).json({ message: "Specify whether the article is liked." });
        }

        const cookie = parseCookies(req)[READER_COOKIE];
        const hasReader = READER_ID.test(cookie || "");
        if (write && !hasReader) {
            return res.status(400).json({ message: "Reload the article to start a reader session." });
        }
        const readerId = hasReader ? cookie : randomUUID();

        let state;
        try {
            if (process.env.VERCEL === "1") {
                const vote = {
                    article: articleId,
                    reader: createHash("sha256").update(readerId).digest("hex"),
                    liked: desiredState,
                };
                state = await fetchLikes(req, "vote", vote);
                if (state === null) {
                    const { data, error } = await supabase
                        .from("articles").select("id").eq("id", articleId).eq("status", "published").maybeSingle();
                    if (!error && data) state = await fetchLikes(req, "vote", { ...vote, published: true });
                }
            } else {
                const { data, error } = await supabase.rpc("article_like_state", {
                    article_key: articleId,
                    reader_key: readerId,
                    desired_state: desiredState,
                });
                if (error) throw error;
                state = data?.[0];
            }
        } catch (error) {
            console.error("ARTICLE LIKES ERROR:", error.code || error.message);
            return res.status(503).json({ message: "Article likes are temporarily unavailable." });
        }
        if (!state) return res.status(404).json({ message: "Article not found." });

        if (!hasReader) {
            res.cookie(READER_COOKIE, readerId, {
                httpOnly: true,
                sameSite: "strict",
                secure: process.env.VERCEL === "1" || req.secure,
                path: "/api/articles",
                maxAge: COOKIE_AGE,
            });
        }
        return res.json(state);
    }

    app.get("/api/articles/:id/likes", articleLike);
    app.put("/api/articles/:id/likes", articleLike);

    app.get("/api/admin/article-likes", requireLogin, async (req, res) => {
        res.set("Cache-Control", "private, no-store");
        try {
            return res.json(await likeTotals(req));
        } catch (error) {
            console.error("ARTICLE LIKE TOTALS ERROR:", error.code || error.message);
            return res.status(503).json({ message: "Article likes are temporarily unavailable." });
        }
    });
};

module.exports.likeTotals = likeTotals;
