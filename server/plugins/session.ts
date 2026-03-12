import { longtimeCookieSetting } from '#shared/cookieSettings.ts';

export default defineNitroPlugin((nitroApp) => {
    nitroApp.h3App.stack.unshift({
        route: '',
        handler: eventHandler(async (event) => {
            if (!event.context.session) {
                event.context.session = await useSession(event, {
                    password: process.env.SECRET!,
                    cookie: {
                        sameSite: undefined, // somehow, sameSite=lax breaks sign-in with apple 🙄
                        ...longtimeCookieSetting,
                    },
                });
            }
        }),
    });
});
