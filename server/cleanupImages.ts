import './setup.ts';

import dbConnection from './db.ts';
import { awsConfig, awsParams } from './aws.ts';
import S3 from 'aws-sdk/clients/s3.js';

const execute = process.env.EXECUTE === '1';

console.log(execute ? 'WILL REMOVE FILES!' : 'Dry run');

async function cleanup(): Promise<void> {
    console.log('--- Fetching ids expected to stay ---');
    const db = await dbConnection();

    const avatars: Record<string, true> = {};
    for (const row of await db.all(`
        SELECT avatarSource
        FROM users
        WHERE avatarSource LIKE 'https://%/images/%'`)) {
        avatars[row.avatarSource.match('https://[^/]+/images/(.*)-(?:thumb|avatar).png')[1]] = true;
    }

    const flags: Record<string, true> = {};
    for (const row of await db.all(`
        SELECT customFlags
        FROM profiles
        WHERE customFlags != '{}'
    `)) {
        for (const key of Object.keys(JSON.parse(row.customFlags))) {
            flags[key] = true;
        }
    }

    const sources: Record<string, true> = {};
    for (const row of await db.all(`
        SELECT images
        FROM sources
        WHERE images is not null AND images != ''
    `)) {
        for (const key of row.images.split(',')) {
            sources[key] = true;
        }
    }

    const terms: Record<string, true> = {};
    for (const row of await db.all(`
        SELECT images
        FROM terms
        WHERE images is not null AND images != ''
    `)) {
        for (const key of row.images.split(',')) {
            terms[key] = true;
        }
    }

    const cards: Record<string, true> = {};
    for (const row of await db.all(`
        SELECT card
        FROM profiles
        WHERE card is not null AND card != ''
    `)) {
        cards[row.card.match('https://pronouns-page.s3.eu-west-1.amazonaws.com/card/[^/]+/.+-([^-]+)\.png')[1]] = true;
    }
    for (const row of await db.all(`
        SELECT cardDark
        FROM profiles
        WHERE cardDark is not null AND cardDark != ''
    `)) {
        const m = row.cardDark.match('https://pronouns-page.s3.eu-west-1.amazonaws.com/card/[^/]+/.+-([^-]+)-dark\.png');
        if (!m) {
            console.error(row.cardDark);
            continue;
        }
        cards[m[1]] = true;
    }

    console.log(`Avatars: ${Object.keys(avatars).length}`);
    console.log(`Flags: ${Object.keys(flags).length}`);
    console.log(`Sources: ${Object.keys(sources).length}`);
    console.log(`Terms: ${Object.keys(terms).length}`);
    console.log(`Cards: ${Object.keys(cards).length}`);

    await db.close();

    console.log('--- Cleaning up S3 ---');
    const s3 = new S3(awsConfig);
    let overall = 0;
    let fresh = 0;
    let removed = 0;
    let removedSize = 0;

    const chunkSize = 1000;
    let marker = undefined;
    while (true) {
        console.log('Making a request');
        const objects: S3.ListObjectsOutput = await s3.listObjects({
            Prefix: 'images/',
            MaxKeys: chunkSize,
            Marker: marker,
            ...awsParams,
        }).promise();

        const toRemove: S3.ObjectIdentifierList = [];
        const remove = async (object: S3.Object, reason: string): Promise<void> => {
            console.log(`REMOVING: ${object.Key} (${reason})`);
            toRemove.push({ Key: object.Key! });
            removed += 1;
            removedSize += object.Size!;
        };

        for (const object of objects.Contents!) {
            overall++;
            marker = object.Key;

            if (object.LastModified!.getTime() > new Date().getTime() - 60 * 60 * 1000) {
                fresh++;
                continue;
            }

            const [, id, size] = object.Key!.match('images/(.*)-(.*).png')!;

            if (avatars[id]) {
                if (size !== 'thumb' && size !== 'avatar') {
                    await remove(object, 'avatar');
                }
            } else if (flags[id]) {
                if (size !== 'flag') {
                    await remove(object, 'flag');
                }
            } else if (sources[id]) {
                if (size !== 'big' && size !== 'thumb') {
                    await remove(object, 'source');
                }
            } else if (terms[id]) {
                if (size !== 'flag') {
                    await remove(object, 'term');
                }
            } else {
                await remove(object, 'not used');
            }
        }

        if (execute && toRemove.length) {
            console.log('--- Removal request ---');
            await s3.deleteObjects({
                Delete: {
                    Objects: toRemove,
                },
                ...awsParams,
            }).promise();
        }

        if (objects.Contents!.length < chunkSize) {
            break;
        }
    }

    console.log('--- Cards ---');
    marker = undefined;
    while (true) {
        console.log('Making a request');
        const objects: S3.ListObjectsOutput = await s3.listObjects({
            Prefix: 'card/',
            MaxKeys: chunkSize,
            Marker: marker,
            ...awsParams,
        }).promise();

        const toRemove = [];

        for (const object of objects.Contents!) {
            overall++;
            marker = object.Key;

            if (object.LastModified!.getTime() > new Date().getTime() - 60 * 60 * 1000) {
                fresh++;
                continue;
            }

            const id = object.Key!.endsWith('-dark.png')
                ? object.Key!.match('card/[^/]+/.+-([^-]+)-dark\.png')![1]
                : object.Key!.match('card/[^/]+/.+-([^-]+)\.png')![1];

            if (!cards[id]) {
                console.log(`REMOVING: ${object.Key}`);
                toRemove.push({ Key: object.Key! });
                removed += 1;
                removedSize += object.Size!;
            }
        }

        if (execute && toRemove.length) {
            console.log('--- Removal request ---');
            await s3.deleteObjects({
                Delete: {
                    Objects: toRemove,
                },
                ...awsParams,
            }).promise();
        }

        if (objects.Contents!.length < chunkSize) {
            break;
        }
    }

    console.log('--- Summary ---');
    console.log(`Overall: ${overall}`);
    console.log(`Fresh: ${fresh}`);
    console.log(`Removed: ${removed}`);
    console.log(`Removed size: ${Math.round(removedSize / 1024 / 1024)} MB`);
}

cleanup();
