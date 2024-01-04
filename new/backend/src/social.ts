export interface LookupDefinition {
    payloadFields: Array<string>;
}

// TODO(tecc): Handlers
const lookup_def = {
    discord: {
        payloadFields: ["username", "id"],
    },
    facebook: {
        payloadFields: ["id"],
    },
    google: {
        payloadFields: ["id"],
    },
    indieauth: {
        payloadFields: ["indieauth"],
    },
    mastodon: {
        payloadFields: ["name", "id"],
    },
    twitter: {
        payloadFields: ["name"],
    },
};
export const lookup: typeof lookup_def & Record<string, LookupDefinition> = lookup_def;