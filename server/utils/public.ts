import type { H3Event } from 'h3';

export type APIVersions = `v${1 | 2 | 3}`;

export enum APISupport {
    Beta = 'Beta',
    Supported = 'Supported',
    Deprecated = 'Deprecated',
    Removed = 'Removed',
    Unknown = 'Unknown',
}

export const apiSupport = {
    v1: APISupport.Deprecated,
    v2: APISupport.Supported,
    v3: APISupport.Beta,
} as Record<APIVersions, APISupport>;

export const handleDeprecated = (event: H3Event) => {
    const version = getRouterParam(event, 'version') as APIVersions;
    return createError({
        statusCode: 400,
        statusMessage: `Version ${version} is no longer supported. Please update your client to use the latest version.`,
    });
};
