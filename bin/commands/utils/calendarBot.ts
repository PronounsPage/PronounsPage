import '#server/setup.ts';

import fs from 'fs';
import type { ReadStream } from 'fs';

import { AtpAgent, RichText } from '@atproto/api';
import * as Sentry from '@sentry/node';
import { createRestAPIClient as Mastodon } from 'masto';
import type { CommandModule } from 'yargs';

import buildLocaleList from '#shared/buildLocaleList.ts';
import { newDate } from '#shared/helpers.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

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

export default {
    command: 'bot',
    describe: 'Post calendar entries to social media',
    builder: (yargs) => yargs
        .option('locales', {
            alias: 'l',
            demandOption: false,
            describe: 'The locale(s) to used to index the calendar entries, comma separated',
            type: 'string',
        })
        .option('publishers', {
            alias: 'p',
            choices: Object.keys(publishers),
            demandOption: false,
            describe: 'The platforms to publish the calendar entries to, comma separated.',
            type: 'string',
        })
        .usage('Usage: $0 calendar bot [-l [locales]] [-p [publishers]]'),
    handler: async (argv) => {
        const __dirname = process.cwd();
        const localeList = buildLocaleList('_');
        const tmpDir = `${__dirname}/cache/tmp`;
        fs.mkdirSync(tmpDir, { recursive: true });
        const imageTmpPath = `${tmpDir}/calendar-tmp.png`;

        const rootPostId: Partial<PublisherIds> = {};
        const previousId: Partial<PublisherIds> = {};

        // Default to all locales and publishers if not specified
        argv.locales ||= '';
        argv.publishers ||= '';

        if (!argv.locales) {
            console.error('No locales specified, exiting');
            return;
        }

        const publish = async <P extends keyof PublisherIds>(
            publisher: P,
            message: string,
            locale: LocaleCode,
            imagePath: string,
        ) => {
            console.log(`Publishing: ${publisher}`);

            let imageStream: ReadStream | null = null;
            try {
                imageStream = fs.createReadStream(imagePath);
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

        for (const code of argv.locales.split(',')) {
            const locale = localeList.find((locale) => locale.code === code);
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
    },
} as CommandModule<object, { locales: string; publishers: string }>;
