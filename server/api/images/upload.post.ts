import { loadImage, createCanvas } from 'canvas';
import type { Canvas } from 'canvas';
import type { H3Event } from 'h3';
import sharp from 'sharp';
import { ulid } from 'ulid';

import { auditLog } from '#server/audit.ts';
import { s3, s3BucketParams } from '#server/cloudServices.ts';

export const sizes = {
    big: [1200, false],
    flag: [256, false],
    thumb: [192, true],
    avatar: [144, true],
} as const;

export const resizeImage = (
    image: Canvas,
    width: number,
    height: number,
    sx: number | null = null,
    sy: number | null = null,
): Canvas => {
    const canvas = createCanvas(width, height);
    if (sx === null || sy === null) {
        canvas.getContext('2d').drawImage(image, 0, 0, width, height);
    } else {
        canvas.getContext('2d').drawImage(image, sx, sy, width, height, 0, 0, width, height);
    }

    return canvas;
};

export const cropToSquare = (image: Canvas): Canvas => {
    return image.width > image.height
        ? resizeImage(image, image.height, image.height, (image.width - image.height) / 2, 0)
        : resizeImage(image, image.width, image.width, 0, (image.height - image.width) / 2);
};

export const scaleDownTo = (image: Canvas, size: number): Canvas => {
    if (image.width > image.height) {
        return image.width > size
            ? resizeImage(image, size, image.height * size / image.width)
            : image;
    }

    return image.height > size
        ? resizeImage(image, image.width * size / image.height, size)
        : image;
};

export default defineEventHandler(async (event: H3Event) => {
    const files = await readMultipartFormData(event);
    const query = getQuery(event);
    const auditDb = useAuditDatabase(event);
    const { user, rawUser } = await useAuthentication(event);

    if (!files) {
        throw createError({
            statusCode: 400,
        });
    }

    const requestedSizes = query.sizes === undefined || query.sizes === 'all'
        ? null
        : (query.sizes as string).split(',');

    const ids = [];
    for (const file of files) {
        const id = ulid();
        let image;
        try {
            image = await loadImage(await sharp(file.data).png().toBuffer());
        } catch {
            throw createError({
                statusCode: 400,
                statusText: 'error.invalidImage',
            });
        }

        for (const [name, [size, square]] of Object.entries(sizes)) {
            if (requestedSizes !== null && !requestedSizes.includes(name)) {
                continue;
            }

            let canvas = createCanvas(image.width, image.height);
            canvas.getContext('2d').drawImage(image, 0, 0);

            if (square) {
                canvas = cropToSquare(canvas);
            }

            canvas = scaleDownTo(canvas, size);

            await s3.putObject({
                Key: `images/${id}-${name}.png`,
                Body: canvas.toBuffer('image/png'),
                ContentType: 'image/png',
                ACL: 'public-read',
                ...s3BucketParams,
            });
        }

        ids.push(id);
    }

    await auditLog(
        auditDb,
        { user, rawUser },
        'images/uploaded',
        { ids },
    );

    return ids;
});
