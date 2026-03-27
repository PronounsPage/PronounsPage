/* eslint-disable camelcase */ // Needed due to snake-cased responses
// grant doesn't care about the specifics of some services,
// so for some services we don't care about grant :))))

import assert from 'assert';

import { Router } from 'express';
import { getH3Event } from 'h3-express';
import SQL from 'sql-template-strings';

import { longtimeCookieSetting } from '#shared/cookieSettings.ts';
import { now, handleErrorAsync } from '#shared/helpers.ts';
import locales from '~~/locale/locales.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import type { Database } from '~~/server/db.ts';
import copyImage from '~~/server/imageCopy.ts';
import { handlers as socialLoginHandlers } from '~~/server/social.ts';
import type { SocialProfilePayload } from '~~/server/social.ts';
import { getUrlForLocale } from '~~/server/src/domain.ts';
import { invalidateAuthenticatorsOfType, issueAuthentication, saveAuthenticator } from '~~/server/utils/auth.ts';
import { fetchOrCreateUser } from '~~/server/utils/user.ts';
import type { AuthenticatorRow, UserRow } from '~~/server/utils/user.ts';

const normalizeDomainName = (domain: string): string => {
    const url = new URL(`https://${domain.replace(/^https?:\/\//, '')}`);
    assert(url.port === '');
    return url.hostname;
};

const baseUrl = getUrlForLocale('_');

const config = {
    mastodon: {
        scopes: ['read:accounts'],
        redirect_uri: `${baseUrl}/api/user/social/mastodon`,
    },
    indieauth: {
        server_uri: 'https://indieauth.com/auth',
        client_id: baseUrl,
        redirect_uri: `${baseUrl}/api/user/social/indieauth`,
    },
};

const router = Router();

const mastodonGetOAuthKeys = async (db: Database, instance: string) => {
    // TODO figure out why it doesn't work
    // const existingKeys = await db.get(SQL`
    //     SELECT client_id, client_secret
    //     FROM oauth_keys
    //     WHERE instance = ${instance}
    //     AND provider = 'mastodon'
    // `);
    // if (existingKeys) {
    //     return existingKeys;
    // }
    const keys = await fetch(`https://${instance}/api/v1/apps`, {
        method: 'POST',
        body: new URLSearchParams({
            client_name: 'pronouns.page',
            redirect_uris: config.mastodon.redirect_uri,
            scopes: config.mastodon.scopes.join(' '),
            website: getUrlForLocale('_'),
        }).toString(),
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'pronouns.page',
        },
    }).then((res) => res.json());
    assert(keys.client_id && keys.client_secret && !keys.error);
    // TODO figure out why it doesn't work
    // await db.get(SQL`
    //     INSERT INTO oauth_keys (instance, provider, client_id, client_secret)
    //     VALUES (${instance}, 'mastodon', ${keys.client_id}, ${keys.client_secret})
    // `);
    return keys;
};

router.get('/connect/mastodon', handleErrorAsync(async (req, res) => {
    assert(req.query.instance);
    const instance = normalizeDomainName(req.query.instance as string);
    const { client_id, client_secret } = await mastodonGetOAuthKeys(req.db, instance);
    req.session.grant = { instance, client_id, client_secret };
    res.redirect(`https://${instance}/oauth/authorize?${new URLSearchParams({
        client_id,
        scope: config.mastodon.scopes.join(' '),
        redirect_uri: config.mastodon.redirect_uri,
        response_type: 'code',
    })}`);
}));

router.get('/connect/indieauth', handleErrorAsync(async (req, res) => {
    assert(req.query.instance);
    const instance = normalizeDomainName(req.query.instance as string);
    req.session.grant = { instance };
    res.redirect(`${config.indieauth.server_uri}?${new URLSearchParams({
        me: `https://${instance}`,
        client_id: config.indieauth.client_id,
        redirect_uri: config.indieauth.redirect_uri,
    })}`);
}));

router.get('/user/social/mastodon', handleErrorAsync(async (req, res, next) => {
    if (!req.session.grant || !req.session.grant.instance || !req.query.code) {
        next();
        return;
    }
    const { instance, client_id, client_secret } = req.session.grant;
    const response = await fetch(`https://${instance}/oauth/token`, {
        method: 'POST',
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: client_id!,
            client_secret: client_secret!,
            redirect_uri: config.mastodon.redirect_uri,
            scope: config.mastodon.scopes.join(' '),
            code: req.query.code as string,
        }).toString(),
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'pronouns.page',
        },
    }).then((res) => res.json());
    if (!response.access_token || response.error) {
        next();
        return;
    }
    const profile = await fetch(`https://${instance}/api/v1/accounts/verify_credentials`, {
        headers: {
            'Authorization': `Bearer ${response.access_token}`,
            'User-Agent': 'pronouns.page',
        },
    }).then((res) => res.json());
    response.profile = profile;
    response.instance = instance;
    req.session.grant.response = response;
    next();
}));

router.get('/user/social/indieauth', handleErrorAsync(async (req, res, next) => {
    if (!req.session.grant || !req.session.grant.instance || !req.query.code) {
        next();
        return;
    }

    const response = await fetch(config.indieauth.server_uri, {
        method: 'POST',
        body: new URLSearchParams({
            code: req.query.code as string,
            client_id: config.indieauth.client_id,
            redirect_uri: config.indieauth.redirect_uri,
        }).toString(),
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'pronouns.page',
        },
    }).then((res) => res.text());

    const profile = JSON.parse(response);

    if (!profile || !profile.me) {
        next();
        return;
    }

    profile.domain = normalizeDomainName(profile.me);

    req.session.grant.response = {
        profile,
        instance: req.session.grant.instance,
        access_token: true,
    };
    next();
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

export default router;
