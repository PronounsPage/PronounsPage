import fs from 'node:fs';
import nodePath from 'node:path';

import Suml from 'suml';

export const readSumlFile = async<T = unknown>(path: string): Promise<T> => {
    const source = await fs.promises.readFile(path, 'utf-8');
    const resolved = resolveSumlIncludes(source, nodePath.dirname(path));
    return new Suml().parse(resolved) as T;
};

export const resolveSumlIncludes = (source: string, dir: string): string => {
    const lines = source.split('\n');
    const out: string[] = [];
    for (const line of lines) {
        const m = line.match(/^(\s*)(\S+): !!include (.+)$/);
        if (m) {
            const [, indent, key, rel] = m;
            const fullPath = nodePath.join(dir, rel.trim());
            const included = fs.readFileSync(fullPath, 'utf-8');
            const resolved = resolveSumlIncludes(included, nodePath.dirname(fullPath));
            out.push(`${indent}${key}:`);
            out.push(resolved.trimEnd().split('\n').map((l) => l ? `${indent}    ${l}` : l).join('\n'));
        } else {
            out.push(line);
        }
    }
    return out.join('\n');
};
