export interface BasePolicy {
    /** If true, sets the directive to 'none', ignoring other fields */
    none?: boolean;
    /** List of allowed directives, e.g. 'data:', 'blob:' */
    directives?: string[];
    /** If true, includes 'self' in the directive */
    self?: boolean;
    /** If true, includes wildcard '*' in the directive */
    wildcard?: boolean;
    /** List of specific domains to include in the directive */
    domains?: string[];
    /** If true, includes 'src' in the directive */
    src?: boolean;
}

export type ContentSecurityPolicy = Omit<BasePolicy, 'src'>;

export type PermissionPolicyData = Omit<BasePolicy, 'directives'>;

/** Returns an array containing the exact domain and its wildcard subdomain counterpart */
export const CompleteDomain = (domain: string) => Array.of(domain, `*.${domain} `);

/** Represents a Content Security Policy object with various directives */
export class ContentSecurityPolicyObject {
    none: boolean;
    directives: string[];
    self: boolean;
    wildcard: boolean;
    domains: string[];
    constructor(data: ContentSecurityPolicy) {
        this.none = data.none ?? false;
        this.directives = data.directives ?? [];
        this.self = data.self ?? false;
        this.wildcard = data.wildcard ?? false;
        this.domains = data.domains ?? [];
    }

    /** Converts the CSP object into a string suitable for HTTP headers */
    parse() {
        if (this.none) {
            return `'none'`;
        }
        return [
            Array.isArray(this.directives) && this.directives ? this.directives.map((v) => `'${v}'`) : [],
            this.wildcard ? '*' : '',
            this.self ? '\'self\'' : '',
            Array.isArray(this.domains) && this.domains ? this.domains : [],
        ].flat(2);
    }
}

export class PermissionPolicy {
    none: boolean;
    self: boolean;
    wildcard: boolean;
    src: boolean;
    domains: string[];
    constructor(data: PermissionPolicyData) {
        this.none = data.none ?? false;
        this.self = data.self ?? false;
        this.wildcard = data.wildcard ?? false;
        this.src = data.src ?? false;
        this.domains = data.domains ?? [];
    }

    /** Converts the Permission Policy object into a string suitable for HTTP headers */
    parse() {
        if (this.none) {
            return '()';
        }
        if (this.wildcard) {
            return '*';
        }
        return [
            this.src ? 'src' : '',
            this.self ? '\'self\'' : '',
            Array.isArray(this.domains) && this.domains ? this.domains : [],
        ].flat(2);
    }
}
