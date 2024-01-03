import { prepareConfig } from "./util.ts";
import { getConfig } from "#self/config";
import { getActiveLocaleDescriptions, loadLocaleDescriptions, LocaleDescription } from "#self/locales";

beforeAll(() => prepareConfig());

describe("locale descriptions", () => {
    it("loadLocaleDescriptions", async () => {
        const descriptions = await loadLocaleDescriptions();
        // TODO: More rigorous testing here
    });

    const compareDescriptions = (a: LocaleDescription, b: LocaleDescription) => a.code.localeCompare(b.code)
    it("active descriptions (allowUnpublished = true)", async () => {
        getConfig().locale.allowUnpublished = true;
        const available = await loadLocaleDescriptions(true);
        const correct = available.filter((v) => !v.pseudo).sort(compareDescriptions);

        expect(getActiveLocaleDescriptions().sort(compareDescriptions)).toEqual(correct);
    });
    it("active descriptions (allowUnpublished = false)", async () => {
        getConfig().locale.allowUnpublished = false;
        const available = await loadLocaleDescriptions(true);
        const correct = available.filter((v) => v.published).sort(compareDescriptions);

        expect(getActiveLocaleDescriptions().sort(compareDescriptions)).toEqual(correct);
    })
})