import type { MDCParserResult, MDCData } from '@nuxtjs/mdc';

export type MarkdownPostData = MDCData & {
    slug: string;
    publishedDate: string;
    authors: string[];
    heroImg?: {
        src: string;
        alt: string;
        className: string[];
    };
};

export interface MarkdownPost extends MDCParserResult {
    data: MarkdownPostData;
    raw: string;
}
