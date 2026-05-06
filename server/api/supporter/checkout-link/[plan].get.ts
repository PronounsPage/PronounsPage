import { getLocale, loadConfig } from '#server/data.ts';
import { getUrlForLocale } from '~/src/domain.ts';

const PLANS = {
    monthly: process.env.LEMONSQUEEZY_MONTHLY_VARIANT_ID,
    yearly: process.env.LEMONSQUEEZY_YEARLY_VARIANT_ID,
};

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    if (!user) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const plan = PLANS[getRouterParam(event, 'plan') as 'monthly' | 'yearly'];
    const count = parseInt(getQuery(event).count as string || '1', 10);
    if (!plan || count < 1) {
        throw createError({
            status: 404,
            statusMessage: 'Plan not found',
        });
    }

    const locale = getLocale(event);
    const config = await loadConfig(locale);
    const redirectUrl = `${getUrlForLocale(locale)}/${config.user.route}#supporter`;

    const response = await fetch('https://api.lemonsqueezy.com/v1/checkouts', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
            'Content-Type': 'application/vnd.api+json',
            'Accept': 'application/vnd.api+json',
        },
        body: JSON.stringify({
            data: {
                type: 'checkouts',
                attributes: {
                    product_options: {
                        redirect_url: redirectUrl,
                    },
                    checkout_data: {
                        email: user.email && !user.email.endsWith('.oauth')
                            ? user.email
                            : undefined,
                        custom: {
                            user_id: user.id,
                        },
                        variant_quantities: [{
                            variant_id: plan,
                            quantity: count,
                        }],
                    },
                },
                relationships: {
                    store: {
                        data: {
                            type: 'stores',
                            id: process.env.LEMONSQUEEZY_SHOP_ID,
                        },
                    },
                    variant: {
                        data: {
                            type: 'variants',
                            id: plan,
                        },
                    },
                },
            },
        }),
    });

    if (!response.ok) {
        throw new Error(`LemonSqueezy error: ${await response.text()}`);
    }

    return (await response.json()).data.attributes.url;
});
