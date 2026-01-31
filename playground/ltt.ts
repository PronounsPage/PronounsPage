const replacements: [RegExp | string, string][] = [
    // links
    [new RegExp('\\{(/[^\\n{}]+)=([^}\\n]+)}', 'g'), '{#link to=|$1|}$2{/link}'],
    [new RegExp('\\{(http[^\\n{}]+)=([^}\\n]+)}', 'g'), '{#link to=|$1|}$2{/link}'],
    [new RegExp('\\{(mailto:[^\\n{}]+)=([^}\\n]+)}', 'g'), '{#link to=|$1|}$2{/link}'],
    [new RegExp('\\{(#[^\\n{}|]+)=([^}\\n|]+)}', 'g'), '{#link to=|$1|}$2{/link}'],

    // icons
    // TODO review manually {#icon name=share/}

    // clean up "\[w:]" etc., no escaping needed anymore
    ['\\[', '['],

    // html tags
    [/<strong>/g, '{#bold}'],
    [/<\/strong>/g, '{/bold}'],
    [/<em>/g, '{#italics}'],
    [/<\/em>/g, '{/italics}'],
    [/<code>/g, '{#code}'],
    [/<\/code>/g, '{/code}'],
    [/<u>/g, '{#underline}'],
    [/<\/u>/g, '{/underline}'],
    [/<kbd>/g, '{#kbd}'],
    [/<\/kbd>/g, '{/kbd}'],
];

export function linkedTextTranslator(text: string): string {
    for (const [pattern, replacement] of replacements) {
        text = text.replaceAll(pattern, replacement);
    }

    return text;
}
