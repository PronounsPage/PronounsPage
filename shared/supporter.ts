export type SubscriptionData = {
    orderId: string;
    customerId: string;
    active?: boolean;
    plan?: 'monthly' | 'yearly';
};

export type SubscriptionManagementData = {
    username: string | null;
    subscriptionData: SubscriptionData | null;
    hasActiveSubscription: boolean;
    portalUrl: string | null;
};
