import type { SocialProvider } from '#shared/socialProviders.ts';
import { getUrlForLocale } from '~/src/domain.ts';
import { useMainStore } from '~/store/index.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

export default () => {
    const store = useMainStore();

    const buildSocialLoginConnectLink = (
        locale: LocaleCode,
        provider: string,
        providerOptions: SocialProvider,
        instance: string | null = null,
    ): string => {
        const url = providerOptions.redirectViaHome
            ? new URL(`/api/user/social-redirect/${provider}/${locale}`, getUrlForLocale('_'))
            : new URL(`/api/connect/${provider}`, getUrlForLocale(locale));

        if (providerOptions.instanceRequired && instance) {
            url.searchParams.append('instance', instance ?? '');
        }

        if (providerOptions.redirectViaHome && store.token) {
            // if a logged in user on a domain that's not *.pronouns.page connects a new oauth account,
            // home domain doesn't have the token (cross-domain cookie) and instead of connecting
            // we create a brand new account. let's just pass the token to it
            url.searchParams.append('token', store.token);
        }

        return url.toString();
    };

    return {
        buildSocialLoginConnectLink,
    };
};
