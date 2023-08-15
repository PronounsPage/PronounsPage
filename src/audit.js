const querio = require("querio"); // For some reason import doesn't work here so...

/** @enum {string} */
export const AuditLogType = {
    // Moderation
    /** The user submitted a ban proposal */
    SubmitBanProposal: "submitBanProposal",
    /** The user applied a ban proposal */
    ApplyBanProposal: "applyBanProposal",
    /** The user cancelled all ban proposals/unbanned someone else */
    CancelBanProposals: "cancelBanProposals",
    /** The user sent a mod message */
    SendModMessage: "sendModMessage",
    /** The user impersonated another user */
    ImpersonateUser: "impersonateUser",
    /** The user overwrote someone else's content warnings */
    OverwriteContentWarnings: "overwriteContentWarnings",
    // Other
    /** The user reported someone else */
    ReportUser: "report",
    /** The user was banned for some reason */
    BeBanned: "beBanned",
}

/**
 * @type {Record<string, Array<AuditLogType>>}
 */
export const AuditLogTypeAliases = {
    moderation: [
        AuditLogType.SubmitBanProposal,
        AuditLogType.ApplyBanProposal,
        AuditLogType.CancelBanProposals,
        AuditLogType.SendModMessage,
        AuditLogType.OverwriteContentWarnings
    ]
}
for (const value of Object.values(AuditLogType)) {
    // Introduce lowercase aliases for every audit log type
    // noinspection JSValidateTypes
    AuditLogTypeAliases[value.toLowerCase()] = [value];
}

/**
 * @enum {string}
 */
export const AuditLogOrder = {
    New: "new",
    Old: "old"
}

/**
 * @param {Array<string>} types
 * @return {Array<AuditLogType>}
 */
export function resolveAuditLogTypes(types) {
    if (typeof types !== "object" || !Array.isArray(types)) {
        return []; // We fail silently to avoid crashing stuff
    }
    let set = new Set();
    for (const type of types) {
        const aliased = AuditLogTypeAliases[type.toLowerCase()];
        if (typeof aliased !== "object" || !Array.isArray(types)) {
            continue;
        }
        aliased.forEach((v) => set.add(v));
    }
    return Array.from(set);
}

// console.log("QUERIO IS", querio);

/** @enum {number} */
export const QueryUserKind = {
    Username: 0,
    Id: 1
}

/**
 * @const
 * @implements {import("querio").ParseSpec}
 */
export const querioSpec = {
    // A custom parser such that you can use IDs (`#<id>`) or usernames (`@<username>`)
    // If it isn't prefixed, it is assumed to be a username
    user: {
        /** @param {string} input */
        parse(input) {
            /** @type {string} */
            let parsable;
            /** @type {QueryUserKind} */
            let kind;
            if (input.startsWith('#')) {
                kind = QueryUserKind.Id;
            }
            if (input.startsWith('@')) {
                kind = QueryUserKind.Username;
            }

            if (kind == null) {
                parsable = input;
                kind = QueryUserKind.Username;
            } else {
                parsable = input.substring(1);
            }

            return { kind, value: parsable };
        },
        compare: (a, b) => {
            if (a.kind !== b.kind) {
                // This is actually guaranteed to always be -1 or 1 (assuming a and b are well-formed)
                // This is because the kind can currently only be 0 or 1; 1 - 0 == 1, and 0 - 1 == -1
                return a.kind - b.kind;
            }
            if (a.value !== b.value) {
                return a.value.localeCompare(b.value)
            }
            return 0;
        }
    },
    type: querio.values.string
};

// NOTE(tecc): This is just an arbitrary number, feel free to adjust it
export const querioMaxComplexity = 20;
