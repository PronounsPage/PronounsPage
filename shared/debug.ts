// import * as Sentry from '@sentry/nuxt';

// const captureCleanStack = (): string | undefined => {
//     const obj: { stack?: string } = {};
//     if ('captureStackTrace' in Error) {
//         Error.captureStackTrace(obj, captureCleanStack);
//     }
//     return obj.stack;
// };

export const logBreadcrumb = (_category: string, _message: string) => {
    // TODO disabled to investigate a memory leak

    // const stack = captureCleanStack();
    // // console.log('[Breadcrumb]', category, message, stack);
    // Sentry.addBreadcrumb({
    //     category,
    //     message,
    //     level: 'info',
    //     data: { stack },
    // });
};
