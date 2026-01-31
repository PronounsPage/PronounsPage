import markdownit from 'markdown-it';
import mark from 'markdown-it-mark';
import sub from 'markdown-it-sub';
import sup from 'markdown-it-sup';

const md = markdownit('zero')
    .enable([
        'emphasis',
        'strikethrough',
        'backticks',
        'escape',
        'entity',
    ])
    .use(sub)
    .use(sup)
    .use(mark);

// it's not immutable and there's no clone(), so we need to have a bit of repetition
const mdWithLinks = markdownit('zero')
    .enable([
        'emphasis',
        'strikethrough',
        'backticks',
        'escape',
        'entity',
        'link',
    ])
    .use(sub)
    .use(sup)
    .use(mark);

export const safeInlineMarkdown = (text: string, allowLinks: boolean = false): string =>
    (allowLinks ? mdWithLinks : md).renderInline(text);
