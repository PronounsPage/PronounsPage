import fs from 'node:fs/promises';

import Papa from 'papaparse';

import { readSumlFile } from '../shared/suml.ts';

import { rootDir } from './paths.ts';

export const loadSuml = async <T = unknown>(path: string): Promise<T> => {
    return readSumlFile<T>(`${rootDir}/${path}`);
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
