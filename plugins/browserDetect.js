export default ({ app }, inject) => {
    inject('isSafari', () => {
        if (!process.client) { return false; }

        return /^((?!chrome|android).)*safari/i.test(window.navigator.userAgent);
    });
};
