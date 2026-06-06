export const SUBSCRIPTION_PLANS = {
    [process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID!]: 'monthly',
    [process.env.LEMONSQUEEZY_YEARLY_VARIANT_ID!]: 'yearly',
};

export type SubscriptionPlan = typeof SUBSCRIPTION_PLANS[keyof typeof SUBSCRIPTION_PLANS];

export type SubscriptionData = {
    id: string;
    orderId: string;
    customerId: string;
    plan: SubscriptionPlan;
    status: string;
    active: boolean;
    createdAt: string;
    renewsAt: string | null;
    endsAt: string | null;
};

export type SubscriptionManagementData = {
    username: string | null;
    subscriptionData: SubscriptionData | null;
    hasActiveSubscription: boolean;
    portalUrl: string | null;
};
