export const apiVersions = ['v1', 'v2', 'v3'] as const;
export type APIVersion = typeof apiVersions[number];

export enum APISupport {
    Beta = 'Beta',
    Supported = 'Supported',
    Primary = 'Primary',
    Deprecated = 'Deprecated',
    Removed = 'Removed',
    Unknown = 'Unknown',
}

export const apiSupport: Record<APIVersion, APISupport> = {
    v1: APISupport.Removed,
    v2: APISupport.Supported,
    v3: APISupport.Primary,
};
