<script setup lang="ts">
import { refDebounced, useLocalStorage } from '@vueuse/core';
import { DateTime } from 'luxon';

import { PermissionAreas } from '#shared/helpers.ts';
import { loadParseEnrichMarkdown } from '#shared/mdc';
import type { MarkdownPost } from '#shared/types/blog.ts';

const templateRaw = `# title

:imprint{published='${DateTime.local().toISODate()}' :authors='["@example"]'}

![](/img/en/blog/new-logo.png)

Lorem ipsum dolor sit amet…`;

const templateTranslation = `# title

:imprint{published='${DateTime.local().toISODate()}' :authors='["@example"]' :translators='["@translator"]'}

![](/img/en/blog/new-logo.png)

:translations{:v='{"en": "/blog/original-post"}'}

Lorem ipsum dolor sit amet…`;

const content = useLocalStorage(
    'admin/blog/editor',
    templateRaw,
    { initOnMounted: true },
);

const debouncedContent = refDebounced<string>(content, 500, { maxWait: 5_000 });

const ast = ref<MarkdownPost | null>(null);

watch(
    debouncedContent,
    async () => {
        ast.value = await loadParseEnrichMarkdown(debouncedContent.value, true);
    },
    { immediate: true },
);

const dialogue = useDialogue();
const loadTemplate = async (example: string) => {
    await dialogue.confirm('Are you sure you want to load a template? It will remove any changes you might have made.', 'danger');
    content.value = example;
};
</script>

<template>
    <Page wide>
        <NotFound v-if="!$isGranted(PermissionAreas.Panel)" />
        <template v-else>
            <p>
                <nuxt-link to="/admin">
                    <Icon v="user-cog" />
                    <T>admin.header</T>
                </nuxt-link>
            </p>
            <h2>
                <Icon v="pen-nib" />
                Blog editor
            </h2>

            <section class="row">
                <div class="col-6 col-lg-6">
                    <p>
                        Our blog uses <a href="https://remark-mdc.nuxt.space" target="_blank" rel="noopener">Remark Markdown Components</a>.
                        Check out a <a href="https://www.markdownguide.org/cheat-sheet/" target="_blank" rel="noopener"><strong>markdown cheat sheet</strong></a> for a basic syntax reference.
                        Every post must start with a title and an imprint component.
                    </p>

                    <p>
                        Your changes will be saved locally on your device, but please save them regularly to a file on your device.
                        When you are finished, send the markdown file (along with possible images)
                        to the #blog channel to get feedback from the collective (or to the relevant language channel, if it's a translation),
                        ping <code>@Technical Team</code> to have it deployed.
                    </p>

                    <p>
                        If you want to translate an existing post, find its source in
                        <a href="https://gitlab.com/PronounsPage/PronounsPage/-/tree/main/locale/en/blog" target="_blank" rel="noopener">locale/en/blog</a>
                        (or the folder for the relevant language).
                        Remember to add credits for both the original authors and yourself as translator.
                        The “translation template” button below will show you the syntax needed.
                    </p>

                    <p>
                        Happy blogging! 🖊️
                    </p>

                    <ul class="list-inline">
                        <li class="list-inline-item">
                            <button type="button" class="btn btn-outline-primary" @click="loadTemplate(templateRaw)">
                                Load basic template
                            </button>
                        </li>
                        <li class="list-inline-item">
                            <button type="button" class="btn btn-outline-primary" @click="loadTemplate(templateTranslation)">
                                Load translation template
                            </button>
                        </li>
                    </ul>
                </div>
                <div class="col-6 col-lg-6">
                    <p>(Some of) the extra components you can use:</p>
                    <ul>
                        <li class="my-2">
                            <code>:prose-icon{v='icon-name'}</code>
                        </li>
                        <li class="my-2">
                            <code>:imprint{published='yyyy-mm-dd' :authors='["@example"]' :translators='["@example"]' :links:'[{"display": "https://exmaple.com"}]' }</code>
                        </li>
                        <li class="my-2">
                            <code>:translations{:v='{"en": "/blog/link-to-post"}'}</code>
                        </li>
                        <li class="my-2">
                            <pre><code>::large-button{link='/target'}
:prose-icon{v='cloud-download'} Download
::</code></pre>
                        </li>
                        <li class="my-2">
                            <pre><code>::prose-alert
:prose-icon{v='exclamation-triangle'} **Content warnings:**
This text contains…
::</code></pre>
                        </li>
                        <li class="my-2">
                            <pre><code>::prose-details
Click to expand

#content
Lorem ipsum…
::</code></pre>
                        </li>
                        <li class="my-2">
                            <code>:spoiler{text='…'}</code>
                        </li>
                        <li class="my-2">
                            <code>:table-of-contents{:toc='toc'}</code>
                        </li>
                        <li class="my-2">
                            <code>:video-embed{source='https://youtube.com/embed/…' title='…'}</code>
                        </li>
                        <li class="my-2">
                            <pre><code>::wide-escape
Content wider than regular page width.
::</code></pre>
                        </li>
                    </ul>
                </div>
            </section>

            <section class="row">
                <div class="col-6 col-lg-6">
                    <textarea v-model="content" class="form-control" rows="36"></textarea>
                </div>
                <div class="col-6 col-lg-6">
                    <div v-if="ast" class="blog-post">
                        <MDCRenderer :body="ast.body" :data="{ ...ast.data, toc: ast.toc }" />
                        <hr>
                        <BlogEntry class="col-12 col-sm-6 col-md-4" :post="ast.data" details />
                    </div>
                    <div v-else class="alert alert-danger">
                        <p>There was an error parsing the blog post. Please check the syntax.</p>
                    </div>
                </div>
            </section>
        </template>
    </Page>
</template>
