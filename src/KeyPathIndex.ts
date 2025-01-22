/**
 * A type representing a primitive value.
 */
export type Primitive = number | string | boolean | bigint | symbol | null | undefined;

/**
 * Check if a value is a primitive.
 */
export function isPrimitive(value: unknown): value is Primitive {
    return (
        typeof value === 'number' ||
        typeof value === 'string' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint' ||
        typeof value === 'symbol' ||
        value === null ||
        value === undefined
    );
}

/**
 * A deeply-nested object, where all values are of type `T`, `T[]`, nested
 * objects of type `T`, or arrays of any of these types.
 */
export interface NestedObject<T> {
    [key: string]: NestedValue<T>;
}

/**
 * A value in a nested object, which can be a leaf value of type `T`, an array
 * of type `T`, a nested object of type `T`, or an array of nested objects of
 * type `T`.
 */
export type NestedValue<T> =
    | T
    | NestedObject<T>
    | (T | T[] | NestedObject<T>)[]
    | undefined;

/**
 * A deeply-nested object, where its value type is a primitive.
 */
export type NestedPrimitiveObject<T extends Primitive> = NestedObject<T>;

/**
 * A key path index is a map of keys to values, where the key is a string
 * representing a path to the value in an object, and the value is the value at
 * that path. The values on the object supplied to the index must be primitives,
 * but @see KeyPathIndex.fromObject can be used to transform values to a common
 * type, which can be an object or other non-primitive type.
 *
 * Array members are supported in the path, and can be accessed using numeric
 * indices. E.g. "foo.0.bar" would access the first element of the "foo" array,
 * and then the "bar" key of that object.
 *
 * If the underlying object mutates, the index will be out of sync. This data
 * structure is best used for static objects.
 *
 * The index also allows for comparison with another index, to find the keys
 * that are missing from the other index.
 *
 * Example usage:
 *
 * ```ts
 * const index = new KeyPathIndex<string>({
 *     foo: {
 *         bar: {
 *             baz: 'qux',
 *         },
 *         arr: ['a', 'b', 'c'],
 *     },
 * });
 *
 * index.get('foo.bar.baz'); // 'qux'
 * index.get('foo.bar');     // Map { 'baz' => 'qux' }
 * index.get('foo.arr.1');   // 'b'
 * index.get('foo.arr');     // ['a', 'b', 'c']
 *
 * index.has('foo.bar.baz'); // true
 * index.has('foo.bar.qux'); // false
 * index.has('foo.bar');     // true
 * index.has('foo.arr.1');   // true
 *
 * const index2 = new KeyPathIndex<number>({
 *     foo: {
 *         bar: 42,
 *     },
 * });
 *
 * index.difference(index2);
 * // Set {
 * //   'foo.bar.baz',
 * //   'foo.arr',
 * //   'foo.arr.0',
 * //   'foo.arr.1',
 * //   'foo.arr.2'
 * // }
 * ```
 */
export class KeyPathIndex<
    T,
    TObject extends NestedObject<T> = NestedObject<T>,
> {
    /**
     * Internal map of path -> value.
     * The value can be:
     *  - A nested object
     *  - An array (for an array value)
     *  - A leaf value of type T
     */
    readonly #index = new Map<string, NestedValue<T>>();

    /**
     * We also maintain a sorted array of all keys in #index, so we can do more
     * efficient prefix-based lookups. This is purely an internal detail.
     */
    #sortedKeys: string[] = [];

    /**
     * Build a new KeyPathIndex from the given nested object. Only used by the
     * static factory method.
     *
     * @param root The root object to index.
     */
    private constructor(root: TObject) {
        this.#buildIndex('', root);

        // Once we've finished populating #index, we also build a sorted list
        // of all keys. This lets us do a faster prefix-based iteration.
        this.#sortedKeys = Array.from(this.#index.keys()).sort();
    }

    /**
     * Build a new KeyPathIndex from the given nested object.
     *
     * @param root The root object to index.
     */
    static fromObject<
        T extends Primitive,
        TObject extends NestedObject<T> = NestedObject<T>,
    >(root: TObject): KeyPathIndex<T>;
    /**
     * Build a new KeyPathIndex from the given nested object, transforming
     * values on the object before indexing.
     *
     * @param root The root object to index.
     * @param transformFn A function to transform values on the object before
     * indexing. This can be used to normalize values to a common type.
     */
    static fromObject<
        TInitial extends Primitive,
        TTransformed = TInitial,
        TInitialObject extends NestedObject<TInitial> = NestedObject<TInitial>,
    >(
        root: TInitialObject,
        transformFn: (value: TInitial) => TTransformed,
    ): KeyPathIndex<TTransformed>;
    /**
     * Build a new KeyPathIndex from the given nested object.
     *
     * @param root The root object to index.
     * @param transformFn An optional function to transform values on the object
     * before indexing. This can be used to normalize values to a common type.
     */
    static fromObject<
        TInitial extends Primitive,
        TTransformed = TInitial,
        TInitialObject extends NestedObject<TInitial> = NestedObject<TInitial>,
    >(
        root: TInitialObject,
        transformFn?: (value: TInitial) => TTransformed,
    ): KeyPathIndex<TTransformed> {
        // Deeply clone the object to avoid modifying the original
        // (and optionally transform primitives).

        // Keep track of references to detect circular references.
        const references = new Set<NestedObject<TInitial>>();

        const clone = (value: NestedValue<TInitial>): NestedValue<TTransformed> => {
            if (Array.isArray(value)) {
                return value.map((member) => clone(member) as TTransformed);
            } else if (!isPrimitive(value)) {
                if (references.has(value)) {
                    throw new Error('Circular reference detected');
                }
                references.add(value);

                const transformed: NestedObject<TTransformed> = {};
                for (const [k, v] of Object.entries(value)) {
                    transformed[k] = clone(v);
                }
                references.delete(value);

                return transformed;
            } else {
                return transformFn
                    ? transformFn(value as TInitial)
                    : (value as Primitive as TTransformed);
            }
        };

        const transformed = clone(root) as NestedObject<TTransformed>;

        return new KeyPathIndex<TTransformed>(transformed);
    }

    /**
     * Recursively walk the object and populate the `#index` map. O(N) time,
     * where N is the number of nested objects in the input.
     * @param prefix The current path (dot-delimited)
     * @param value The current value at this path
     */
    #buildIndex(
        prefix: string,
        value: NestedValue<T>,
    ): void {
        const pathKey = prefix; // For clarity

        // If `prefix` is empty, skip storing an empty-key entry for the top object.
        const shouldStore = prefix !== '';

        if (Array.isArray(value)) {
            // It's an array

            // Store the array at this path if it's not empty
            if (shouldStore) {
                this.#index.set(pathKey, value);
            }

            // Recurse into each array element
            for (let i = 0; i < value.length; i++) {
                const newPrefix = prefix ? `${prefix}.${i}` : `${i}`;
                this.#buildIndex(newPrefix, value[i] as T | T[] | NestedObject<T>);
            }
        } else if (value && typeof value === 'object') {
            // It's a nested object

            // Store the object at this path if it's not empty
            if (shouldStore) {
                this.#index.set(pathKey, value);
            }

            // Recurse into each property
            for (const [k, v] of Object.entries(value)) {
                const newPrefix = prefix ? `${prefix}.${k}` : k;
                this.#buildIndex(newPrefix, v as T | T[] | NestedObject<T>);
            }
        } else {
            // It's a leaf of type T
            if (shouldStore) {
                this.#index.set(pathKey, value);
            }
        }
    }

    /**
     * Returns the value at the specified path, or undefined if not present.
     */
    public get(path: string): NestedValue<T> | undefined {
        return this.#index.get(path);
    }

    /**
     * Returns true if the path exists in the index.
     */
    public has(path: string): boolean {
        return this.#index.has(path);
    }

    /**
     * Returns a Set of keys that exist in this index but not in another index.
     */
    public difference<U, P extends NestedObject<U> = NestedObject<U>>(
        other: KeyPathIndex<U, P>,
    ): Set<string> {
        const result = new Set<string>();
        for (const key of this.#index.keys()) {
            if (!other.#index.has(key)) {
                result.add(key);
            }
        }
        return result;
    }

    /**
     * Performs a binary search in #sortedKeys to find the first index where the
     * key is >= the given prefix.
     */
    #lowerBound(prefix: string): number {
        let low = 0;
        let high = this.#sortedKeys.length - 1;
        while (low <= high) {
            const mid = (low + high) >>> 1;
            // Compare lexicographically
            const cmp = this.#sortedKeys[mid].localeCompare(prefix);
            if (cmp < 0) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return low;
    }

    /**
     * Iterates over keys in the index.
     *
     * @param prefix An optional prefix to filter keys by. If provided, only
     * keys that start with this prefix will be returned.
     * @param childrenOnly If true, only return keys that are direct children
     * of the prefix (or the root if no prefix is provided).
     */
    public *keys(prefix?: string, childrenOnly = false): IterableIterator<string> {
        // If no prefix was provided, just yield everything in sorted order.
        if (!prefix && !childrenOnly) {
            yield * this.#sortedKeys;
            return;
        }

        const dottedPrefix = prefix
            ? prefix?.endsWith('.') ? prefix : `${prefix}.`
            : undefined;
        // Otherwise, we do a binary search to find the lower bound of
        // keys >= prefix, and then yield while they match the prefix.
        let start = dottedPrefix ? this.#lowerBound(dottedPrefix) : 0;
        while (
            start < this.#sortedKeys.length &&
            (!dottedPrefix || this.#sortedKeys[start].startsWith(dottedPrefix))
        ) {
            const candidate = this.#sortedKeys[start];

            // Remainder is what's after "foo." in "foo.bar.baz" -> "bar.baz"
            const remainder = dottedPrefix
                ? candidate.slice(dottedPrefix.length)
                : candidate;

            // If childrenOnly is true, we only want direct children of the
            // prefix. So we check if there's a dot in the remainder. If there
            // is, it's not a direct child.
            if (!childrenOnly || !remainder.includes('.')) {
                yield candidate;
            }

            start++;
        }
    }
}
