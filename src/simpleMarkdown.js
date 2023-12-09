import markdownit from "markdown-it";
import sub from "markdown-it-sub";
import sup from "markdown-it-sup";
import mark from "markdown-it-mark";

export const safeInlineMarkdown = (text) => markdownit('zero')
    .enable([
        'emphasis', 'strikethrough', 'backticks',
        'escape', 'entity',
    ])
    .use(sub)
    .use(sup)
    .use(mark)
    .renderInline(text);
