import type { TransformResult, Plugin } from 'rollup';

import { readSumlFile } from '../../shared/suml.ts';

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
                const parsed = await readSumlFile(id);

                return {
                    code: `export default ${JSON.stringify(parsed, replacer)}`.replace(/"<<<{{{([^}]*)}}}>>>"/g, '$1'),
                    map: { mappings: '' },
                };
            }
            return null;
        },
    };
};
