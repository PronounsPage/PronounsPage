/*
 * This file is for interop with the old locales.js file to reduce duplication.
 */

import { getConfig } from "#self/config";
import * as path from "node:path";

export interface LocaleDescription {
    code: string;
    name: string;
    url: string;
    published: boolean;
    symbol: string;
    // This could technically be an enum but for now it's just a string as there
    // doesn't seem to be any apparent benefit to including locales
    family: string;
}

let loaded: Array<LocaleDescription>;
let active: Array<LocaleDescription> | undefined;

export async function loadLocaleDescriptions(): Promise<Array<LocaleDescription>> {
    if (loaded == undefined) {
        loaded = (await import("file://" + path.resolve(getConfig().localeDataPath, "locales.js"))).default;
        active = undefined;
    }
    return loaded;
}
export function getCachedLocaleDescriptions(): Array<LocaleDescription> {
    return loaded;
}
export function getActiveLocaleDescriptions(): Array<LocaleDescription> {
    if (active == undefined) {
        const config = getConfig();
        const cached = getCachedLocaleDescriptions();

        active = [];
        for (const locale of cached) {
            if (config.allowUnpublishedLocales || locale.published) {
                active.push(locale)
            }
        }
    }
    return active;
}