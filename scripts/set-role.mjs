// Change a user's role from the command line:  npm run set-role -- someone@example.com admin
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
const [email, role] = process.argv.slice(2);
if (!email || !["user", "editor", "admin"].includes(role)) { console.error("usage: npm run set-role -- <email> <user|editor|admin>"); process.exit(1); }
const db = new DatabaseSync(path.join(path.resolve(process.env.DATA_DIR || "var"), "flora.db"));
const r = db.prepare("UPDATE users SET role = ? WHERE email = ?").run(role, email.trim().toLowerCase());
console.log(r.changes ? `${email} is now ${role}` : `no user with email ${email} — register on the site first`);
