import fs from 'node:fs/promises';

import { createCanvas, loadImage } from 'canvas';
import type { CanvasRenderingContext2D, Image } from 'canvas';
import sharp from 'sharp';
import SQL from 'sql-template-strings';

import avatar from '#server/avatar.ts';
import { getLocale, loadConfig, loadPronounLibrary, loadTranslator } from '#server/data.ts';
import type { Database } from '#server/db.ts';
import { registerLocaleFont } from '#server/localeFont.ts';
import type { Translator } from '#shared/translations/translator.ts';
import type { User } from '#shared/user.ts';
import type { Config } from '~~/locale/config.ts';
import { buildPronounUsage } from '#shared/pronouns/buildPronoun.ts';
import type { PronounLibrary } from '#shared/pronouns/pronounLibrary.ts';
import type { PronounUsage } from '#shared/pronouns/pronoun.ts';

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

const getBannerKey = defineCachedFunction(async (
    path: string,
    db: Database,
    config: Config,
    translator: Translator,
    pronounLibrary: PronounLibrary,
) => {
    const fontName = registerLocaleFont(config, 'fontHeadings', ['regular', 'bold']);

    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');

    const bg = await loadImage('public/bg.png');
    context.drawImage(bg, 0, 0, width, height);

    let key = undefined;
    if (path === 'zaimki') {
        key = await drawDefault(context, fontName, translator);
    } else if (path.startsWith('zaimki-')) {
        key = await drawModule(context, fontName, translator, path.split('-', 2)[1]);
    }
    if (!key && path.startsWith('@')) {
        const user = await db.get<Pick<User, 'id' | 'username' | 'email' | 'avatarSource'>>(
            SQL`SELECT id, username, email, avatarSource FROM users WHERE username=${path.substring(1)}`,
        );
        if (user) {
            key = await drawProfileBanner(context, fontName, translator, user, db);
        }
    }
    if (!key) {
        const usage = buildPronounUsage(pronounLibrary, path, config, translator);
        if (usage !== null) {
            key = await drawPronounUsage(context, fontName, translator, usage);
        }
    }
    if (!key) {
        key = await drawDefault(context, fontName, translator);
    }

    await useStorage('data').setItemRaw<Buffer>(`banner:${config.locale}:${key}`, canvas.toBuffer(mime));
    return key;
}, {
    name: 'banner',
    getKey: (path, db, config) => `${config.locale}:${path}`,
    maxAge: 24 * 60 * 60,
});

const drawDefault = async (context: CanvasRenderingContext2D, fontName: string, translator: Translator) => {
    const leftRatio = 5;
    const logo = await loadSvgImage('public/logo/logo.svg');

    context.drawImage(logo, width / leftRatio - imageSize / 2, height / 2 - imageSize / 2, imageSize, imageSize);
    const title = translator.translate('title');
    context.font = `${title.length < 10 ? 120 : title.length < 14 ? 80 : 72}pt '${fontName}'`;
    context.fillText(
        title,
        width / leftRatio + imageSize / 1.5,
        height / 2 + (title.length < 10 ? 48 : title.length < 14 ? 36 : 24),
    );
    return 'default.png';
};

const MODULE_ICONS: Record<string, string> = {
    mutualAid: 'hand-holding-heart',
    supporter: 'gem',
};

const drawModule = async (context: CanvasRenderingContext2D, fontName: string, translator: Translator, module: string) => {
    if (!Object.hasOwn(MODULE_ICONS, module)) {
        return await drawDefault(context, fontName, translator);
    }

    const leftRatio = 5;
    const logo = await loadSvgImage('public/logo/logo.svg');

    const offset = imageSize / 3;

    context.drawImage(
        logo,
        width / leftRatio - imageSize / 2,
        height / 2 - imageSize / 2 - offset,
        imageSize,
        imageSize,
    );
    const title = translator.translate('title');
    context.font = `${title.length < 10 ? 120 : title.length < 14 ? 80 : 72}pt '${fontName}'`;
    context.fillText(
        title,
        width / leftRatio + imageSize / 1.5,
        height / 2 + (title.length < 10 ? 48 : title.length < 14 ? 36 : 24) - offset,
    );

    const moduleIcon = await loadSvgImage(`node_modules/@fortawesome/fontawesome-pro/svgs/light/${MODULE_ICONS[module]}.svg`);
    console.log(moduleIcon);
    const iconSize = 50;
    context.drawImage(
        moduleIcon,
        width / leftRatio + iconSize,
        height / 2 - iconSize / 2 + offset,
        iconSize,
        iconSize,
    );

    const subtitle = translator.translate(`${module}.header`);
    context.font = `36pt '${fontName}'`;
    context.fillText(
        subtitle,
        width / leftRatio + iconSize * 3,
        height / 2 + offset + iconSize / 2,
    );

    return `module-${module}.png`;
};

const drawPronounUsage = async (
    context: CanvasRenderingContext2D,
    fontName: string,
    translator: Translator,
    usage: PronounUsage,
) => {
    const logo = await loadSvgImage('public/logo/logo.svg');

    context.drawImage(logo, width / leftRatio - imageSize / 2, height / 2 - imageSize / 2, imageSize, imageSize);
    context.font = `48pt '${fontName}'`;
    context.fillText(
        `${translator.translate('pronouns.intro')}:`,
        width / leftRatio + imageSize / 1.5,
        height / 2 - 36,
    );

    context.font = `bold ${usage.short.options.length <= 2 ? '70' : '36'}pt '${fontName}'`;
    context.fillText(
        usage.short.options.map((o) => o.replace(/ ?\[[^\]]+] ?/g, '').trim()).join('\n'),
        width / leftRatio + imageSize / 1.5,
        height / 2 + (usage.short.options.length <= 2 ? 72 : 24),
    );
    return `pronoun:${usage.short.options.join('&').replaceAll(/[/:]/g, '-')}.png`;
};

const drawProfileBanner = async (
    context: CanvasRenderingContext2D,
    fontName: string,
    translator: Translator,
    user: Pick<User, 'id' | 'username' | 'email' | 'avatarSource'>,
    db: Database,
) => {
    const logoPrimary = await loadSvgImage('public/logo/logo-primary.svg');

    try {
        const avatarImage = await loadImage(await avatar(db, user));
        drawCircle(context, avatarImage, width / leftRatio - imageSize / 2, height / 2 - imageSize / 2, imageSize);
    } catch { void 0; }

    context.font = `48pt '${fontName}'`;
    context.fillText(`@${user.username}`, width / leftRatio + imageSize, height / 2);

    context.font = `24pt '${fontName}'`;
    context.fillStyle = '#C71585';
    const logoSize = 24 * 1.25;
    context.drawImage(logoPrimary, width / leftRatio + imageSize, height / 2 + logoSize - 8, logoSize, logoSize);
    context.fillText(translator.translate('title'), width / leftRatio + imageSize + 36, height / 2 + 48);

    return `user:${user.username}.png`;
};

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const [config, translator, pronounLibrary] =
        await Promise.all([loadConfig(locale), loadTranslator(locale), loadPronounLibrary(locale)]);

    const path = (getRouterParam(event, 'path', { decode: true }) ?? '')
        .replace(/(&amp)+$/, '')
        .replace(/\.png$/, '');
    const db = useDatabase(event);

    const key = await getBannerKey(path, db, config, translator, pronounLibrary);
    const banner = await useStorage('data').getItemRaw<Buffer>(`banner:${config.locale}:${key}`);
    appendHeader(event, 'content-type', mime);
    return banner;
});
