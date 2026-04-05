import markdownit from 'markdown-it';
import mark from 'markdown-it-mark';
import sub from 'markdown-it-sub';
import sup from 'markdown-it-sup';

export const safeInlineMarkdown = (text: string, allowLinks: boolean = false): string => markdownit('zero')
    .enable(
        [
            'emphasis',
            'strikethrough',
            'backticks',
            'escape',
            'entity',
            allowLinks ? 'link' : null,
        ].filter((rule) => rule !== null),
    )
    .use(sub)
    .use(sup)
    .use(mark)
    .renderInline(text);
