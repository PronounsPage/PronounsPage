import fsp from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";

console.log("Setting up project");

const url = new URL(import.meta.url);
const projectDir = path.dirname(
    path.resolve(
        url.pathname
            .split("/")
            .filter((v) => v && v.length > 0)
            .join(path.sep)
    )
);
const legacyDir = path.resolve(projectDir, "..");

console.log(`
   Project directory: ${projectDir}
   Legacy directory: ${legacyDir}
`);

async function symlink(to, from) {
    if (!fs.existsSync(from)) {
        console.log(`   Creating symlink from ${from} to ${to}`);
        await fsp.symlink(to, from, "dir");
    } else {
        console.log(`   File ${from} already exists - not symlinking to ${to}`);
    }
}

// Create temporary symlinks
// This step may very well be removed in the future.
{
    const to = path.resolve(legacyDir, "locale"),
        from = path.resolve(projectDir, "locales");
    await symlink(to, from);
}

console.log(`
Done!`);
