const { randomUUID } = require("node:crypto");
const supabase = require("./supabase");

const READER_COOKIE = "bas_article_reader";
const READER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const COOKIE_AGE = 365 * 24 * 60 * 60 * 1000;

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

        const { data, error } = await supabase.rpc("article_like_state", {
            article_key: articleId,
            reader_key: readerId,
            desired_state: desiredState,
        });
        if (error) {
            console.error("ARTICLE LIKES ERROR:", error.code);
            return res.status(503).json({ message: "Article likes are temporarily unavailable." });
        }
        if (!data?.length) return res.status(404).json({ message: "Article not found." });

        if (!hasReader) {
            res.cookie(READER_COOKIE, readerId, {
                httpOnly: true,
                sameSite: "strict",
                secure: process.env.VERCEL === "1" || req.secure,
                path: "/api/articles",
                maxAge: COOKIE_AGE,
            });
        }
        return res.json(data[0]);
    }

    app.get("/api/articles/:id/likes", articleLike);
    app.put("/api/articles/:id/likes", articleLike);

    app.get("/api/admin/article-likes", requireLogin, async (req, res) => {
        res.set("Cache-Control", "private, no-store");
        const { data, error } = await supabase.rpc("article_like_totals");
        if (error) {
            console.error("ARTICLE LIKE TOTALS ERROR:", error.code);
            return res.status(503).json({ message: "Article likes are temporarily unavailable." });
        }
        return res.json(data);
    });
};
