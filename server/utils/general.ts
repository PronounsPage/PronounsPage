// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class Normalise {
    static email(email: string) {
        const [username, domain] = email.split('@');
        return `${username.replace(/\.+/g, '').replace(/\+.*/, '')}@${domain}`.toLowerCase();
    }

    static username(s: string) {
        return s.trim().toLowerCase();
    }

    static externalID(id: string) {
        return id
            .replace(/@/g, '_')
            .replace(/^https?:\/\//, '')
            .replace(new RegExp('/', 'g'), '_');
    }

    static profile(s: string) {
        return decodeURIComponent(s.trim().toLowerCase());
    }

    static profileWithLinks(s: string) {
        return this.profile(s.replace(/^@/, '').replace(new RegExp('^https://.*?/@'), ''));
    }
}

export const notFound = () => {
    throw createError({
        status: 404,
        statusText: 'Not found',
    });
};
