import fs from 'node:fs';
import nodePath from 'node:path';

import type { TransformResult, Plugin } from 'rollup';
import Suml from 'suml';

// TODO review and remove duplication
const resolveIncludes = async (source: string, dir: string): Promise<string> => {
    const lines = source.split('\n');
    const out: string[] = [];
    for (const line of lines) {
        const m = line.match(/^(\s*)(\S+): !!include (.+)$/);
        if (m) {
            const [, indent, key, rel] = m;
            const fullPath = nodePath.join(dir, rel.trim());
            const included = await fs.promises.readFile(fullPath, 'utf-8');
            const resolved = await resolveIncludes(included, nodePath.dirname(fullPath));
            out.push(`${indent}${key}:`);
            out.push(resolved.split('\n').map(l => l ? `${indent}    ${l}` : l).join('\n'));
        } else {
            out.push(line);
        }
    }
    return out.join('\n');
};

const replacer = (key: string, value: unknown): unknown => {
    if (value === Infinity) {
        return '<<<{{{Infinity}}}>>>';
    }
    if (value === -Infinity) {
        return '<<<{{{-Infinity}}}>>>';
    }
    if (value instanceof Date) {
        return `<<<{{{new Date('${value.toISOString()}')}}}>>>`;
    }
    return value;
};

export default (): Plugin => {
    return {
        name: 'transform-suml',
        async transform(code, id): Promise<TransformResult> {
            if (/\.suml$/.test(id)) {
                const suml = new Suml();
                const source = await fs.promises.readFile(id, 'utf8');
                const resolved = await resolveIncludes(source, nodePath.dirname(id));
                return {
                    code: `export default ${JSON.stringify(suml.parse(resolved), replacer)}`.replace(/"<<<{{{([^}]*)}}}>>>"/g, '$1'),
                    map: { mappings: '' },
                };
            }
            return null;
        },
    };
};
