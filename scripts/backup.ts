import "dotenv/config";
import { exec } from "child_process";
import { mkdirSync, existsSync } from "fs";
import { join } from "path";

const backupDir = join(process.cwd(), "backups");

if (!existsSync(backupDir)) {
    mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupFile = join(backupDir, `backup-${timestamp}.dump`);

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined.");
}

let pgDumpUrl = databaseUrl;
try {
    const url = new URL(databaseUrl);
    if (url.searchParams.get("sslmode") === "verify-full") {
        url.searchParams.set("sslmode", "require");
    }
    pgDumpUrl = url.toString();
} catch (e) {
    // Fallback to original database URL if parsing fails
}

exec(
    `pg_dump -Fc "${pgDumpUrl}" -f "${backupFile}"`,
    (error, stdout, stderr) => {
        if (error) {
            console.error("Backup failed:", stderr || error.message);
            return;
        }

        console.log(`✅ Backup saved to: ${backupFile}`);
    }
);