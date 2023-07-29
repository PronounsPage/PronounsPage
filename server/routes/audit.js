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
        user: [], // Array of users to look for - empty means any user
        locale: [],
        actionType: [], // Array of action types to look for - empty means any action type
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
                    // Nothing here.
            }
        }

        let actionTypes = query_obj["actionType"];
        if (actionTypes) {
            this.provided.actionType = resolveAuditLogTypes(coerceToArray(actionTypes));
        }
        let locale = query_obj["locale"];
        if (locale) {
            this.provided.locale = coerceToArray(actionTypes);
        }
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
    const data = arr.map((v) => SQL`${v}`).join(",")
    return `(${data}})`
}

router.route("/logs")
    .get(async (req, res, next) => {
        const options = new AuditLogOptions(req.query);

        let query = SQL`SELECT * FROM audit_logs_new`;

        const where = []
        if (options.users.length > 0) {
            where.push(SQL`user IN `.append(inClause(options.users)));
        }
        if (options.actionTypes.length > 0) {
            where.push(SQL`actionType IN `.append(inClause(options.actionTypes)))
        }
        if (where.length > 0) query = query.append("WHERE").append(where.join(" AND "));

        query = query.append(SQL`LIMIT ${options.logCount} OFFSET ${options.offset}`)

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
        query = query.append(SQL`ORDER BY`).append(order.join(","))

        res.json(query);

        // const results = await req.db.all(query);
        // res.json(results);
    })

router.route("/logs/:logId")
    .get((req, res, next) => {

    })

export default router;