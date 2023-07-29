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
        aliased.forEach((v) => set.add(v));
    }
    return Array.from(set);
}