export function nowMillis() {
    return Date.now();
}

/**
 * Gets the current UNIX timestamp in seconds.
 */
export function nowSeconds() {
    return Math.floor(Date.now() / 1000)
}

export default { nowMillis, nowSeconds };