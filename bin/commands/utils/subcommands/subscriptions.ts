/* eslint-disable camelcase */
import '~~/server/setup.ts';

import SQL from 'sql-template-strings';
import { ulid, decodeTime } from 'ulid';

import Command from '#bin/lib/command.ts';
import { CAMPAIGNS } from '#bin/src/utils/subscriptions.ts';
import type { Subscription, SubscriptionMessage } from '#bin/src/utils/subscriptions.ts';
import { newDate } from '#shared/helpers.ts';
import { loadTranslator } from '~~/server/data.ts';
import { MainDatabase } from '~~/server/db.ts';
import mailer from '~~/server/mailer.ts';

const Subsciptions = new Command(
    'subscriptions',
    {
        describe: 'Send subscription messages',
    },
    [],
    [],
);

Subsciptions.handle = async (_argv) => {
    const db = new MainDatabase();
    const translator = await loadTranslator('_');

    const sent: Record<string, unknown[]> = {};
    for (const { subscription_id, campaign } of await db.all<SubscriptionMessage>(SQL`SELECT * FROM subscription_messages`)) {
        if (sent[subscription_id] === undefined) {
            sent[subscription_id] = [];
        }
        sent[subscription_id].push(campaign);
    }

    const now = newDate();

    for (const { id, locale, type, email } of await db.all<Subscription>(SQL`SELECT * FROM subscriptions`)) {
        const campaign = CAMPAIGNS.filter((n) => {
            return n.type === type &&
                now >= n.sendAt &&
                decodeTime(id) <= n.sendAt.getTime() && // don't send to people who signed up after send date
                (n.locales === undefined || n.locales.includes(locale)) &&
                !(sent[id] || []).includes(n.name)
            ;
        })?.[0];

        if (!campaign) {
            continue;
        }

        console.log(`Sending to ${email}`);

        await mailer(email, campaign, translator, {
            emailEncoded: encodeURIComponent(email),
        });

        await db.get(SQL`INSERT INTO subscription_messages (id, subscription_id, campaign)
            VALUES (${ulid()}, ${id}, ${campaign.name})`);
    }

    await db.close();
};

export default Subsciptions;
