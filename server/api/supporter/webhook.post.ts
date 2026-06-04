import crypto from 'node:crypto';

import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import type { UserRow } from '~~/server/utils/user.ts';
import { SUBSCRIPTION_PLANS } from '~~/shared/supporter.ts';
import type { SubscriptionData } from '~~/shared/supporter.ts';

export default defineEventHandler(async (event) => {
    const payload = await validateWebhookCall(event);
    const db = useDatabase(event);

    const userId = payload.meta.custom_data?.user_id;
    let user: UserRow | undefined;
    if (userId) {
        user = await db.get(SQL`SELECT id, username, subscriptionData FROM users WHERE id = ${userId}`);
    }

    await auditLog(event, 'supporter/webhook', {
        userId: user?.id,
        ...payload,
    });

    if (!user) {
        return 'No user match';
    }

    if (payload.data.type !== 'subscriptions') {
        return 'No action needed';
    }

    const userSubscriptions = JSON.parse(user.subscriptionData || '{}') as Record<string, SubscriptionData>;
    const newSubscription = extractSubscriptionData(payload);
    userSubscriptions[newSubscription.id] = newSubscription;

    const hasActiveSubscription = Object.values(userSubscriptions).some((sub: SubscriptionData) => sub.active === true);

    await db.get(SQL`
        UPDATE users
        SET subscriptionData = ${JSON.stringify(userSubscriptions)},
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const extractSubscriptionData = (payload: any): SubscriptionData => {
    // https://docs.lemonsqueezy.com/api/subscriptions/the-subscription-object
    return {
        id: payload.data.id,
        orderId: payload.data.attributes.order_id.toString(),
        customerId: payload.data.attributes.customer_id.toString(),
        plan: SUBSCRIPTION_PLANS[payload.data.attributes.variant_id.toString()],
        status: payload.data.attributes.status,
        active: payload.data.attributes.status !== 'expired',
        createdAt: payload.data.attributes.created_at,
        renewsAt: payload.data.attributes.renews_at,
        endsAt: payload.data.attributes.ends_at,
    };
};
