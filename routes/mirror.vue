<template>
    <Page>
        <h2>
            {{ clearLinkedText(config.pronouns.mirror.name) }}
        </h2>

        <p>
            <LinkedText :text="config.pronouns.mirror.description" />
        </p>

        <ul>
            <li v-for="example in config.pronouns.mirror.example">
                <LinkedText :text="example" />
            </li>
        </ul>

        <AdPlaceholder :phkey="['content-0', 'content-mobile-0']" />
    </Page>
</template>

<script>
import { head, clearLinkedText } from '../src/helpers.ts';
import useConfig from '../composables/useConfig.ts';

export default {
    setup() {
        return {
            config: useConfig(),
        };
    },
    data() {
        return {
            clearLinkedText,
        };
    },
    head() {
        return head({
            title: this.config.pronouns.mirror.name,
            description: this.config.pronouns.mirror.description,
        }, this.$translator);
    },
};
</script>
