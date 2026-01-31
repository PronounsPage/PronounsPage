import '../server/setup.ts';
import { readFile, writeFile } from 'fs/promises';
import { resolve, parse, format } from 'path';

import { linkedTextTranslator } from './ltt.ts';

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.error('Usage: node ltt.ts <path-to-file> [--in-place] [--clip="start|end"]');
        process.exit(1);
    }

    const inputPath = resolve(args[0]);
    const inPlace = args.includes('--in-place');

    const clipDelimiters = args.find((arg) => arg.startsWith('--clip='))
        ?.split('=')[1]
        .replace(/\\n/g, '\n');

    const parsedPath = parse(inputPath);
    const outputPath = inPlace
        ? inputPath
        : format({
                dir: parsedPath.dir,
                name: `${parsedPath.name}.mf2`,
                ext: parsedPath.ext,
            });

    try {
        const content = await readFile(inputPath, 'utf-8');

        let result;
        if (clipDelimiters) {
            const [clipStart, clipEnd] = clipDelimiters.split('|');
            const [before, ...midRest] = content.split(clipStart);
            const [clippedOvertrimmed, ...afterRest] = midRest.join(clipStart).split(clipEnd);
            const clipped = clipStart + clippedOvertrimmed + clipEnd;
            const after = afterRest.join(clipEnd);

            result = before + linkedTextTranslator(clipped) + after;
        } else {
            result = linkedTextTranslator(content);
        }

        await writeFile(outputPath, result, 'utf-8');
        console.log(`Translated ${inputPath} -> ${outputPath}`);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();
