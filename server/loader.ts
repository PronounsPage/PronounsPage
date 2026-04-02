import fs from 'node:fs/promises';
import nodePath from 'node:path';

import Papa from 'papaparse';
import Suml from 'suml';

import { rootDir } from './paths.ts';

const resolveIncludes = async (source: string, dir: string): Promise<string> => {
    const lines = source.split('\n');
    const out: string[] = [];
    for (const line of lines) {
        const m = line.match(/^(\s*)(\S+): !!include (.+)$/);
        if (m) {
            const [, indent, key, rel] = m;
            const fullPath = nodePath.join(dir, rel.trim());
            const included = await fs.readFile(fullPath, 'utf-8');
            const resolved = await resolveIncludes(included, nodePath.dirname(fullPath));
            out.push(`${indent}${key}:`);
            out.push(resolved.split('\n').map(l => l ? `${indent}    ${l}` : l).join('\n'));
        } else {
            out.push(line);
        }
    }
    return out.join('\n');
};

export const loadSuml = async <T = unknown>(path: string): Promise<T> => {
    const fullPath = `${rootDir}/${path}`;
    const source = await fs.readFile(fullPath, 'utf-8');
    const resolved = await resolveIncludes(source, nodePath.dirname(fullPath));
    return new Suml().parse(resolved) as T;
};

export const tsvParseConfig = {
    dynamicTyping: true,
    header: true,
    skipEmptyLines: true,
    delimiter: '\t',
};
export const loadTsv = async <T = unknown>(path: string): Promise<T[]> => {
    return Papa.parse(await fs.readFile(`${rootDir}/${path}`, 'utf-8'), tsvParseConfig).data as T[];
};
