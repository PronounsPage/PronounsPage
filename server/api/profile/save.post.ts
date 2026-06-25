import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import { getLocale, loadConfig } from '#server/data.ts';
import { isValidLink } from '#shared/helpers.ts';
import { normaliseUrl } from '#shared/links.ts';
import { ProfileVisibility } from '#shared/profile.ts';
import type { CustomFlag, NameOpinion, SaveProfilePayload } from '#shared/profile.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const body = await readBody(event);

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    if (body.username && user.username !== body.username) {
        await auditLog(event, 'profile/username_mismatch', {
            intended: body.username,
            token: user.username,
        });
        throw createError({
            statusCode: 401,
            statusText: 'Payload username does not match the token',
        });
    }

    const locale = getLocale(event);
    const config = await loadConfig(locale);

    if (!Array.isArray(body.names)) {
        const opinions: Record<string, number> = {
            yes: 1,
            jokingly: 2,
            close: 3,
            meh: 0,
            no: -1,
        };
        const names = Object.entries(body.names).map(([value, opinion]) => {
            return { value, opinion: Object.keys(opinions).find((key) => opinions[key] === opinion)! };
        }) as NameOpinion[];
        const pronouns = Object.entries(body.pronouns).map(([value, opinion]) => {
            return { value, opinion: Object.keys(opinions).find((key) => opinions[key] === opinion)! };
        });
        const words = body.words && body.words.map((column: Record<string, number>) => {
            return {
                header: null,
                values: Object.entries(column).map(([value, opinion]) => {
                    return { value, opinion: Object.keys(opinions).find((key) => opinions[key] === opinion)! };
                })!,
            };
        });
        const customFlags = Object.entries(body.customFlags).map(([value, name]) => {
            return { value, name } as CustomFlag;
        });
        Object.assign(body, { names, pronouns, words, customFlags });
    }

    if (!Array.isArray(body.customFlags)) {
        // no idea WTF is happening here, but somehow we got values like {"0": ..., "1": ..., ...}
        body.customFlags = Object.values(body.customFlags);
    }

    const profile: SaveProfilePayload = body;

    if (
        Object.keys(profile.opinions).length > 10 ||
        profile.names.length > 128 ||
        profile.pronouns.length > 128 ||
        profile.links.length > 128 ||
        profile.customFlags.length > 128 ||
        profile.circle.length > 16 ||
        profile.words.length > 4 ||
        profile.words.some((c) => c.values.length > 64) ||
        profile.sensitive.length > 16 ||
        profile.events.length > 100 ||
        profile.customEvents.length > 100 ||
        !Object.values(ProfileVisibility).includes(profile.visibility)
    ) {
        await auditLog(event, 'profile/form_validation_failed', body);
        throw createError({
            statusCode: 400,
            statusText: 'crud.validation.genericForm',
        });
    }

    const opinions = cleanupOpinions(profile.opinions);
    const nameMaxLength =
        config.profile.editorEnabled && config.profile.longNames ? 256 : 32;
    const names = profile.names.map((p) => {
        return { ...p, value: p.value.substring(0, nameMaxLength) };
    });
    const pronouns = profile.pronouns.map((p) => {
        return { ...p, value: p.value.substring(0, 192) };
    });
    const description = profile.description.substring(0, 1024);
    const birthday = cleanupBirthday(config, profile.birthday || null);
    const links = profile.links.filter((x) => !!x && isValidLink(x));
    const customFlags = profile.customFlags
        .filter((x) => x.name && (!x.link || isValidLink(x.link)))
        .map((x) => {
            return {
                value: x.value,
                name: x.name.substring(0, 24),
                description: x.description ? x.description.substring(0, 512) : null,
                alt: x.alt ? x.alt.substring(0, 512) : null,
                link: x.link ? normaliseUrl(x.link) : null,
            };
        });
    const words = profile.words.map((c) => {
        return {
            ...c,
            values: c.values.map((p) => {
                return { ...p, value: p.value.substring(0, 32) };
            }),
        };
    });
    const sensitive = profile.sensitive
        .filter((x) => !!x)
        .map((x) => x.substring(0, 64));
    const timezone =
        profile.timezone && profile.timezone.tz ? profile.timezone : null;
    const markdown = !!profile.markdown;
    const events = profile.events.filter((x) => !!x && x.length < 256);
    const customEvents = profile.customEvents.filter((x) => {
        return (
            x.name &&
            x.name.length <= 24 &&
            x.month &&
            x.day &&
            (x.comment || '').length <= 128
        );
    });

    const profileId = await saveProfile(
        event,
        config.locale,
        {
            opinions,
            names,
            pronouns,
            description,
            birthday,
            timezone,
            links,
            events,
            customEvents,
            flags: profile.flags,
            customFlags,
            words,
            sensitive,
            markdown,
            teamName: profile.teamName,
            footerName: profile.footerName,
            footerAreas: (profile.footerAreas || []).join(','),
            credentials: (profile.credentials || []).join('|'),
            credentialsLevel: profile.credentialsLevel,
            credentialsName: profile.credentialsName,
            visibility: profile.visibility,
            supporterBadge: user.activeSubscription && config.supporter?.badgeOptions?.includes(profile.supporterBadge!)
                ? profile.supporterBadge
                : null,
        },
    );

    await db.get(
        SQL`DELETE FROM user_connections WHERE from_profileId = ${profileId}`,
    );
    const usernameIdMap = await usernamesToIds(
        db,
        profile.circle.map((r) => r.username),
    );
    for (const connection of profile.circle) {
        const toUserId =
            usernameIdMap[Normalise.profileWithLinks(connection.username)];
        const relationship = connection.relationship.substring(0, 64).trim();
        if (
            toUserId === undefined ||
            !relationship ||
            (await isUserBlocked(db, user, { id: toUserId }))
        ) {
            continue;
        }
        await db.get(SQL`INSERT INTO user_connections (id, from_profileId, to_userId, relationship) VALUES (
                ${ulid()},
                ${profileId},
                ${toUserId},
                ${relationship}
            )`);
    }

    if ((profile.propagate || []).includes('teamName')) {
        await db.get(SQL`UPDATE profiles
                SET teamName = ${isGranted() ? profile.teamName || null : ''}
                WHERE userId = ${user.id} AND teamName != '' AND teamName IS NOT NULL;
            `);
    }

    if ((profile.propagate || []).includes('footerName')) {
        await db.get(SQL`UPDATE profiles
                SET footerName = ${isGranted() ? profile.footerName || null : ''}
                WHERE userId = ${user.id} AND footerName != '' AND footerName IS NOT NULL;
            `);
    }

    if ((profile.propagate || []).includes('names')) {
        await db.get(SQL`UPDATE profiles
                SET names = ${JSON.stringify(profile.names)}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('flags')) {
        await db.get(SQL`UPDATE profiles
                SET flags = ${JSON.stringify(profile.flags)}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('customFlags')) {
        await db.get(SQL`UPDATE profiles
                SET customFlags = ${JSON.stringify(profile.customFlags)}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('links')) {
        await db.get(SQL`UPDATE profiles
                SET links = ${JSON.stringify(profile.links.filter((x) => !!x))}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('links')) {
        await db.get(SQL`UPDATE profiles
                SET links = ${JSON.stringify(profile.links.filter((x) => !!x))}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('birthday')) {
        await db.get(SQL`UPDATE profiles
                SET birthday = ${cleanupBirthday(config, profile.birthday || null)}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('timezone')) {
        await db.get(SQL`UPDATE profiles
                SET timezone = ${JSON.stringify(timezone)}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('events')) {
        await db.get(SQL`UPDATE profiles
                SET events = ${JSON.stringify(events)}
                WHERE userId = ${user.id};
            `);
    }

    if ((profile.propagate || []).includes('visibility')) {
        await db.get(SQL`UPDATE profiles
                SET visibility = ${profile.visibility}
                WHERE userId = ${user.id};
            `);
    }

    for (const url of links) {
        const normalizedUrl = normaliseUrl(url);
        if (!normalizedUrl) {
            continue;
        }
        await db.get(SQL`
                INSERT INTO links (url) VALUES (${normalizedUrl})
                ON CONFLICT (url)
                DO UPDATE SET expiresAt = null
            `);
    }

    let sus = [...isSuspicious(profile)];
    // keywords with a lot of false positives should only trigger when accompanied by at least one other keyword
    if (
        sus.length === 1 &&
        mildSus.filter((k) => sus[0].startsWith(`${k} (`)).length > 0
    ) {
        sus = [];
    }
    if (sus.length && !(await hasAutomatedReports(db, user.id))) {
        const snapshot = await profilesSnapshot(
            db,
            Normalise.username(user.username),
            new ProfileOptions({}),
        );
        await db.get(SQL`
                INSERT INTO reports (id, userId, reporterId, isAutomatic, comment, isHandled, snapshot)
                VALUES (
                    ${ulid()}, ${user.id}, null, 1,
                    ${sus.join(', ')}, 0, ${snapshot});
            `);
        await auditLog(event, 'profile/triggered_report', { ...body });
    }

    if (profile.teamName) {
        await invalidateCache('admin-list', locale);
        await invalidateCache('admin-footer', locale);
    }

    await db.get(
        SQL`UPDATE users SET inactiveWarning = null WHERE id = ${user.id}`,
    );

    await auditLog(event, 'profile/updated', { ...body, locale });

    return await fetchProfiles(db, user.username, true);
});
