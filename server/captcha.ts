import { env } from './env.ts';

export const validateCaptcha = async (token: string): Promise<boolean> => {
    // In development, we want to allow bypassing captcha for testing purposes
    if (env === 'development') {
        return true;
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: {
            'content-type': 'application/x-www-form-urlencoded',
        },
        body: `response=${encodeURIComponent(token)}&secret=${encodeURIComponent(process.env.TURNSTILE_SECRET!)}`,
    });
    const body = await res.json();
    return body.success;
};
