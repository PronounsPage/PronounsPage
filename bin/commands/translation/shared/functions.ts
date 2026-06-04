import fs from 'node:fs/promises';

import { DictEntry, DictNode, parse } from './sumlAst.ts';
import type { Node } from './sumlAst.ts';

import { rootDir } from '#server/paths.ts';

export const loadDocument = async (name: string) => {
    return parse(await fs.readFile(`${rootDir}/${name}`, 'utf-8'));
};

export const saveDocument = async (name: string, document: Node) => {
    await fs.writeFile(`${rootDir}/${name}`, `${document.toString()}\n`);
};

export const merge = (source: DictNode, base: DictNode, target: DictNode) => {
    const baseKeys = base.items.map((entry) => entry.key);
    for (const sourceEntry of source.items) {
        const baseEntry = base.items.find((baseEntry) => baseEntry.key === sourceEntry.key);
        const targetEntry = target.items.find((targetEntry) => targetEntry.key === sourceEntry.key);
        if (targetEntry === undefined) {
            let insertIndex = 0;
            if (baseEntry === undefined) {
                insertIndex = target.items.length;
            } else {
                const baseIndex = baseKeys.indexOf(baseEntry.key);
                const previousKeys = baseKeys.slice(0, baseIndex).toReversed();
                for (const previousKey of previousKeys) {
                    const targetIndex = target.items.findIndex((targetEntry) => targetEntry.key === previousKey);
                    if (targetIndex !== -1) {
                        insertIndex = targetIndex + 1;
                        break;
                    }
                }
            }
            target.items.splice(insertIndex, 0, sourceEntry);
        } else if (targetEntry.value instanceof DictNode) {
            if (!(sourceEntry.value instanceof DictNode)) {
                throw new Error('source entry must be an DictNode when merging');
            }
            const childBase = baseEntry?.value instanceof DictNode ? baseEntry.value : new DictNode([], []);
            merge(sourceEntry.value, childBase, targetEntry.value);
        } else {
            targetEntry.value = sourceEntry.value;
        }
    }
};

export const traverse = (node: Node, path: string[]): Node | undefined => {
    if (!(node instanceof DictNode)) {
        throw new Error('node must be DictNode');
    }

    const childNode = node.items.find((item) => item.key === path[0])?.value;
    if (path.length === 1) {
        return childNode;
    }
    if (!childNode) {
        return undefined;
    }
    return traverse(childNode, path.slice(1));
};

export const traverseOrCreateDict = (node: Node, path: string[]): DictNode => {
    if (!(node instanceof DictNode)) {
        throw new Error('node must be DictNode');
    }
    if (path.length === 0) {
        return node;
    }

    let childNode = node.items.find((item) => item.key === path[0])?.value;
    if (!childNode) {
        childNode = new DictNode([], []);
        node.items.push(new DictEntry(path[0], childNode, []));
    }
    return traverseOrCreateDict(childNode, path.slice(1));
};

export const remove = (node: Node, path: string[]) => {
    if (!(node instanceof DictNode)) {
        throw new Error('node must be DictNode');
    }

    if (path.length === 1) {
        node.items = node.items.filter((item) => item.key !== path[0]);
        return;
    }
    const childNode = node.items.find((item) => item.key === path[0])?.value;
    if (!childNode) {
        return;
    }
    remove(childNode, path.slice(1));
    node.items = node.items.filter((item) => !(item.value instanceof DictNode) || item.value.items.length > 0);
};
