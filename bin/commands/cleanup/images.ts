import '#server/setup.ts';

import type { ListObjectsV2Output, ObjectIdentifier, _Object } from '@aws-sdk/client-s3';
import type { ArgumentsCamelCase, CommandModule } from 'yargs';

import { s3, s3BucketParams, s3Config } from '#server/cloudServices.ts';
import { MainDatabase } from '#server/db.ts';
import type { ProfileRow } from '#server/express/profile.ts';
import type { UserRow } from '#server/express/user.ts';
import type { SourceRow } from '#server/sources.ts';
import type { TermRow } from '#server/terms.ts';
import type { Profile } from '#shared/profile.ts';

type Args = {
    execute: boolean;
    cutoff: number;
};

const validateIds = (type: string, data: Record<string, boolean>, expectedMinimumSize: number = 0): void => {
    console.log(`${type}: ${Object.keys(data).length}`);

    if (Object.keys(data).length <= expectedMinimumSize) {
        throw new Error('List of ids has unexpectedly few items!');
    }

    const invalidKeys = [];
    for (const key of Object.keys(data)) {
        if (!key.match(/^[A-Z0-9]{26}$/)) {
            invalidKeys.push(key);
        }
    }

    if (invalidKeys.length) {
        console.warn(`${invalidKeys.length} invalid ${type} keys: ${invalidKeys.join(', ')}`);
        if (invalidKeys.length > 10) {
            throw new Error('Too many invalid keys');
        }
    }
};

const Images: CommandModule<object, Args> = {
    command: 'images',
    describe: 'Cleanup unused images from accounts, sources, and terms',
    builder: (yargs) =>
        yargs
            .option('execute', {
                alias: 'e',
                demandOption: false,
                describe: 'Actually execute the cleanup instead of doing a dry run',
                type: 'boolean',
                default: false,
            })
            .option('cutoff', {
                alias: 'c',
                demandOption: false,
                describe: 'Cutoff in hours (default: 6)',
                type: 'number',
                default: 6,
            }),
    handler: async ({ execute, cutoff }: ArgumentsCamelCase<Args>) => {
        const FRESH_CUTOFF = cutoff * 3_600_000; // hours to milliseconds

        console.log(execute ? 'WILL REMOVE FILES!' : 'Dry run');
        console.log('--- Fetching ids expected to stay ---');
        const db = new MainDatabase();

        const avatars: Record<string, true> = {};
        for (const row of await db.all<Pick<UserRow, 'avatarSource'>>(`
                SELECT avatarSource
                FROM users
                WHERE avatarSource LIKE 'https://%/images/%'
            `)) {
            avatars[row.avatarSource!.match('https://[^/]+/images/(.*)-(?:thumb|avatar).png')![1]] = true;
        }

        const flags: Record<string, true> = {};
        for (const row of await db.all<Pick<ProfileRow, 'customFlags'>>(`
                SELECT customFlags
                FROM profiles
                WHERE customFlags != '[]'
            `)) {
            for (const { value } of JSON.parse(row.customFlags)) {
                flags[value] = true;
            }
        }

        const sources: Record<string, true> = {};
        for (const row of await db.all<Pick<SourceRow, 'images'>>(`
                SELECT images
                FROM sources
                WHERE images is not null AND images != '' AND deleted = 0
            `)) {
            for (const key of row.images!.split(',')) {
                sources[key] = true;
            }
        }

        const terms: Record<string, true> = {};
        for (const row of await db.all<Pick<TermRow, 'images'>>(`
                SELECT images
                FROM terms
                WHERE images is not null AND images != ''
            `)) {
            for (const key of row.images.split(',')) {
                terms[key] = true;
            }
        }

        const cards: Record<string, true> = {};
        for (const row of await db.all<Pick<Profile, 'card'>>(`
                SELECT card
                FROM profiles
                WHERE card is not null AND card != ''
            `)) {
            cards[row.card!.match(
                `${s3Config.publicAccess}/card/[^/]+/.+-([^-]+)\.png`, // eslint-disable-line no-useless-escape -- false positive, \. is warranted
            )![1]] = true;
        }
        for (const row of await db.all<Pick<Profile, 'cardDark'>>(`
                SELECT cardDark
                FROM profiles
                WHERE cardDark is not null AND cardDark != ''
            `)) {
            const m = row.cardDark!.match(
                `${s3Config.publicAccess}/card/[^/]+/.+-([^-]+)-dark\.png`, // eslint-disable-line no-useless-escape -- false positive, \. is warranted
            );
            if (!m) {
                console.error(row.cardDark);
                continue;
            }
            cards[m[1]] = true;
        }

        validateIds('Avatars', avatars, 500_000);
        validateIds('Flags', flags, 500_000);
        validateIds('Sources', sources, 200);
        validateIds('Terms', terms, 4_000);
        validateIds('Cards', cards, 50_000);

        console.log('--- Cleaning up S3: Images ---');

        const stats = {
            overall: 0,
            fresh: 0,
            removed: 0,
            removedSize: 0,
            awsRequests: 0,
        };

        const chunkSize = 1000;
        let ContinuationToken: string | undefined = undefined;
        while (true) {
            console.log('Making a request');
            stats.awsRequests++;
            const objects: ListObjectsV2Output = await s3.listObjectsV2({
                Prefix: 'images/',
                MaxKeys: chunkSize,
                ContinuationToken,
                ...s3BucketParams,
            });
            if (!objects.Contents) {
                break;
            }

            ContinuationToken = objects.NextContinuationToken;

            const toRemove: ObjectIdentifier[] = [];
            const remove = async (object: _Object, reason: string): Promise<void> => {
                console.log(`REMOVING: ${object.Key} (${reason})`);
                toRemove.push({ Key: object.Key! });
                stats.removed += 1;
                stats.removedSize += object.Size!;
            };

            for (const object of objects.Contents) {
                stats.overall++;

                if (object.LastModified!.getTime() > new Date().getTime() - FRESH_CUTOFF) {
                    stats.fresh++;
                    continue;
                }

                const [, id, size] = object.Key!.match('images/(.*)-(.*).png')!;

                if (avatars[id] && ['thumb', 'avatar'].includes(size)) {
                    if (!['thumb', 'avatar'].includes(size)) {
                        await remove(object, 'avatar');
                    }
                    continue;
                }

                if (flags[id]) {
                    if (size !== 'flag') {
                        await remove(object, 'flag');
                    }
                    continue;
                }

                if (sources[id]) {
                    if (size !== 'big' && size !== 'thumb') {
                        await remove(object, 'source');
                    }
                    continue;
                }

                if (terms[id]) {
                    if (size !== 'flag') {
                        await remove(object, 'term');
                    }
                    continue;
                }

                await remove(object, 'not used');
            }

            if (execute && toRemove.length) {
                console.log('--- Removal request ---');
                stats.awsRequests++;
                await s3.deleteObjects({
                    Delete: {
                        Objects: toRemove,
                    },
                    ...s3BucketParams,
                });
            }

            if (objects.Contents.length < chunkSize) {
                break;
            }
        }

        console.log('--- Cleaning up S3: Cards ---');
        ContinuationToken = undefined;
        while (true) {
            console.log('Making a request');
            stats.awsRequests++;
            const objects: ListObjectsV2Output = await s3.listObjectsV2({
                Prefix: 'card/',
                MaxKeys: chunkSize,
                ContinuationToken,
                ...s3BucketParams,
            });
            if (!objects.Contents) {
                break;
            }
            ContinuationToken = objects.NextContinuationToken;

            const toRemove = [];

            for (const object of objects.Contents) {
                stats.overall++;

                if (object.LastModified!.getTime() > new Date().getTime() - FRESH_CUTOFF) {
                    stats.fresh++;
                    continue;
                }

                const id = object.Key!.endsWith('-dark.png')
                    ? object.Key!.match(/card\/[^/]+\/.+-([^-]+)-dark\.png/)![1]
                    : object.Key!.match(/card\/[^/]+\/.+-([^-]+)\.png/)![1];

                if (!cards[id]) {
                    console.log(`REMOVING: ${object.Key}`);
                    toRemove.push({ Key: object.Key! });
                    stats.removed += 1;
                    stats.removedSize += object.Size!;
                }
            }

            if (execute && toRemove.length) {
                console.log('--- Removal request ---');
                stats.awsRequests++;
                await s3.deleteObjects({
                    Delete: {
                        Objects: toRemove,
                    },
                    ...s3BucketParams,
                });
            }

            if (objects.Contents.length < chunkSize) {
                break;
            }
        }

        const sizeFmt = Intl.NumberFormat('en-GB', {
            notation: 'compact',
            compactDisplay: 'short',
            style: 'unit',
            unit: 'megabyte',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        console.log('--- Summary ---');
        console.dir(
            Object.assign(stats, { removedSize: sizeFmt.format(stats.removedSize / 2 ** 20) }),
            { depth: null, colors: true },
        );
    },
};

export default Images;
