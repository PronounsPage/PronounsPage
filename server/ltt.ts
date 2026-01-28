import './setup.ts';
import { readFile, writeFile } from 'fs/promises';
import { resolve, parse, format } from 'path';

async function linkedTextTranslator(text: string, escapeHtml = false): Promise<string> {
    return 'foo';
}

async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.error('Usage: node ltt.ts <path-to-file> [--escape-html]');
        process.exit(1);
    }
    
    const inputPath = resolve(args[0]);
    const parsedPath = parse(inputPath);
    const outputPath = format({
        dir: parsedPath.dir,
        name: parsedPath.name + '.mf2',
        ext: parsedPath.ext
    });
    const escapeHtml = args.includes('--escape-html');
    
    try {
        const content = await readFile(inputPath, 'utf-8');
        const result = await linkedTextTranslator(content, escapeHtml);
        await writeFile(outputPath, result, 'utf-8');
        console.log(`Translated ${inputPath} -> ${outputPath}`);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();
