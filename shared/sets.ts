/* eslint-disable @typescript-eslint/no-extraneous-class */

/**
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set MDN Docs - Set}
 */
export default class SetUtils {
    static isSuperset<T>(set: Set<T>, subset: Set<T>): boolean {
        for (const elem of subset) {
            if (!set.has(elem)) {
                return false;
            }
        }
        return true;
    }

    static union<T>(setA: Set<T>, setB: Set<T>): Set<T> {
        const _union = new Set(setA);
        for (const elem of setB) {
            _union.add(elem);
        }
        return _union;
    }

    static intersection<T>(setA: Set<T>, setB: Set<T>): Set<T> {
        const _intersection: Set<T> = new Set();
        for (const elem of setB) {
            if (setA.has(elem)) {
                _intersection.add(elem);
            }
        }
        return _intersection;
    }

    static symmetricDifference<T>(setA: Set<T>, setB: Set<T>): Set<T> {
        const _difference = new Set(setA);
        for (const elem of setB) {
            if (_difference.has(elem)) {
                _difference.delete(elem);
            } else {
                _difference.add(elem);
            }
        }
        return _difference;
    }

    static difference<T>(setA: Set<T>, setB: Set<T>): Set<T> {
        const _difference = new Set(setA);
        for (const elem of setB) {
            _difference.delete(elem);
        }
        return _difference;
    }
}
