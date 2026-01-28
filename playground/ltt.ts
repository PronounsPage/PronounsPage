import '../server/setup.ts';
import { readFile, writeFile } from 'fs/promises';
import { resolve, parse, format } from 'path';

const replacements: [RegExp | string, string][] = [
    // links
    [new RegExp('\\{(/[^\\n{}]+)=([^}\\n]+)}', 'g'), '{#link to=|$1|}$2{/link}'],
    [new RegExp('\\{(http[^\\n{}]+)=([^}\\n]+)}', 'g'), '{#link to=|$1|}$2{/link}'],
    [new RegExp('\\{(mailto:[^\\n{}]+)=([^}\\n]+)}', 'g'), '{#link to=|$1|}$2{/link}'],

    // icons
    // TODO review manually {#icon name=share/}

    // clean up "\[w:]" etc., no escaping needed anymore
    ['\\[', '['],

    // html tags
    [/<strong>/g, '{#bold}'],
    [/<\/strong>/g, '{/bold}'],
    [/<em>/g, '{#italics}'],
    [/<\/em>/g, '{/italics}'],
    [/<code>/g, '{#code}'],
    [/<\/code>/g, '{/code}'],
    [/<u>/g, '{#underline}'],
    [/<\/u>/g, '{/underline}'],
    [/<kbd>/g, '{#kbd}'],
    [/<\/kbd>/g, '{/kbd}'],
];

function linkedTextTranslator(text: string, escapeHtml = false): string {
    for (const [pattern, replacement] of replacements) {
        text = text.replaceAll(pattern, replacement);
    }

    return text;
}

async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.error('Usage: node ltt.ts <path-to-file> [--escape-html] [--in-place] [--clip="start|end"]');
        process.exit(1);
    }
    
    const inputPath = resolve(args[0]);
    const escapeHtml = args.includes('--escape-html');
    const inPlace = args.includes('--in-place');
    
    let clipDelimiters = args.find(arg => arg.startsWith('--clip='))
        ?.split('=')[1]
        .replace(/\\n/g, '\n');

    const parsedPath = parse(inputPath);
    const outputPath = inPlace ? inputPath : format({
        dir: parsedPath.dir,
        name: parsedPath.name + '.mf2',
        ext: parsedPath.ext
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

            result = before + linkedTextTranslator(clipped, escapeHtml) + after;
        } else {
            result = linkedTextTranslator(content, escapeHtml);
        }
        
        await writeFile(outputPath, result, 'utf-8');
        console.log(`Translated ${inputPath} -> ${outputPath}`);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();
