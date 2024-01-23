import { jest } from '@jest/globals';

const __dirname = new URL('.', import.meta.url).pathname;

export const mockTranslations = (translations) => {
    jest.unstable_mockModule(`${__dirname}/../../data/translations.suml`, () => {
        return { default: translations };
    });
    jest.unstable_mockModule(`${__dirname}/../../locale/_base/translations.suml`, () => {
        return { default: {} };
    });
    jest.unstable_mockModule(`${__dirname}/../../data/config.suml`, () => {
        return { default: {} };
    });
};
