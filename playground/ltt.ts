export function linkedTextToMF2(text: string): string {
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

    for (const [pattern, replacement] of replacements) {
        text = text.replaceAll(pattern, replacement);
    }

    return text;
}

export function linkedTextToMarkdown(text: string): string {
    const linkReplacement = (_, target, display) => `[${display}](${target.replaceAll(' ', '%20')})`;

    const replacements: [RegExp | string, string | ((...string) => string)][] = [
        // links
        [new RegExp('\\{(/[^\\n{}]+)=([^}\\n]+)}', 'g'), linkReplacement],
        [new RegExp('\\{(http[^\\n{}]+)=([^}\\n]+)}', 'g'), linkReplacement],
        [new RegExp('\\{(mailto:[^\\n{}]+)=([^}\\n]+)}', 'g'), linkReplacement],
        [new RegExp('\\{(#[^\\n{}|]+)=([^}\\n|]+)}', 'g'), linkReplacement],
        [new RegExp('\\{([^\\n{}.|]+)}', 'g'), (_, target) => linkReplacement(_, '#' + target, target)],

        // html tags
        [/<strong>/g, '**'],
        [/<\/strong>/g, '**'],
        [/<em>/g, '_'],
        [/<\/em>/g, '_'],
    ];

    for (const [pattern, replacement] of replacements) {
        text = text.replaceAll(pattern, replacement);
    }

    return text;
}
