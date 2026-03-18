import fs from 'node:fs';

import * as Sentry from '@sentry/node';
import z from 'zod';

import Command from '#bin/lib/command.ts';
import Option from '#bin/lib/option.ts';
import { __dirname } from '#bin/src/utils/base.ts';
import { isPublisher, publish } from '#bin/src/utils/calendarBot.ts';
import buildLocaleList from '#shared/buildLocaleList.ts';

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
