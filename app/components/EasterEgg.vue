<script setup lang="ts">
import useConfig from '../composables/useConfig.ts';
import useDialogue from '../composables/useDialogue.ts';

import { useSpellingStore } from '~~/app/store/spelling.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

interface Egg {
    spelling: string;
    message: string;
}

const EGGS_BY_LOCALE: Partial<Record<LocaleCode, Egg>> = {
    pl: {
        spelling: 'futurysci', // or 'caron'
        message: 'Gratulacje! Udało Ći śę odblokować easter egga!<br/>Szczeguły w stopce strony, u samego dołu!',
    },
    en: {
        spelling: 'shavian',
        message: 'Congrats! You\'ve discovered an easter egg!<br/>Check out details in the footer, all the way down!',
    },
};

const config = useConfig();
const { spellingCode } = storeToRefs(useSpellingStore());
const dialogue = useDialogue();

const lastCharacters = ref<string[]>([]);
const egg = EGGS_BY_LOCALE[config.locale];

const keypressed = async (event: KeyboardEvent) => {
    lastCharacters.value = [...lastCharacters.value.slice(-9), event.key];
    if (lastCharacters.value.join(',') === konami.join(',') && egg) {
        await dialogue.alert(egg.message);
        spellingCode.value = egg.spelling;
    }
};
onMounted(() => {
    if (egg === undefined) {
        return;
    }

    window.addEventListener('keydown', keypressed);
});
onUnmounted(() => {
    window.removeEventListener('keydown', keypressed);
});
</script>

<template>
    <div v-if="egg && spellingCode === egg.spelling" class="my-5">
        <Separator icon="smile-wink" />
        <div class="row my-5">
            <div class="col-12 col-md-6 offset-md-3">
                <div v-if="config.locale === 'pl'" class="alert alert-warning">
                    <p>
                        <Spelling text="Gratulacje! Udało Ci się odblokować" /> <a href="https://www.webopedia.com/definitions/easter-egg/" target="_blank" rel="noopener">easter egga</a>!
                    </p>
                    <p>
                        <Spelling text="Tak wyglądałaby nasza strona, jeśli trzymałobyśmy się postulatów" />
                        <a href="https://futurysci.avris.it" target="_blank" rel="noopener">Manifestu Brunona Jaśeńskiego w sprawie ortografji fonetycznej.</a>
                    </p>
                    <p>
                        <a href="https://futurysci.avris.it" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><Spelling text="Więcej informacji" /></a>
                        <button type="button" class="btn btn-outline-danger btn-sm" @click="spellingCode = null">
                            <Spelling text="Wyłącz" />
                        </button>
                    </p>
                </div>
                <div v-else-if="config.locale === 'en'" class="alert alert-warning">
                    <p>
                        <Spelling text="Congrats! You've discovered" /> <a href="https://www.webopedia.com/definitions/easter-egg/" target="_blank" rel="noopener">an easter egg</a>!
                    </p>
                    <p>
                        <Spelling text="This is what our page would look like, if we adapted" />
                        <a href="https://www.shavian.info/" target="_blank" rel="noopener">Shavian – an alternative alphabet for English</a>.
                    </p>
                    <p>
                        <a href="https://www.shavian.info/" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><Spelling text="More info" /></a>
                        <button type="button" class="btn btn-outline-danger btn-sm" @click="spellingCode = null">
                            <Spelling text="Disable" />
                        </button>
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>
