export interface SocialProvider {
    name: string;
    instanceRequired?: boolean;
    linkRegex?: (p: { name: string }) => string;
    domain?: boolean;
    icon?: string;
    iconMargin?: boolean;
    redirectViaHome?: boolean;
    avatars: boolean;
    broken?: boolean;
    deprecated?: string;
}

export const socialProviders: Record<string, SocialProvider> = {
    mastodon: {
        name: 'Mastodon',
        instanceRequired: true,
        linkRegex: (p) => {
            return `^https?://(?:www.)?${p.name.split('@')[1]}/(?:(?:web/)?@|users/)?${p.name.split('@')[0]}/?$`;
        },
        avatars: true,
        redirectViaHome: true,
    },
    indieauth: {
        name: 'IndieAuth',
        linkRegex: (p) => `^https://(?:www.)?${p.name}/?$`,
        instanceRequired: true,
        domain: true,
        icon: 'indieauth.png',
        iconMargin: true,
        avatars: false,
        redirectViaHome: true,
    },
    discord: {
        name: 'Discord',
        redirectViaHome: true,
        avatars: true,
    },
    google: {
        name: 'Google',
        redirectViaHome: true,
        avatars: true,
    },
    apple: {
        name: 'Apple',
        redirectViaHome: true,
        avatars: true,
        // broken: true,
        deprecated: 'https://en.pronouns.page/blog/apple-login-deprecated',
    },
    twitter: {
        name: 'Twitter',
        linkRegex: (p) => `^https?://(?:www.)?twitter.com/${p.name}/?$`,
        redirectViaHome: true,
        avatars: true,
        deprecated: 'https://en.pronouns.page/blog/twitter-login-deprecated',
    },
    facebook: {
        name: 'Facebook',
        redirectViaHome: true,
        avatars: false,
        deprecated: 'https://en.pronouns.page/blog/facebook-login-deprecated',
    },
};
