// Taken from old codebase
const MIN_USERNAME_LENGTH = 4;
const MAX_USERNAME_LENGTH = 16;
const VALID_USERNAME_REGEX = /^[\p{L}\p{N}._-]+$/gu;

export function isValidUsername(str: string): boolean {
    if (str.length < MIN_USERNAME_LENGTH || str.length > MAX_USERNAME_LENGTH) {
        return false;
    }
    return VALID_USERNAME_REGEX.test(str);
}
