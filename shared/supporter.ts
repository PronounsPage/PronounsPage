export type SubscriptionData = {
    orderId: string;
    customerId: string;
    active?: boolean;
};

export type SubscriptionManagementData = {
    username: string | null;
    subscriptionData: SubscriptionData | null;
    hasActiveSubscription: boolean;
    portalUrl: string | null;
};
