import '#server/setup.ts';

import * as Sentry from '@sentry/node';
import Pageres from 'pageres';
import type { Screenshot } from 'pageres';
import { ulid } from 'ulid';

import { defineCommand } from '#bin/commands/command.ts';
import { s3, s3Config, s3BucketParams } from '#server/cloudServices.ts';
import { MainDatabase } from '#server/db.ts';
import type { Database } from '#server/db.ts';
import jwt from '#server/jwt.ts';
import { printMemoryUsage } from '#server/memory.ts';
import { getLocaleUrls } from '#shared/domain.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const urlBases: Record<string, string> = {};

for (const [locale, url] of Object.entries(getLocaleUrls(process.env.NUXT_PUBLIC_DOMAIN_BASE))) {
    urlBases[locale] = `${url}/card/@`;
}

const sleep = (ms: number): Promise<void> => new Promise((res) => setTimeout(res, ms));

const modes = ['light', 'dark'] as const;

const BATCH_SIZE = 6;

const shoot = async (db: Database, mode: 'light' | 'dark'): Promise<void> => {
    console.log(`Starting mode: ${mode}`);

    const profiles = await db.all<{ id: string; locale: LocaleCode; username: string }>(`
        SELECT profiles.id, profiles.locale, users.username
        FROM profiles
        LEFT JOIN users on profiles.userId = users.id
        WHERE profiles.${mode === 'dark' ? 'cardDark' : 'card'} = ''
        ORDER BY RANDOM()
        LIMIT ${BATCH_SIZE}
    `);

    if (profiles.length === 0) {
        console.log('No profiles in the queue');
        return;
    }

    const results: Record<string, Screenshot> = {};

    try {
        const pr = new Pageres({
            darkMode: mode === 'dark',
            delay: 3,
            scale: 1.5,
            timeout: 30,
        });

        for (const { locale, username } of profiles) {
            console.log(`Screenshooting: @${username}, ${locale}, ${mode}`);
            const token = await jwt.sign(
                locale,
                {
                    username: 'example',
                    email: 'example@pronouns.page',
                    roles: '',
                    avatarSource: '',
                    bannedReason: null,
                    mfa: false,
                    authenticated: true,
                },
                '15m',
                process.env.NUXT_PUBLIC_DOMAIN_BASE ?? '',
            );

            pr.source(`${urlBases[locale] + username}?token=${encodeURIComponent(token)}`, ['1024x300'], {
                filename: `${username}-${locale}`,
            });
        }

        for (const buffer of await pr.run()) {
            const match = buffer.filename.match(/(.+)-(\w+)\.png/);
            if (!match) {
                console.error('invalid filename', buffer.filename);
                continue;
            }
            const [, username, locale] = match;
            results[`${locale}/${username.replace(/[^A-Za-z0-9.-]/g, '_')}`] = buffer;
        }
    } catch (error) {
        Sentry.captureException(error);
        console.error('Error in screenshot generation:', error);
        return;
    }

    for (const { id, locale, username } of profiles) {
        const cardId = ulid();
        let key = `card/${locale}/${encodeURIComponent(username).replace(/'/g, '_')}-${cardId}.png`;
        if (mode === 'dark') {
            key = mode === 'dark' ? key.replace('.png', '-dark.png') : key;
        }

        console.log(`Uploading @${username} (${locale}, ${mode}) – ${cardId}`);

        const buffer = results[`${locale}/${username.replace(/[^A-Za-z0-9.-]/g, '_')}`];

        if (buffer === undefined) {
            console.error('Cannot find the proper buffer!');
            continue;
        }

        await s3.putObject({
            Key: key,
            Body: buffer,
            ContentType: 'image/png',
            ACL: 'public-read',
            ...s3BucketParams,
        });

        await db.get(`
            UPDATE profiles
            SET ${mode === 'dark' ? 'cardDark' : 'card'}='${s3Config.publicAccess}/${key}'
            WHERE id='${id}'`);
    }
};

export default defineCommand({
    command: 'generate-cards',
    describe: 'Generate cards for which a screenshot is requested',
    handler: async () => {
        const db = new MainDatabase();
        while (true) {
            for (const mode of modes) {
                await sleep(3000);
                await shoot(db, mode);
                printMemoryUsage();
            }
        }
    },
});
