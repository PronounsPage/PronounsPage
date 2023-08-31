import { FastifyInstance, FastifyPluginAsync } from "fastify";
import { S } from "fluent-json-schema";

/*
 * Version 1 of the API. This would be the "legacy" version.
 * Since the output of every endpoint is locale-specific,
 * every route is prefixed with the respective locale ID.
 */

export const routes = async function (app: FastifyInstance) {
    const locales = S.object()
        .prop("locale", S.string());

    app.get(
        "/:locale/pronouns",
        {
            schema: {
                params: locales
            },
        },
        () => {}
    );
} satisfies FastifyPluginAsync;
export default routes;
