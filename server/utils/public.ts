import type { H3Event } from 'h3';

export const apiVersions = ['v1', 'v2', 'v3'] as const;
export type APIVersion = typeof apiVersions[number];

export enum APISupport {
    Beta = 'Beta',
    Supported = 'Supported',
    Deprecated = 'Deprecated',
    Removed = 'Removed',
    Unknown = 'Unknown',
}

export const apiSupport: Record<APIVersion, APISupport> = {
    v1: APISupport.Deprecated,
    v2: APISupport.Supported,
    v3: APISupport.Beta,
};

export const handleDeprecated = (event: H3Event) => {
    return createError({
        statusCode: 400,
        statusMessage: `Version ${event.context.apiVersion} is no longer supported. Please update your client to use the latest version.`,
    });
};
