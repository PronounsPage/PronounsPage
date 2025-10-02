export interface Translations {
    [key: string]: Translations | string | string[];
}

export const TRANSLATION_STATUS = {
    REJECTED: -1,
    AWAITING: 0,
    APPROVED: 1,
    MERGED: 2,
};
