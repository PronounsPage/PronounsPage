import { APISupport, apiVersions } from '#server/utils/public.ts';

const pathRegex = /\/api\/public\/([^/]+)/;
const noTrailingSlashRegex = /\/+$/;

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
        event.path.replace(noTrailingSlashRegex, '') !== `/api/public/${apiVersion}` && // allow passthrough to root level for API version information
        [
            APISupport.Deprecated,
            APISupport.Removed,
        ].includes(supportStatus)
    ) {
        throw createError({
            statusCode: 410,
            statusText: 'API Version is deprecated or removed',
            statusMessage: 'API Version is not supported',
        });
    }
    event.context.apiVersion = apiVersion;
});
