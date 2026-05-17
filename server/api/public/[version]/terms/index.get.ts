import { getLocale, loadConfig } from '#server/data.ts';
import { getTermsEntries } from '#server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const { isGranted } = await useAuthentication(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const db = useDatabase(event);
    const terms = await getTermsEntries(
        db,
        isGranted,
        locale
    );

    if (getQuery(event).format === 'md') {
        const stripInternalLinks = (text: string) => text.replace(/\{([^}]+)\}/g, '$1');
        setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8');
        return terms
            .filter(t => t.approved)
            .map(t => {
                const termNames = t.term.split('|').map((s: string) => s.trim()).join(', ');
                const originals = t.original ? t.original.split('|').map((s: string) => stripInternalLinks(s.trim())) : [];
                const header = `## ${termNames}` + (originals.length ? ` (${originals.join('; ')})` : '');
                const paragraphs = t.definition.split('\n\n').map(stripInternalLinks);
                return [header, ...paragraphs].join('\n\n');
            })
            .join('\n\n');
    }

    return terms;
});
