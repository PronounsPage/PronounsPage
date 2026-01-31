import * as Sentry from '@sentry/nuxt';

Sentry.init({
    dsn: useRuntimeConfig().public.sentry?.dsn,
    environment: useRuntimeConfig().public.env,
    // disabled for now: i caught it blocking first-party errors
    // integrations: [
    //     Sentry.thirdPartyErrorFilterIntegration({
    //         filterKeys: ['pronounspageapp'],
    //         behaviour: 'drop-error-if-contains-third-party-frames',
    //     }),
    // ],
    tracesSampleRate: 0.1,
    attachStacktrace: true,
    tunnel: '/api/sentry/tunnel',
    beforeSend(event) {
        const denyUrls = [
            'chrome-extension://',
            'moz-extension://',
            'webkit-masked-url://',
            'https://s0.2mdn.net',
            'https://j.adlooxtracking.com',
            'https://c.amazon-adsystem.com',
            'https://assets.a-mo.net',
            'https://btloader.com',
            'https://challenges.cloudflare.com',
            'https://static.criteo.net',
            'https://securepubads.g.doubleclick.net',
            'https://cdn.flashtalking.com',
            'https://ajs-assets.ftstatic.com',
            'https://cdn.fuseplatform.net',
            'https://cmp.inmobi.com',
            'https://cdn.js7k.com',
            'https://z.moatads.com',
            'https://ced-ns.sascdn.com',
            'https://a.teads.tv',
            'https://s.yimg.com',
            'https://analytics.google.com',
            'https://pagead2.googlesyndication.com',
            'https://cpt.geniee.jp',
            'https://cdn.adpushup.com',
            'https://live.primis.tech',
            'https://resources.infolinks.com',
            'https://js.ad-score.com',
            'https://tagan.adlightning.com',
            'https://g2.gumgum.com',
            'https://fastlane.rubiconproject.com',
            'https://imasdk.googleapis.com',
            'https://serve.simpli.padsquad.com',
            'https://spellknight.com',
            'https://cadmus.script.ac',
        ];

        const originatingFromThirdParty = (uri: string | null | undefined) => {
            return uri && denyUrls.some((denyUrl) => uri.includes(denyUrl));
        };

        // skip if postWithAlertOnError encounters a known error message
        for (const exception of event.exception?.values || []) {
            if (exception.value?.includes('failed with error code')) {
                return null;
            }
        }

        // filter out exceptions originating from third party
        for (const exception of event.exception?.values || []) {
            for (const frame of exception.stacktrace?.frames || []) {
                if (originatingFromThirdParty(frame.abs_path) || originatingFromThirdParty(frame.filename)) {
                    return null;
                }
            }
        }

        // filter out warnings originating from third party
        if (!event.exception) {
            if (originatingFromThirdParty(event.message)) {
                return null;
            }

            // recognise N+1
            const spanCounts: Record<string, number> = {};
            for (const span of event.spans || []) {
                if (span.description && originatingFromThirdParty(span.description)) {
                    spanCounts[span.description] = (spanCounts[span.description] || 0) + 1;
                }
            }
            if (Object.values(spanCounts).some((count) => count >= 5)) {
                return null;
            }
        }

        // do not send user information as Sentry somehow automatically detects username, email and user id
        // https://docs.sentry.io/platforms/javascript/data-management/sensitive-data/
        delete event.user;
        return event;
    },
    beforeSendTransaction(event) {
        // see comment on beforeSend
        delete event.user;
        return event;
    },
});
