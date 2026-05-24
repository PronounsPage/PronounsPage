import crypto from 'node:crypto';

import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import type { UserRow } from '~~/server/utils/user.ts';
import type { SubscriptionData } from '~~/shared/supporter.ts';

export default defineEventHandler(async (event) => {
    const payload = await validateWebhookCall(event);
    const db = useDatabase(event);

    const userId = payload.meta.custom_data?.user_id;
    let user: UserRow | undefined;
    if (userId) {
        user = await db.get(SQL`SELECT id, username, subscriptionData FROM users WHERE id = ${userId}`);
    }

    await auditLog(event, 'supporter/webhook', payload);

    if (!user) {
        return 'No user match';
    }

    const variantId = payload.data.attributes.variant_id?.toString();
    const plan = variantId === process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID
        ? 'monthly'
        : variantId === process.env.LEMONSQUEEZY_YEARLY_VARIANT_ID
            ? 'yearly'
            : undefined;

    const newSubscriptionData: SubscriptionData = {
        orderId: payload.data.id.toString(),
        customerId: payload.data.attributes.customer_id.toString(),
        active: undefined,
        plan,
    };

    const subscriptionData = JSON.parse(user.subscriptionData || '{}') as Record<string, SubscriptionData>;

    switch (payload.meta.event_name) {
        case 'subscription_created':
        case 'subscription_resumed':
            newSubscriptionData.active = true;
            break;
        case 'subscription_expired':
            newSubscriptionData.active = false;
            break;
        default:
            return 'No action';
    }

    subscriptionData[newSubscriptionData.orderId] = newSubscriptionData;

    const hasActiveSubscription = Object.values(subscriptionData).some((sub: SubscriptionData) => sub.active === true);

    await db.get(SQL`
        UPDATE users
        SET subscriptionData = ${JSON.stringify(subscriptionData)},
            activeSubscription = ${hasActiveSubscription ? 1 : 0}
        WHERE id = ${user.id}
    `);

    return 'OK';
});

const validateWebhookCall = async (event: H3Event) => {
    const rawBody = await readRawBody(event);
    const signature = Buffer.from(getHeader(event, 'X-Signature') ?? '', 'hex');

    if (!rawBody || signature.length === 0) {
        throw createError({
            status: 401,
            statusMessage: 'Invalid signature',
        });
    }

    const hmac = Buffer.from(
        crypto.createHmac('sha256', process.env.LEMONSQUEEZY_WEBHOOK_SECRET!).update(rawBody).digest('hex'),
        'hex',
    );

    const isValidSignature = crypto.timingSafeEqual(hmac, signature);

    if (!isValidSignature) {
        throw createError({
            status: 401,
            statusMessage: 'Invalid signature',
        });
    }

    return JSON.parse(rawBody.toString());
};
