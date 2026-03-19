import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import type { Payload } from '#server/audit.ts';
import { getLocale, loadConfig } from '#server/data.ts';
import { approveNounEntry } from '#server/nouns.ts';
import type { NounClassInstance, NounFormValue, NounWordRaw, NounWordsRaw } from '#shared/nouns.ts';

const minimizeWords = (words: NounFormValue['words']): NounWordsRaw => {
    return Object.fromEntries(Object.entries(words)
        .map(([gender, wordsOfGender]) => {
            return [gender, Object.fromEntries(Object.entries(wordsOfGender)
                .map(([numerus, wordsOfNumerus]) => {
                    return [numerus, minimizeWordsList(wordsOfNumerus)] as const;
                })
                .filter(([_, wordsOfNumerus]) => wordsOfNumerus.length > 0))] as const;
        })
        .filter(([_, wordsOfGender]) => {
            return Object.keys(wordsOfGender).length > 0;
        }));
};

const minimizeWordsList = (words: NounWordRaw[]): (NounWordRaw | string)[] => {
    return words
        .filter((word) => word.spelling.length > 0)
        .map((word): NounWordRaw | string => {
            if (!word.convention && !word.declension) {
                return word.spelling;
            }
            return word;
        });
};

const generateKey = (words: NounFormValue['words'], classInstance: NounClassInstance | null): string => {
    const defaultStem = classInstance?.stems.default;
    if (defaultStem) {
        return defaultStem.toLowerCase();
    }
    const word = Object.values(words)
        .map((wordsByNumerus) => wordsByNumerus.singular?.[0])
        .find((word) => word !== undefined);
    return word?.spelling.toLowerCase() ?? '';
};

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'nouns');

    const { user, isGranted } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!user || !await isAllowedToPost(db, user)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const body: NounFormValue = await readBody(event);

    const id = ulid();
    await db.get(SQL`
        INSERT INTO nouns (
            id, key, words, classInstance, categories, sources, approved, base_id, locale, author_id
        )
        VALUES (
            ${id},
            ${generateKey(body.words, body.classInstance)},
            ${JSON.stringify(minimizeWords(body.words))},
            ${body.classInstance ? JSON.stringify(body.classInstance) : null},
            ${body.categories.join('|')},
            ${body.sources ? body.sources.join(',') : null},
            0, ${body.base}, ${locale}, ${user.id}
        )
    `);
    await auditLog(event.context.auditDb, { user }, 'nouns/submitted', body as unknown as Payload);

    if (isGranted(PermissionAreas.Nouns)) {
        await approveNounEntry(db, id, locale);
        await auditLog(event.context.auditDb, { user }, 'nouns/approved', { id });
    }

    setResponseStatus(event, 201, 'Created');
});
