import fs from 'node:fs/promises';

import { createCanvas, loadImage } from 'canvas';
import type { Canvas, CanvasRenderingContext2D, Image } from 'canvas';
import Pageres from 'pageres';
import sharp from 'sharp';
import SQL from 'sql-template-strings';

import type { Translations } from '../../../locale/translations.ts';
import { buildPronounUsage } from '../../../src/buildPronoun.ts';
import type { PronounUsage } from '../../../src/classes.ts';
import { Translator } from '../../../src/translator.ts';
import type { User } from '../../../src/user.ts';
import avatar from '../../avatar.ts';
import { loadSuml, loadSumlFromBase } from '../../loader.ts';
import { registerLocaleFont } from '../../localeFont.ts';

import { pronounLibrary } from '~/server/data.ts';
import type { Database } from '~/server/db.ts';

const translations = loadSuml('translations') as Translations;
const baseTranslations = loadSumlFromBase('locale/_base/translations') as Translations;

const translator = new Translator(translations, baseTranslations, global.config);

const drawCircle = (context: CanvasRenderingContext2D, image: Image, x: number, y: number, size: number): void => {
    context.save();
    context.beginPath();
    context.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2, true);
    context.closePath();
    context.clip();

    context.drawImage(image, x, y, size, size);

    context.beginPath();
    context.arc(x, y, size / 2, 0, Math.PI * 2, true);
    context.clip();
    context.closePath();
    context.restore();
};

const loadSvgImage = async (svg: string): Promise<Image> => {
    const pngBuffer = await sharp(await fs.readFile(svg)).png()
        .toBuffer();
    return await loadImage(pngBuffer);
};

const width = 1200;
const height = 600;
const mime = 'image/png';
const imageSize = 200;
const leftRatio = 4;

const getBannerKey = defineCachedFunction(async (path: string, db: Database) => {
    let result = undefined;
    if (path === 'zaimki') {
        result = await drawDefault();
    }
    if (path.startsWith('@')) {
        const user = await db.get<Pick<User, 'id' | 'username' | 'email' | 'avatarSource'>>(SQL`SELECT id, username, email, avatarSource FROM users WHERE username=${path.substring(1)}`);
        if (user) {
            result = await drawProfileBanner(user, db);
        }
    }
    if (config.calendar?.enabled && path.startsWith(config.calendar.route)) {
        result = await drawCalendar(path.substring(config.calendar.route.length + 1));
    }
    if (!result) {
        const usage = buildPronounUsage(pronounLibrary, path, config, translator);
        if (usage !== null) {
            result = await drawPronounUsage(usage);
        }
    }
    if (!result) {
        result = await drawDefault();
    }

    await useStorage('data').setItemRaw<Buffer>(`banner:${result.key}`, result.buffer);
    return result.key;
}, {
    name: 'banner',
    getKey: (path) => path,
    maxAge: 24 * 60 * 60,
});

const createBaseCanvas = async (): Promise<{ canvas: Canvas; context: CanvasRenderingContext2D; fontName: string }> => {
    const fontName = registerLocaleFont(global.config, 'fontHeadings', ['regular', 'bold']);

    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');

    const bg = await loadImage('public/bg.png');
    context.drawImage(bg, 0, 0, width, height);
    return { canvas, context, fontName };
};

const drawDefault = async () => {
    const { canvas, context, fontName } = await createBaseCanvas();
    const leftRatio = 5;
    const logo = await loadSvgImage('public/logo/logo.svg');

    context.drawImage(logo, width / leftRatio - imageSize / 2, height / 2 - imageSize / 2, imageSize, imageSize);
    context.font = `${translations.title.length < 10 ? 120 : translations.title.length < 14 ? 80 : 72}pt '${fontName}'`;
    context.fillText(translations.title, width / leftRatio + imageSize / 1.5, height / 2 + (translations.title.length < 10 ? 48 : translations.title.length < 14 ? 36 : 24));
    return { key: 'default.png', buffer: canvas.toBuffer(mime) };
};

const drawPronounUsage = async (usage: PronounUsage) => {
    const { canvas, context, fontName } = await createBaseCanvas();
    const logo = await loadSvgImage('public/logo/logo.svg');

    context.drawImage(logo, width / leftRatio - imageSize / 2, height / 2 - imageSize / 2, imageSize, imageSize);
    context.font = `48pt '${fontName}'`;
    context.fillText(`${translations.pronouns.intro}:`, width / leftRatio + imageSize / 1.5, height / 2 - 36);

    context.font = `bold ${usage.short.options.length <= 2 ? '70' : '36'}pt '${fontName}'`;
    context.fillText(
        usage.short.options.map((o) => o.replace(/ ?\[[^\]]+] ?/g, '').trim()).join('\n'),
        width / leftRatio + imageSize / 1.5,
        height / 2 + (usage.short.options.length <= 2 ? 72 : 24),
    );
    return {
        key: `pronoun:${usage.short.options.join('&').replaceAll(/[/:]/g, '-')}.png`,
        buffer: canvas.toBuffer(mime),
    };
};

const drawProfileBanner = async (user: Pick<User, 'id' | 'username' | 'email' | 'avatarSource'>, db: Database) => {
    const { canvas, context, fontName } = await createBaseCanvas();
    const logoPrimary = await loadSvgImage('public/logo/logo-primary.svg');

    try {
        const avatarImage = await loadImage(await avatar(db, user));
        drawCircle(context, avatarImage, width / leftRatio - imageSize / 2, height / 2 - imageSize / 2, imageSize);
    } catch {}

    context.font = `48pt '${fontName}'`;
    context.fillText(`@${user.username}`, width / leftRatio + imageSize, height / 2);

    context.font = `24pt '${fontName}'`;
    context.fillStyle = '#C71585';
    const logoSize = 24 * 1.25;
    context.drawImage(logoPrimary, width / leftRatio + imageSize, height / 2 + logoSize - 8, logoSize, logoSize);
    context.fillText(translations.title, width / leftRatio + imageSize + 36, height / 2 + 48);

    return { key: `user:${user.username}.png`, buffer: canvas.toBuffer(mime) };
};

const shoot = async (url: string) => {
    const pr = new Pageres({
        delay: 3,
        scale: 2,
        launchOptions: {
            headless: 'new',
        },
    });
    pr.source(process.env.NUXT_PUBLIC_BASE_URL + url, ['1500x300']);
    const screenshots = await pr.run();
    return new Buffer(screenshots[0]);
};

const drawCalendar = async (date: string) => {
    if (!config.calendar?.enabled) {
        throw new Error('config.calendar is disabled');
    }

    let url;
    const match = date.match(/(\d{4})-labels/);
    if (match) {
        const year = match[1];
        url = `/${config.calendar.route}/${year}?layout=basic&labels=true`;
    } else {
        url = `/${config.calendar.route}/${date}?layout=basic`;
    }

    return { key: `calendar:${date}.png`, buffer: await shoot(url) };
};

export default defineEventHandler(async (event) => {
    const path = (getRouterParam(event, 'path', { decode: true }) ?? '').replace(/(&amp)+$/, '').replace(/\.png$/, '');
    const db = useDatabase();

    const key = await getBannerKey(path, db);
    const banner = await useStorage('data').getItemRaw<Buffer>(`banner:${key}`);
    appendHeader(event, 'content-type', mime);
    return banner;
});
