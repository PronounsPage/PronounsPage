import zlib from 'node:zlib';

import * as Sentry from '@sentry/node';
import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { s3, s3BucketParams } from '#server/cloudServices.ts';
import crypto from '#server/crypto.ts';
import { newDate } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);

    if (!user || user.bannedReason) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const profiles: ProfileExportData['profiles'] = {};
    const customFlagIds: Set<string> = new Set();
    for (const profile of await db.all<ProfileRow>(
        SQL`SELECT * FROM profiles WHERE userId = ${user.id}`,
    )) {
        const exportProfile: ProfileExportProfile = {
            names: JSON.parse(profile.names),
            pronouns: JSON.parse(profile.pronouns),
            description: profile.description,
            birthday: profile.birthday,
            links: JSON.parse(profile.links),
            flags: JSON.parse(profile.flags),
            words: JSON.parse(profile.words),
            customFlags: JSON.parse(profile.customFlags),
            opinions: JSON.parse(profile.opinions),
            timezone: JSON.parse(profile.timezone!),
            sensitive: JSON.parse(profile.sensitive),
            teamName: profile.teamName,
            footerName: profile.footerName,
            footerAreas: profile.footerAreas,
            credentials: profile.credentials,
            credentialsLevel: profile.credentialsLevel,
            credentialsName: profile.credentialsName,
            markdown: !!profile.markdown,
            events: JSON.parse(profile.events || '[]'),
            customEvents: JSON.parse(profile.customEvents || '[]'),
            visibility: profile.visibility,
        };

        for (const customFlag of exportProfile.customFlags) {
            customFlagIds.add(customFlag.value);
        }

        profiles[profile.locale] = exportProfile;
    }

    const images: ProfileExportData['images'] = {};
    for (const id of customFlagIds) {
        try {
            const data = await s3.getObject({
                Key: `images/${id}-flag.png`,
                ...s3BucketParams,
            });
            images[id] = {
                flag: await data.Body!.transformToString('base64'),
            };
        } catch (error) {
            Sentry.captureException(error);
        }
    }

    await auditLog(auditDb, { user }, 'profile/exported', {
        profiles,
    });

    const payload = Buffer.from(
        JSON.stringify({
            version: 1,
            profiles,
            images,
        } satisfies ProfileExportData),
    ).toString('base64');

    const signature = crypto.sign(payload);

    setHeader(
        event,
        'Content-disposition',
        `attachment; filename=pronounspage-${user.username}-${+newDate()}.card.gz`,
    );
    setHeader(event, 'Content-type', 'application/gzip');

    return zlib.gzipSync(`${payload}\n${signature}`);
});
