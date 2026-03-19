import '#server/setup.ts';

import fs from 'fs';
import type { ReadStream } from 'fs';

import { AtpAgent, RichText } from '@atproto/api';
import * as Sentry from '@sentry/node';
import { createRestAPIClient as Mastodon } from 'masto';
import z from 'zod';

import Command from '#bin/lib/command.ts';
import Option from '#bin/lib/option.ts';
import { __dirname } from '#bin/src/utils/base.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';
import { newDate } from '#shared/helpers.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const CalendarBot = new Command(
    'calendarBot',
    {
        describe: 'Create translation files for a specific locale',
    },
    [
        new Option(
            'locales',
            {
                alias: 'l',
                default: '',
                demandOption: false,
                describe: 'The locale(s) to used to index the calendar entries, comma separated',
                type: 'string',
            },
            z.string().default(''),
        ),
        new Option(
            'publishers',
            {
                alias: 'p',
                default: '',
                demandOption: false,
                describe: 'The platforms to publish the calendar entries to, comma separated. Supported values are "mastodon" and "bluesky"',
                type: 'string',
            },
            z.string().default(''),
        ),
    ],
    [],
);

type BlueskyId = { uri: string; cid: string };

type PublisherIds = {
    mastodon: string;
    bluesky: BlueskyId;
};
type Publishers = {
    [P in keyof PublisherIds]: (
        tweet: string,
        image: ReadStream | null,
        rootId: PublisherIds[P] | undefined,
        previousId: PublisherIds[P] | undefined,
        locale: string,
    ) => Promise<PublisherIds[P] | undefined>;
};

const publishers: Publishers = {
    async mastodon(
        tweet: string,
        image: ReadStream | null,
        _rootId: string | undefined,
        previousId: string | undefined,
        locale: string,
    ) {
        const client = Mastodon({
            url: `https://${process.env.MASTODON_CALENDAR_INSTANCE}`,
            accessToken: process.env.MASTODON_CALENDAR_ACCESS_TOKEN,
        });

        const mediaIds = [];
        if (image) {
            try {
                const chunks = [];
                for await (const chunk of image) {
                    chunks.push(chunk);
                }

                const mediaResponse = await client.v1.media.create({
                    file: new Blob(chunks, { type: 'image/png' }),
                    description: 'Screenshot of the link above',
                });
                console.log(mediaResponse);
                mediaIds.push(mediaResponse.id);
            } catch (error) {
                console.error(error);
                Sentry.captureException(error);
            }
        }

        const language = tweet.match(/^\[(.*)]/)![1];

        try {
            const tweetResponse = await client.v1.statuses.create({
                status: tweet,
                mediaIds,
                visibility: 'unlisted',
                ...previousId
                    ? {
                            inReplyToId: previousId,
                            spoilerText: language,
                        }
                    : {},
                language: locale,
            });
            console.log(tweetResponse);
            return tweetResponse.id;
        } catch (error) {
            console.error(error);
            Sentry.captureException(error);
        }
    },
    async bluesky(
        tweet: string,
        image: ReadStream | null,
        rootId: BlueskyId | undefined,
        previousId: BlueskyId | undefined,
        locale: string,
    ) {
        const agent = new AtpAgent({ service: 'https://bsky.social' });
        await agent.login({
            identifier: process.env.BLUESKY_CALENDAR_IDENTIFIER!,
            password: process.env.BLUESKY_CALENDAR_PASSWORD!,
        });

        const media = [];
        if (image) {
            try {
                const uploadResponse = await agent.uploadBlob(image as unknown as Blob, { encoding: 'image/png' });
                console.log(uploadResponse);
                media.push(uploadResponse.data.blob);
            } catch (error) {
                console.error(error);
                Sentry.captureException(error);
            }
        }

        try {
            const rt = new RichText({
                text: tweet,
            });
            await rt.detectFacets(agent);

            const postResponse = await agent.post({
                $type: 'app.bsky.feed.post',
                text: rt.text,
                facets: rt.facets,
                embed: {
                    $type: 'app.bsky.embed.images',
                    images: media.map((blob) => ({ image: blob, alt: '' })),
                },
                ...(rootId && previousId)
                    ? {
                            reply: {
                                root: rootId,
                                parent: previousId,
                            },
                        }
                    : {},
                langs: [locale],
                createdAt: newDate().toISOString(),
            });
            console.log(postResponse);
            return {
                uri: postResponse.uri,
                cid: postResponse.cid,
            };
        } catch (error) {
            console.error(error);
            Sentry.captureException(error);
        }
    },
};

const isPublisher = (value: string): value is keyof PublisherIds => {
    return value in publishers;
};

const rootPostId: Partial<PublisherIds> = {};
const previousId: Partial<PublisherIds> = {};

const publish = async <P extends keyof PublisherIds>(
    publisher: P,
    message: string,
    locale: LocaleCode,
    imageTmpPath: string,
) => {
    console.log(`Publishing: ${publisher}`);

    let imageStream: ReadStream | null = null;
    try {
        imageStream = fs.createReadStream(imageTmpPath);
    } catch { void 0; }

    const postId = await publishers[publisher](
        message,
        imageStream,
        rootPostId[publisher],
        previousId[publisher],
        locale,
    );
    console.log(postId);
    if (!rootPostId[publisher]) {
        rootPostId[publisher] = postId;
    }
    previousId[publisher] = postId;
};

CalendarBot.handle = async (argv) => {
    const locales = buildLocaleList('_');
    const tmpDir = `${__dirname}/cache/tmp`;
    fs.mkdirSync(tmpDir, { recursive: true });
    const imageTmpPath = `${tmpDir}/calendar-tmp.png`;

    for (const code of argv.locales.split(',')) {
        const locale = locales.find((locale) => locale.code === code);
        if (!locale) {
            console.error(`unknown locale ${code}`);
            continue;
        }
        console.log('------------');
        console.log(locale.name);

        try {
            const { message, image } = await fetch(`${locale.url}/api/calendar/today`)
                .then((res) => res.json()) as Record<string, string>;

            console.log('<<<', message, '>>>');

            if (!message) {
                continue;
            }

            fs.writeFileSync(
                imageTmpPath,
                Buffer.from(await (await fetch(image)).arrayBuffer()),
                { encoding: 'binary' },
            );

            for (const publisher of argv.publishers.split(',')) {
                if (isPublisher(publisher)) {
                    await publish(publisher, message, locale.code, imageTmpPath);
                }
            }
        } catch (error) {
            console.error(error);
            Sentry.captureException(error);
        }
    }
};

export default CalendarBot;
