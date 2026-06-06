import SQL from 'sql-template-strings';

import type { SubscriptionData, SubscriptionManagementData } from '~~/shared/supporter.ts';

export default defineEventHandler(async (event) => {
    const response: SubscriptionManagementData = {
        username: null,
        subscriptionData: null,
        hasActiveSubscription: false,
        portalUrl: null,
    };

    const { user } = await useAuthentication(event);
    if (!user) {
        return response;
    }

    const db = useDatabase(event);
    const dbUser: { username: string; subscriptionData: string | null; activeSubscription: 0 | 1 } | undefined = await db.get(SQL`
        SELECT username, subscriptionData, activeSubscription
        FROM users
        WHERE id = ${user.id}
    `);
    if (!dbUser) {
        return response;
    }

    response.username = dbUser.username;
    response.subscriptionData = Object.values(JSON.parse(dbUser.subscriptionData || '{}') as Record<string, SubscriptionData>)
        .filter((sub: SubscriptionData) => sub.active)[0] || null;
    response.hasActiveSubscription = !!dbUser.activeSubscription;

    if (!response.subscriptionData || !response.subscriptionData.customerId) {
        return response;
    }

    const customerResponse = await fetch(`https://api.lemonsqueezy.com/v1/customers/${response.subscriptionData.customerId}`, {
        headers: {
            'Authorization': `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
            'Content-Type': 'application/vnd.api+json',
            'Accept': 'application/vnd.api+json',
        },
    });

    if (!customerResponse.ok) {
        throw new Error(`LemonSqueezy error: ${await customerResponse.text()}`);
    }

    response.portalUrl = (await customerResponse.json()).data.attributes.urls.customer_portal;

    return response;
});
