interface SearchDocumentImage {
    src: string;
    alt?: string;
    class?: string;
}

export interface SearchDocument {
    id: number;
    type: 'pronoun' | 'noun' | 'source' | 'link' | 'faq' | 'blog' | 'term' | 'inclusive' | 'calendar';
    url: string;
    title: string;
    titleSmall?: string | undefined;
    image?: SearchDocumentImage | undefined;
    content: string;
    date?: string;
    authors?: string[];
}
