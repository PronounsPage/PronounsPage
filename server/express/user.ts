import assert from 'assert';

import { Router } from 'express';
import { getH3Event } from 'h3-express';
import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';
import copyImage from '#server/imageCopy.ts';
import { handlers as socialLoginHandlers } from '#server/social.ts';
import type { SocialProfilePayload } from '#server/social.ts';
import { getUrlForLocale } from '#server/src/domain.ts';
import { invalidateAuthenticatorsOfType, issueAuthentication, saveAuthenticator } from '#server/utils/auth.ts';
import { fetchOrCreateUser } from '#server/utils/user.ts';
import type { AuthenticatorRow, UserRow } from '#server/utils/user.ts';
import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { now, handleErrorAsync } from '#shared/helpers.ts';
import locales from '~~/locale/locales.ts';

const router = Router();

// happens on home
router.get('/user/social-redirect/:provider/:locale', handleErrorAsync(async (req, res) => {
    assert(locales.some((locale) => locale.code === req.params.locale));
    req.session.socialRedirect = req.params.locale;
    if (req.query.token) {
        res.cookie('token', req.query.token, longtimeCookieSetting);
    }
    const searchParams: Record<string, string> = {};
    if (typeof req.query.instance === 'string') {
        searchParams.instance = req.query.instance;
    }
    return res.redirect(`/api/connect/${req.params.provider}?${new URLSearchParams(searchParams)}`);
}));

// happens on home
router.get('/user/social/:provider', handleErrorAsync(async (req, res) => {
    if (!req.session.grant || !req.session.grant.response ||
        (!req.session.grant.response.access_token && !req.session.grant.response.jwt) ||
        !socialLoginHandlers[req.params.provider]
    ) {
        console.error(
            'Social login failed, session incomplete.',
            req.params.provider,
            req.session,
            req.session.grant?.response,
        );
        return res.status(400).json({ error: 'Something went wrong… Please try again.' });
    }

    const payload: SocialProfilePayload = socialLoginHandlers[req.params.provider](req.session.grant.response);

    if (payload.id === undefined) {
        console.error('Social login failed, payload has no id.', req.params.provider, payload);
        return res.status(400).json({ error: 'Something went wrong… Please try again.' });
    }

    const locale = getLocale(getH3Event(req));
    const config = await loadConfig(locale);

    const auth = await req.db.get<AuthenticatorRow>(SQL`
        SELECT * FROM authenticators
        WHERE type = ${req.params.provider}
        AND payload LIKE ${`{"id":"${payload.id}"%`}
        AND (validUntil IS NULL OR validUntil > ${now()})
    `);

    const user = auth
        ? await req.db.get<UserRow>(SQL`
        SELECT * FROM users
        WHERE id = ${auth.userId}
    `)
        : req.user;

    const dbUser = await fetchOrCreateUser(req.db, user || {
        email: payload.email || `${Normalise.externalID(payload.id)}@${req.params.provider}.oauth`,
        name: payload.name,
    }, req.params.provider);

    const token = await issueAuthentication(req.db, locale, dbUser as UserRow, false, true);

    // invalidate older authenticators of the same type
    await invalidateAuthenticatorsOfType(req.db, dbUser.id!, req.params.provider);

    if (!payload.avatarCopy && payload.avatar) {
        payload.avatarCopy = await copyImage(`images-copy/${req.params.provider}`, payload.avatar);
    }

    await saveAuthenticator(
        getH3Event(req),
        req.params.provider,
        dbUser as UserRow,
        // @ts-expect-error For some reason, the interface is causing issues with the record type
        payload,
    );

    const buildRedirectUrl = () => {
        if (!req.session.socialRedirect) {
            return `/${config.user.route}`;
        }
        const host = getUrlForLocale(req.session.socialRedirect);
        delete req.session.socialRedirect;

        return `${host}/api/user/social-redirect-callback/${encodeURIComponent(token)}`;
    };

    return res.cookie('token', token, longtimeCookieSetting).redirect(buildRedirectUrl());
}));

// happens on locale
router.get('/user/social-redirect-callback/:token', handleErrorAsync(async (req, res) => {
    const locale = getLocale(getH3Event(req));
    const config = await loadConfig(locale);
    res.cookie('token', req.params.token, longtimeCookieSetting).redirect(`/${config.user.route}`);
}));

export default router;
