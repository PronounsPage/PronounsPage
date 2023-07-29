import { Router } from "express";
import db from "../db";
import SQL from "sql-template-strings";
import {AuditLogType, AuditLogOrder, resolveAuditLogTypes} from "../../src/audit";
import locales from "../../locale/locales";

const router = Router();

function intWithinRange(input, min = -Infinity, max = Infinity) {
    let parsed = parseInt(input);
    if (typeof parsed !== "number" || isNaN(parsed)) {
        return null;
    }

    return Math.min(Math.max(parsed, min), max);
}

/**
 *
 * @template I, O
 * @param {I | Array<I>}input
 * @param {(input: I) => O} coerceValue
 * @returns {Array<O>}
 */
function coerceToArray(input, coerceValue = (v) => v) {
    if (Array.isArray(input)) {
        return input.map((v) => coerceValue(v))
    }
    return [coerceValue(input)];
}

class AuditLogOptions {
    provided = {
        logCount: 20,
        offset: 0,
        userId: [], // Array of users to look for - empty means any user
        username: [],
        locale: [],
        actionType: [], // Array of action types to look for - empty means any action type
        order: "new",
    };

    constructor(query_obj) {
        this.provided.logCount = intWithinRange(query_obj["count"], 1, 50) ?? 20;
        this.provided.offset = intWithinRange(query_obj["offset"], 0, Infinity);

        let order = query_obj["order"];
        if (typeof order === "string") {
            order = order.toLowerCase();
            switch (order) {
                case AuditLogOrder.New:
                case AuditLogOrder.Old:
                    this.provided.order = order;
                    break;
                default:
                    // Nothing here.
            }
        }

        let actionType = query_obj["actionType"];
        if (actionType) {
            this.provided.actionType = resolveAuditLogTypes(coerceToArray(actionType));
        }
        let locale = query_obj["locale"];
        if (locale) {
            this.provided.locale = coerceToArray(actionType);
        }

        let userId = query_obj["userId"];
        // TODO: User IDs and usernames
    }

    // Creating getters like this may come across as overly pedantic but
    get logCount() {
        return this.provided.logCount ?? 20
    }
    get order() {
        return this.provided.order ?? AuditLogOrder.New
    }
    get offset() {
        return this.provided.offset ?? 0
    }

    get userIds() {
        return this.provided.userId ?? []
    }
    get username() {
        return this.provided.userId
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
    const query = SQL`(`;
    appendPartsToQuery(query, arr, ", ");
    query.append(")");
    return query
}

function appendPartsToQuery(query, arr, delimiter) {
    let i = 0;
    for (const element of arr) {
        if (i !== 0) {
            query.append(delimiter);
        }
        query.append(element);
        i++;
    }
}
function joinQueryParts(arr, delimiter) {
    let query = SQL``;
    appendPartsToQuery(query, arr, delimiter);
    return query;
}

function sqlParam(v) {
    return SQL`${v}`
}

router.route("/logs")
    .get(async (req, res, next) => {
        const options = new AuditLogOptions(req.query);

        let query = SQL`SELECT * FROM audit_logs_new`;

        const where = []
        if (options.userIds.length > 0) {
            where.push(SQL`userI IN `.append(inClause(options.userIds.map(sqlParam))));
        }
        if (options.actionTypes.length > 0) {
            where.push(SQL`actionType IN `.append(inClause(options.actionTypes.map(sqlParam))))
        }
        if (where.length > 0) {
            query.append(" WHERE ");
            appendPartsToQuery(query, where, " AND ");
        }

        // Ordering
        const order = [];
        switch (options.order) {
            case AuditLogOrder.New:
                order.push(SQL`loggedAt DESC`);
                break;
            case AuditLogOrder.Old:
                order.push(SQL`loggedAt ASC`);
                break;
        }
        order.push(SQL`id ASC`);
        // Even though the previous statement guarantees that this is always true,
        // it can't hurt to do it properly
        if (order.length > 0) {
            query.append(SQL` ORDER BY `);
            appendPartsToQuery(query, order, ", ")
        }

        // Limits and offsets/pagination
        query.append(SQL` LIMIT ${options.logCount} OFFSET ${options.offset}`)

        try {
            const results = await req.db.all(query);
            res.json(results);
        } catch (e) {
            res.status(500).json({error: "Could not query database"})
            console.error(e);
        }
    })

router.route("/logs/:logId")
    .get((req, res, next) => {

    })

export default router;