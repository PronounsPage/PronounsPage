import type { Translator } from '#shared/translations/translator.ts';

const replaceQuoteEntity = (string: string): string => string.replace(/&quot;/g, '"');

export interface MarkdownInfo {
    title: string | null;
    img: string | null;
    intro: string | null;
    content: string | null;
}

export default async function parseMarkdown(markdown: string, _translator: Translator): Promise<MarkdownInfo> {
    const content = `<div>${
        markdown
            .replace(/align="([^"]+)"/g, 'style="text-align:$1"')
            .replace(/<a (href="http[^>]+)>/g, (_match, attributes) => {
                return `<a ${attributes.includes('target=') ? '' : 'target="_blank" '}${attributes.includes('rel=') ? '' : 'rel="noopener" '}${attributes}>`;
            })
            .replace(/<p><img (.*?)><\/p>/g, (_, attrs) => {
                let classNames = 'border';
                const m = attrs.match(/alt="\{(.*)\}/);
                if (m) {
                    classNames = m[1];
                    attrs = attrs.replace(/alt="{(.*)}/, 'alt="');
                }
                return `<div class="mb-3 text-center"><img ${attrs} class="${classNames}" loading="lazy"></div>`;
            })
            .replace(/<h1 id="🏳️🌈-/g, '<h1 id="') // license header
            .replace(/ id=""/g, '')
            .replace(/<p>{wide_table}<\/p>/g, '<div class="table-wide table-responsive my-5 headers-nowrap">')
            .replace(/<p>{\/wide_table}<\/p>/g, '</div>')
            .replace(/(?<![\w!])!!([^<>]*?)!!(?![\w!])/g, (_: string, spoilerString: string): string => {
                return `<span class="spoiler">${spoilerString}</span>`;
            })
    }</div>`;

    const titleMatch = content.match('<h1[^>]*>(.+?)</h1>');
    const title = titleMatch ? replaceQuoteEntity(titleMatch[1]) : null;
    const imgMatch = content.match('<img src="([^"]+)"[^>]*>');
    const img = imgMatch ? imgMatch[1] : null;
    let intro: string[] = [];

    for (const introMatch of content.matchAll(/<p[^>]*>(.+?)<\/p>/gms)) {
        const p = introMatch[1].replace(/(<([^>]+)>)/ig, '').replace(/\s+/g, ' ');
        intro = [...intro, ...p.split(' ')];
    }

    return {
        title,
        img,
        intro: intro.length ? intro.slice(0, 24).join(' ') : null,
        content,
    };
}
