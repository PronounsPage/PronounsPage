import { useRuntimeConfig } from 'nuxt/app';
import { unref } from 'vue';
import { useSeoMeta } from '@unhead/vue';
import type { MaybeRef } from 'vue';
import type { UseSeoMetaInput } from '@unhead/vue';
import { clearLinkedText } from '../src/helpers.ts';
import type { Translator } from '../src/translator';

export interface HeadParams {
    title?: MaybeRef<string | null>;
    description?: MaybeRef<string | null>;
    banner?: MaybeRef<string | null>;
    noindex?: boolean;
    keywords?: string[];
}
export default (
    { title, description, banner, noindex = false, keywords }: HeadParams,
    translator: Translator,
): void => {
    const runtimeConfig = useRuntimeConfig();
    const seo: UseSeoMetaInput = {};

    const seoTitle = () => {
        let titleUnwrapped = unref(title);
        if (!titleUnwrapped) {
            return translator.translate('title');
        }
        titleUnwrapped = titleUnwrapped.replace(/&#39;/g, '\'');
        titleUnwrapped = titleUnwrapped.replace(/<\/?[^>]+(>|$)/g, ''); // html tags
        titleUnwrapped = clearLinkedText(titleUnwrapped, false);
        titleUnwrapped += ` • ${translator.translate('title')}`;
        return titleUnwrapped;
    };
    seo.title = seoTitle;
    seo.ogTitle = seoTitle;
    seo.twitterTitle = seoTitle;

    const seoDescription = () => {
        let descriptionUnwrapped = unref(description);
        if (!descriptionUnwrapped) {
            return undefined;
        }
        descriptionUnwrapped = clearLinkedText(descriptionUnwrapped);
        descriptionUnwrapped = `${descriptionUnwrapped.split(' ').slice(0, 24)
            .join(' ')}…`;
        return descriptionUnwrapped;
    };
    seo.description = seoDescription;
    seo.ogDescription = seoDescription;
    seo.twitterDescription = seoDescription;

    const seoImage = () => {
        let bannerUnwrapped = unref(banner);
        if (!bannerUnwrapped) {
            return undefined;
        }
        bannerUnwrapped = bannerUnwrapped.replace(/^\//, '');
        if (!bannerUnwrapped.startsWith('https://')) {
            bannerUnwrapped = `${runtimeConfig.public.baseUrl}/${bannerUnwrapped}`;
        }
        return bannerUnwrapped;
    };
    seo.ogImage = seoImage;
    seo.twitterImage = seoImage;

    if (noindex) {
        seo.robots = 'noindex';
    }

    if (keywords) {
        const mergedKeywords = (translator.get<string[]>('seo.keywords', false, false, false) || []).concat(keywords);
        seo.keywords = mergedKeywords.join(', ');
    }

    useSeoMeta(seo);
};
