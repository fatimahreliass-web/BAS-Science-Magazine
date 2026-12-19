const localDatabase = require("./supabase-db");
const service = "https://bas-science-publication.fatima-elias-bashaer.chatgpt.site/api/bas-content/";

async function call(req, endpoint, body, type = "application/json") {
    const token = req.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
    if (!token) throw new Error("Magazine database identity unavailable.");
    const response = await fetch(service + endpoint, {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": type },
        body: type === "application/json" ? JSON.stringify(body) : body,
        signal: AbortSignal.timeout(12000),
        redirect: "error",
    });
    if (!response.ok) throw new Error("Magazine database HTTP " + response.status);
    return response.json();
}

function connect(req, isAdmin) {
    if (process.env.VERCEL !== "1") return localDatabase;
    const record = (collection, action, options = {}) => call(req, "record", {
        collection, action, includeDrafts: isAdmin, ...options,
    });
    return {
        async getAll(collection, options = {}) {
            const rows = await record(collection, "list", { summary: options.summary === true });
            if (options.order) {
                const { column, ascending = true } = options.order;
                rows.sort((left, right) => (Number(left[column]) - Number(right[column])) * (ascending ? 1 : -1));
            }
            return rows;
        },
        async getOne(collection, column, value) {
            if (column === "username") {
                const admin = await record(collection, "get", { username: value });
                if (admin) return admin;
                try {
                    return await localDatabase.getOne(collection, column, value);
                } catch {
                    return null;
                }
            }
            return record(collection, "get", { id: Number(value) });
        },
        insert(collection, values) {
            return record(collection, "create", { values });
        },
        update(collection, id, values) {
            return record(collection, "update", { id: Number(id), values });
        },
        remove(collection, id) {
            return record(collection, "delete", { id: Number(id) });
        },
        upload(file) {
            return call(req, "upload", file.buffer, file.mimetype);
        },
        backup() {
            return call(req, "backup", {});
        },
    };
}

module.exports = connect;
