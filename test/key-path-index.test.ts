import { expect, test, describe } from 'vitest';

import { KeyPathIndex, isPrimitive } from '~/src/KeyPathIndex.ts';
import type { Primitive, NestedObject } from '~/src/KeyPathIndex.ts';

// isPrimitive Tests
describe('isPrimitive', () => {
    test('returns true for all valid primitives', () => {
        expect(isPrimitive(42)).toBe(true);
        expect(isPrimitive('Hello')).toBe(true);
        expect(isPrimitive(true)).toBe(true);
        expect(isPrimitive(false)).toBe(true);
        expect(isPrimitive(BigInt(1234))).toBe(true);
        expect(isPrimitive(Symbol('test'))).toBe(true);
        expect(isPrimitive(null)).toBe(true);
        expect(isPrimitive(undefined)).toBe(true);
    });

    test('returns false for non-primitives', () => {
        expect(isPrimitive({})).toBe(false);
        expect(isPrimitive([])).toBe(false);
        expect(isPrimitive(() => {})).toBe(false);
        expect(isPrimitive(new Map())).toBe(false);
    });
});

// KeyPathIndex Tests
describe('KeyPathIndex', () => {
    // Basic, simple example object
    const nestedObject = {
        foo: {
            bar: {
                baz: 'qux',
            },
            arr: ['a', 'b', 'c'],
        },
    };

    test('constructor indexes nested objects and arrays', () => {
        const index = KeyPathIndex.fromObject(nestedObject);

        // Check direct leaf
        expect(index.get('foo.bar.baz')).toBe('qux');
        expect(index.has('foo.bar.baz')).toBe(true);

        // Check nested object
        const barObject = index.get('foo.bar');
        expect(barObject).toEqual({ baz: 'qux' });
        expect(index.has('foo.bar')).toBe(true);

        // Check array
        expect(index.get('foo.arr')).toEqual(['a', 'b', 'c']);
        expect(index.has('foo.arr')).toBe(true);

        // Check array item
        expect(index.get('foo.arr.1')).toBe('b');
        expect(index.has('foo.arr.1')).toBe(true);

        // Non-existing keys
        expect(index.get('foo.bar.nope')).toBeUndefined();
        expect(index.has('foo.bar.nope')).toBe(false);
    });

    test('difference() returns keys not present in other index', () => {
        const index1 = KeyPathIndex.fromObject(nestedObject);
        const index2 = KeyPathIndex.fromObject({
            foo: {
                bar: 42, // single leaf in place of bar object
            },
        });

        // index1 has keys that index2 doesn't:
        //     foo.bar.baz, foo.arr, foo.arr.0, foo.arr.1, foo.arr.2
        const diff1 = index1.difference(index2);
        expect(diff1).toEqual(
            new Set([
                'foo.bar.baz',
                'foo.arr',
                'foo.arr.0',
                'foo.arr.1',
                'foo.arr.2',
            ]),
        );

        // index2 has a single 'foo.bar' leaf.
        // index1 has 'foo.bar' as an object.
        //
        // However, they still both have the same key path 'foo.bar', so from
        // the perspective of index2, the difference should be empty.

        const diff2 = index2.difference(index1);

        // index2 doesn't have 'foo.bar.baz' or 'foo.arr.*', but we only
        // check for keys that exist in index2 but not in index1.
        //
        // index2's only keys are: 'foo.bar' -> 42
        // That key does exist in index1. So diff2 should be empty.

        expect(diff2.size).toBe(0);
    });

    // Static fromObject Tests
    test('fromObject() builds index identical to using constructor', () => {
        const constructed = KeyPathIndex.fromObject(nestedObject);
        const fromObj = KeyPathIndex.fromObject(nestedObject);

        // Spot check some keys
        expect(constructed.get('foo.bar')).toEqual(fromObj.get('foo.bar'));
        expect(constructed.get('foo.arr.1')).toEqual(fromObj.get('foo.arr.1'));
        expect(constructed.has('foo.bar.baz')).toBe(
            fromObj.has('foo.bar.baz'),
        );
    });

    test('fromObject() with transformFn transforms leaf values', () => {
        // Transform function: number -> string (as a silly example)
        const source = {
            a: 1,
            b: {
                c: 2,
                d: [3, 4],
            },
        };

        // Transform all numbers to strings
        const transformFn = (value: number) => String(value);

        const index = KeyPathIndex.fromObject(source, transformFn);

        expect(index.get('a')).toBe('1');
        expect(index.get('b.c')).toBe('2');
        expect(index.get('b.d')).toEqual(['3', '4']);
    });

    test('fromObject() handles nested arrays of primitives and objects', () => {
        const source = {
            complex: [
                { id: 1, name: 'Obj1' },
                { id: 2, name: 'Obj2' },
                'just a string',
                [1, 2, 3],
            ],
        };

        const index = KeyPathIndex.fromObject<number | string>(source);

        // Entire array
        expect(index.get('complex')).toEqual([
            { id: 1, name: 'Obj1' },
            { id: 2, name: 'Obj2' },
            'just a string',
            [1, 2, 3],
        ]);

        // Nested object inside array
        expect(index.get('complex.0')).toEqual({ id: 1, name: 'Obj1' });
        expect(index.get('complex.1.name')).toBe('Obj2');

        // Primitive in array
        expect(index.get('complex.2')).toBe('just a string');

        // Nested array
        expect(index.get('complex.3')).toEqual([1, 2, 3]);
        expect(index.get('complex.3.1')).toBe(2);
    });

    test('fromObject() throws an error on circular references', () => {
        // Create a circular reference
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const circularObj: any = { a: 1 };
        circularObj.self = circularObj;

        expect(() => {
            KeyPathIndex.fromObject(circularObj);
        }).toThrow('Circular reference detected');
    });

    // Edge cases
    test('get() on an empty object returns undefined for any path', () => {
        const emptyObj: NestedObject<Primitive> = {};
        const index = KeyPathIndex.fromObject(emptyObj);

        expect(index.get('any.path')).toBeUndefined();
        expect(index.has('any.path')).toBe(false);
    });

    test('difference() with an empty index', () => {
        const emptyIndex = KeyPathIndex.fromObject({});
        const nonEmptyIndex = KeyPathIndex.fromObject(nestedObject);

        // All keys of nonEmptyIndex should be absent in emptyIndex
        const diff1 = nonEmptyIndex.difference(emptyIndex);
        expect(diff1.size).toBeGreaterThan(0);

        // The difference from emptyIndex -> nonEmptyIndex is empty,
        // since emptyIndex has no keys.
        const diff2 = emptyIndex.difference(nonEmptyIndex);
        expect(diff2.size).toBe(0);
    });

    test('difference() of identical indexes is empty', () => {
        const obj = {
            x: 'test',
            y: [1, 2],
        };

        const indexA = KeyPathIndex.fromObject(obj);
        const indexB = KeyPathIndex.fromObject(obj);

        expect(indexA.difference(indexB).size).toBe(0);
        expect(indexB.difference(indexA).size).toBe(0);
    });

    test('has() and get() with numeric top-level keys', () => {
        // Although the type signature suggests a string index,
        // let's ensure numeric string keys also work at top level.
        const source = {
            42: 'Answer',
            0: {
                nested: true,
            },
        } as NestedObject<Primitive>;

        const index = KeyPathIndex.fromObject(source);

        expect(index.has('42')).toBe(true);
        expect(index.get('42')).toBe('Answer');

        expect(index.has('0')).toBe(true);
        expect(index.get('0')).toEqual({ nested: true });

        expect(index.has('0.nested')).toBe(true);
        expect(index.get('0.nested')).toBe(true);
    });

    test('keys() iterates over all keys in the index', () => {
        const source = {
            a: 1,
            b: {
                c: 2,
                d: [3, 4],
            },
        };

        const index = KeyPathIndex.fromObject(source);

        const keys = Array.from(index.keys());
        expect(keys).toEqual(['a', 'b', 'b.c', 'b.d', 'b.d.0', 'b.d.1']);
    });

    test('keys(prefix) iterates over keys with the given prefix', () => {
        const source = {
            a: 1,
            b: {
                c: 2,
                d: [3, 4],
            },
        };

        const index = KeyPathIndex.fromObject(source);

        const keys = Array.from(index.keys('b'));
        expect(keys).toEqual(['b.c', 'b.d', 'b.d.0', 'b.d.1']);
    });

    test('keys(prefix, childrenOnly) only returns direct children of prefix', () => {
        const source = {
            a: 1,
            b: {
                c: 2,
                d: [3, 4],
            },
        };

        const index = KeyPathIndex.fromObject(source);

        const keys = Array.from(index.keys('b', true));
        expect(keys).toEqual(['b.c', 'b.d']);
    });

    test('keys(undefined, childrenOnly) only returns top-level keys', () => {
        const source = {
            a: 1,
            b: {
                c: 2,
                d: [3, 4],
            },
        };

        const index = KeyPathIndex.fromObject(source);

        const keys = Array.from(index.keys(undefined, true));
        expect(keys).toEqual(['a', 'b']);
    });
});
