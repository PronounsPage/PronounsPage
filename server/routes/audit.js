import { Router } from "express";
import db from "../db.js";
import SQL from "sql-template-strings";

const router = Router();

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

const AuditLogOrder = {
    New: "new",
    Old: "old"
}

function intWithinRange(input, min = -Infinity, max = Infinity) {
    let parsed = parseInt(input);
    if (typeof parsed !== "number" || isNaN(parsed)) {
        return null;
    }

    return Math.min(Math.max(parsed, min), max);
}

class AuditLogOptions {
    provided = {
        logCount: 20,
        offset: 0,
        user: [], // Array of users to look for - empty means any user
        action_type: [], // Array of action types to look for - empty means any action type
        order: "new",
    };

    constructor(query_obj) {
        this.provided.logCount = intWithinRange(query_obj["count"], 1, 50) ?? 20;
        this.provided.offset = intWithinRange(query_obj["offset"], 1, Infinity);

        let order = query_obj["order"];
        if (typeof order === "string") {
            order = order.toLowerCase();
            switch (order) {
                case AuditLogOrder.New:
                case AuditLogOrder.Old:
                    this.provided.order = order;
                    break;
                default:
            }
        }
    }

    get logCount() {
        return this.provided.logCount ?? 20
    }
    get order() {
        return this.provided.order ?? AuditLogOrder.New
    }
    get offset() {
        return this.provided.offset ?? 0
    }

    get users() {
        return this.provided.user ?? []
    }
    get actionTypes() {
        return this.provided.actionTypes ?? []
    }
}

/**
 * @typedef {{ user: string, time?: Date, actionType: string, actionData: any }} LogRecord
 * @param {import("express").Request["db"]} db
 * @param {LogRecord} logRecord
 */
export function writeLogRecord(db, logRecord) {
    db.all()
}

/**
 *
 * @param {AuditLogOptions} options
 */
function formatLogRecord(options) {
}

function inClause(arr) {
    const data = arr.map((v) => SQL`'${v}'`).join(",")
    return `(${data}})`
}

router.route("/logs")
    .get(async (req, res, next) => {
        const options = new AuditLogOptions(req.query);

        let query = SQL`SELECT *
                        FROM audit_logs`;

        // TODO: where clauses
        const where = []
        if (options.users.length > 0) {
            where.push(SQL`user IN `.append(inClause(options.users)));
        }
        if (options.actionTypes.length > 0) {
            where.push(SQL`actionType IN `.append(inClause(options.actionTypes)))
        }
        query = query.append(where.join(", "));

        query = query.append(SQL`LIMIT ${options.logCount} OFFSET ${options.offset}`)

        // Ordering
        const order = [];
        switch (options.order) {
            case AuditLogOrder.New:
                order.push(SQL`logged_at DESC`);
                break;
            case AuditLogOrder.Old:
                order.push(SQL`logged_at ASC`);
                break;
        }
        order.push(SQL`id ASC`);
        query = query.append(SQL`ORDER BY`).append(order.join(","))

        console.log(query);

        const results = await req.db.all(query);
        res.json(results);
    })

router.route("/logs/:logId")
    .get((req, res, next) => {

    })

export default router;