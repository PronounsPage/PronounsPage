import { eventHandler } from 'h3';
import { defineNitroPlugin } from 'nitropack/runtime';

export default defineNitroPlugin((nitroApp) => {
    nitroApp.h3App.stack.unshift({
        // get all routes matching '/api/public/{version}/**' and set the apiVersion in the context
        route: '/api/public/:version/**',
        handler: eventHandler(async (event) => {
            const version = getRouterParam(event, 'version')! as APIVersions;
            if (!apiSupport[version]) {
                throw createError({
                    statusCode: 404,
                    statusText: 'Version not found',
                });
            }
            if (apiSupport[version] === APISupport.Removed) {
                throw createError({
                    statusCode: 410,
                    statusText: 'Version has been removed',
                });
            }
            event.context.apiVersion = version;
        }),
    });
});
