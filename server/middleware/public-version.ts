import { APISupport, apiVersions } from '#server/utils/public.ts';

const pathRegex = /\/api\/public\/([^/]+)/;

export default defineEventHandler(async (event) => {
    // getRouterParam is only available to individual routes, so use a regex to extract it
    const apiVersion = event.path.match(pathRegex)?.[1] as APIVersion | undefined;
    if (apiVersion === undefined) {
        return;
    }
    if (!(apiVersions as readonly string[]).includes(apiVersion)) {
        throw notFound();
    }
    const supportStatus = apiSupport[apiVersion];
    if (
        supportStatus === APISupport.Deprecated ||
        supportStatus === APISupport.Removed
    ) {
        throw createError({
            statusCode: 410, // HTTP Code 410: GONE (https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/410)
            statusText: 'API Version is depreciated or removed',
            statusMessage: 'API Version is not supported',
        });
    }
    event.context.apiVersion = apiVersion;
});
