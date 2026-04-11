import { apiVersions } from '#server/utils/public.ts';

const pathRegex = /\/api\/public\/([^/]+)/;

export default defineEventHandler(async (event) => {
    // getRouterParam is only available to individual routes, so use a regex to extract it
    const apiVersion = event.path.match(pathRegex)?.[1];
    if (apiVersion === undefined) {
        return;
    }
    if (!(apiVersions as readonly string[]).includes(apiVersion)) {
        throw notFound();
    }
    event.context.apiVersion = apiVersion as APIVersion;
});
