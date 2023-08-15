import {Router} from "express";
import db from "../db";
import SQL from "sql-template-strings";
import {
    AuditLogType,
    AuditLogOrder,
    resolveAuditLogTypes,
    querioSpec,
    querioMaxComplexity,
    QueryUserKind
} from "../../src/audit";
import locales from "../../locale/locales";
import {handleErrorAsync} from "../../src/helpers";

const querio = require("querio");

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
        order: AuditLogOrder.New,
        rawQuery: "",
        /**
         * @type {import("querio").Condition<typeof querioSpec>}
         */
        parsedQuery: undefined,
        /**
         * @type {import("querio").Condition}
         */
        optimisedQuery: undefined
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

        let rawQuery = query_obj["query"];
        if (typeof rawQuery === "string") {
            this.provided.rawQuery = rawQuery;
            try {
                this.provided.parsedQuery = querio.parse(rawQuery, querioSpec);
            } catch (e) {
                throw new Error(`invalid query: ${e}`);
            }
            const complexity = querio.calculateComplexity(this.provided.parsedQuery, querioSpec);
            if (complexity > querioMaxComplexity) {
                throw new Error("query complexity is too great")
            }
            this.provided.optimisedQuery = querio.optimise(this.provided.parsedQuery, querioSpec);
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

    get query() {
        return this.provided.optimisedQuery;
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

const sqlOpenParen = SQL`(`;
const sqlCloseParen = SQL`)`;
const sqlAnd = SQL` AND `;
const sqlOr = SQL` OR `;
const sqlNot = SQL`NOT `;

function appendFn(builder, operands, delimiter, output, useParentheses) {
    if (useParentheses) output.push(sqlOpenParen);
    let putDelimiter = false;
    for (const operand of operands) {
        if (putDelimiter) {
            output.push(delimiter);
        }
        builder(operand, output);
        putDelimiter = true;
    }
    if (useParentheses) output.push(sqlCloseParen);
}

/**
 * @param {import("querio").Condition<typeof querioSpec>} query
 * @param {Array<import("sql-template-strings").SQLStatement>} clauses
 * @param {boolean} useParenthesesIfNecessary
 */
function buildQuery(query, clauses, useParenthesesIfNecessary = false) {
    switch (query.type) {
        case "not": {
            const operand = query.operand;
            clauses.push(sqlNot);
            buildQuery(operand, clauses, true);
            break;
        }
        case "and":
        case "or": {
            const delimiter = query.type === "and" ? sqlAnd : sqlOr;
            const operands = query.operands;
            const useParentheses = useParenthesesIfNecessary && operands.length > 1;
            appendFn((v) => buildQuery(v, clauses, true), operands, delimiter, clauses, useParentheses)

            break;
        }
        case "user": {
            const s = query.value.value;
            switch (query.value.kind) {
                case QueryUserKind.Username:
                    clauses.push(SQL`username = ${s}`);
                    break;
                case QueryUserKind.Id:
                    clauses.push(SQL`userId = ${s}`);
                    break;
            }
            break;
        }
        case "type": {
            const types = resolveAuditLogTypes([query.value.toLowerCase()]);
            if (types.length < 1) throw new Error(`Invalid audit log type: ${query.value}`);
            const useParentheses = useParenthesesIfNecessary && types.length > 1;
            appendFn((v) => clauses.push(SQL`actionType = ${v}`), types, sqlOr, clauses, useParentheses);
            break;
        }
        default: {
            throw new Error(`Unhandled condition type ${query.type}: ${JSON.stringify(query)}`)
        }
    }
}

router.route("/logs")
    .get(handleErrorAsync(async (req, res, next) => {
        /*if (!req.isGranted('*')) {
            return res.status(401).json({ error: "Unauthorised"});
        }*/
        let options;
        try {
            options = new AuditLogOptions(req.query);
        } catch (e) {
            // This should be safe
            return res.status(400).json({error: "Invalid request: " + e});
        }

        let query = SQL`SELECT * FROM audit_logs_new`;
        const where = [];
        if (options.query) {
            const q = options.query;
            const clauses = [];
            try {
                buildQuery(q, clauses);
            } catch (e) {
                console.error(`An error occurred whilst building the query: ${e}`);
                return res.status(500).json({error: "Internal server error"})
            }
            where.push(joinQueryParts(clauses, ""));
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
            // const results = await req.db.all(query);
            // res.json(results);
            res.json({
                logs: await req.db.all(query),
                // optQuery: options.query
            });
        } catch (e) {
            res.status(500).json({error: "Could not query database"})
            console.error(e);
        }
    }))

router.route("/logs/:logId")
    .get(async (req, res, next) => {
        /*if (!req.isGranted('*')) {
            return res.status(401).json({ error: "Unauthorised"});
        }*/
        const logId = parseInt(req.params.logId);

        const log = await req.db.get(SQL`SELECT * FROM audit_logs_new WHERE id = ${logId}`);

        if (typeof log !== "object") {
            return res.status(404).json({
                error: "No such log"
            });
        }
        res.json({
            logId,
            log
        });
    })

export default router;