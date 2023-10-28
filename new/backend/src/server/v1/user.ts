import { ApiError, localeSpecific, replyError } from "#self/server/v1";
import { db } from "#self/db";
import { Type } from "@sinclair/typebox";
import { validateCaptcha } from "#self/util/turnstile";

function isSpamLike(usernameOrEmail: string) {
    return usernameOrEmail.length > 128;
}

export const plugin = async function (app) {
    app.post(
        "/:locale/user/init",
        {
            schema: {
                body: Type.Object({
                    usernameOrEmail: Type.String(),
                    captchaToken: Type.String(),
                }),
            },
        },
        async (req, reply) => {
            let identifier = req.body.usernameOrEmail;
            if (isSpamLike(identifier)) {
                // This is different from how the old code does it
                // The old code does `req.socket.end()` (equivalent is `req.raw.socket.end()`)
                return replyError(reply, ApiError.BAD_REQUEST);
            }

            // We validate captcha after because it's considerably less time-consuming hypothetically
            // This requires an entire request
            if (!(await validateCaptcha(req.body.captchaToken))) {
                return replyError(reply, ApiError.BAD_REQUEST); // Yet another difference: old code has a separate error for captcha failures
            }

            const isEmail = isEmail;
        }
    );
} satisfies AppPluginAsync;
export default plugin;
