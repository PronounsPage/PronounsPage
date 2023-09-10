import { Type } from "@sinclair/typebox";
import { examplesFor, getLocale, Pronoun, PronounExample } from "#self/locales";
import { isNotBlank, parseBool } from "@pronounspage/common/util";

export type V1AppInstance = AppInstance;

export interface ApiErrorOptions {
    code: number;
    message: string;
    detail?: string;
}

/**
 * Creates an error object for the v1 API endpoints.
 * This function may seem a bit extraneous but it's a useful utility for consistency.
 * @param options
 */
export function error<T extends ApiErrorOptions>(options: T) {
    const response: Record<string, unknown> = {
        code: options.code,
        message: options.message,
    };
    if (options.detail) {
        response.detail = options.detail;
    }
    return response;
}

export function replyError<T extends ApiErrorOptions>(
    reply: AppReply,
    options: T
): AppReply {
    const response = error(options);
    return reply.status(options.code).send(response);
}

const ApiError = {
    INVALID_LOCALE: {
        code: 404,
        message: "Invalid locale",
    },
    UNKNOWN_PRONOUN: {
        code: 404,
        message: "We aren't aware of any such pronoun. Perhaps there's a typo?",
    },
} satisfies Record<string, ApiErrorOptions>;

/*
 * Version 1 of the API. This would be the "legacy" version.
 * Since the output of every endpoint is locale-specific,
 * every route is prefixed with the respective locale ID.
 */

export const routes = async function (app: AppInstance) {
    const localeSpecific = Type.Object({
        locale: Type.String(),
    });

    function transformPronoun(pronoun: Pronoun, examples: Array<PronounExample>) {
        const morphemes: Record<string, string> = {};
        const pronunciations: Record<string, string> = {};
        for (const [name, form] of Object.entries(pronoun.forms)) {
            morphemes[name] = form.written;
            pronunciations[name] = form.pronounced;
        }
        return {
            canonicalName: pronoun.keys[0],
            description: pronoun.description,
            normative: pronoun.isNormative,
            morphemes,
            pronunciations,
            plural: [pronoun.isPlural],
            pluralHonorific: [pronoun.isPluralHonorific],
            aliases: pronoun.keys.slice(1),
            history: pronoun.history ?? "",
            pronounceable: pronoun.isPronounceable,
            thirdForm: pronoun.thirdForm ?? null,
            smallForm: pronoun.smallForm ?? null,
            sourcesInfo: pronoun.source ?? null,
            examples: examplesFor(pronoun, examples),
        };
    }

    app.get(
        "/:locale/pronouns",
        {
            schema: {
                params: localeSpecific,
            },
        },
        (request, reply) => {
            const locale = getLocale(request.params.locale);
            if (locale === null) {
                return replyError(reply, ApiError.INVALID_LOCALE);
            }

            const obj: Record<string, unknown> = {};
            for (const pronoun of locale.pronouns) {
                obj[pronoun.keys[0]] = transformPronoun(
                    pronoun,
                    locale.examples
                );
            }

            return obj;
        }
    );

    function parseExample(s: string): PronounExample {
        const [singular, plural, isHonorific] = s.split('|');
        return {
            singular: isNotBlank(singular) ? singular : undefined,
            plural: isNotBlank(plural) ? plural : undefined,
            isHonorific: isNotBlank(isHonorific) && parseBool(isHonorific),
        };
    }

    app.get(
        "/:locale/pronouns/*",
        {
            schema: {
                params: Type.Intersect([
                    localeSpecific,
                    Type.Object({ "*": Type.String() }),
                ]),
                querystring: Type.Object({
                    "examples[]": Type.Array(Type.String(), { default: [] }),
                }),
            },
        },
        (req, reply) => {
            const locale = getLocale(req.params.locale);
            if (locale == null) {
                return replyError(reply, ApiError.INVALID_LOCALE);
            }

            const key = req.params["*"].split("/").filter(isNotBlank).join("/"); // This is to get rid of any extraneous parts
            const found = locale.pronoun(key);
            if (found == null) {
                return replyError(reply, ApiError.UNKNOWN_PRONOUN);
            }

            const examples = req.query["examples[]"];

            return transformPronoun(found, examples.length < 1 ? locale.examples : examples.map(parseExample));
        }
    );
} satisfies AppPluginAsync;
export default routes;
