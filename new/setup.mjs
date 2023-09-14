import fsp from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";

console.log("Setting up project");

let currentlySettingUp = "";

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

function message(str) {
    let prefix = "";
    if (!!currentlySettingUp && currentlySettingUp.trim().length >= 0) {
        prefix = `[${currentlySettingUp}]`;
    }
    console.log("   " + str);
}

console.log(`
   Project directory: ${projectDir}
   Legacy directory: ${legacyDir}
`);

async function symlink(to, from) {
    if (!fs.existsSync(from)) {
        message(`Creating symlink from ${from} to ${to}`);
        await fsp.symlink(to, from, "dir");
    } else {
        message(`File ${from} already exists - not symlinking to ${to}`);
    }
}

// Create temporary symlinks
// This step may very well be removed in the future.
{
    currentlySettingUp = "locales";

    const to = path.resolve(legacyDir, "locale"),
        from = path.resolve(projectDir, "locales");
    await symlink(to, from);
}

{
    currentlySettingUp = "backend";

    const backendDir = path.resolve(projectDir, "backend");
    const envFile = path.resolve(backendDir, ".env"),
        exampleEnvFile = path.resolve(backendDir, "example.env");
    if (!fs.existsSync(envFile)) {
        message(`Missing .env file for backend, creating from example.env`);
        await fsp.cp(exampleEnvFile, envFile);
    } else {
        message(`[backend] Environment file already exists, continuing`);
    }
}

console.log(`\nDone!`);
