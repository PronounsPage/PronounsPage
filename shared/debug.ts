import * as Sentry from "@sentry/nuxt";

const captureCleanStack = (): string | undefined => {
    const obj: { stack?: string } = {};
    if ("captureStackTrace" in Error) {
        Error.captureStackTrace(obj, captureCleanStack);
    }
    return obj.stack;
}

export const logBreadcrumb = (category: string, message: string) => {
    const stack = captureCleanStack();
    // console.log('[Breadcrumb]', category, message, stack);
    Sentry.addBreadcrumb({
        category: category,
        message: message,
        level: 'info',
        data: { stack },
    });
}
