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
    v3: APISupport.Supported,
} as Record<APIVersions, APISupport>;

export const getVersion = (event: H3Event) => event.context.apiVersion as APIVersions;
