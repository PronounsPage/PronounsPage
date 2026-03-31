<script setup lang="ts">
import { useMainStore } from '~/store/index.ts';

const { $setToken: setToken } = useNuxtApp();
const { cancelMfa } = useMainStore();
const { preToken } = storeToRefs(useMainStore());

const code = ref('');
const recoveryCode = ref('');
const recovery = ref(false);
const saving = ref(false);
const error = ref('');

const validate = async () => {
    if (saving.value) {
        return;
    }
    error.value = '';
    saving.value = true;
    try {
        const res = await $fetch('/api/mfa/validate', {
            method: 'POST',
            body: {
                code: recovery.value ? recoveryCode.value : code.value,
                recovery: recovery.value,
            },
            headers: {
                authorization: `Bearer ${preToken.value}`,
            },
        });
        if ('error' in res) {
            error.value = res.error;
            return;
        }
        await setToken(res.token);
    } finally {
        saving.value = false;
        code.value = '';
        recoveryCode.value = '';
        recovery.value = false;
        focus();
    }
};

const recoverySwitch = () => {
    recovery.value = !recovery.value;
    code.value = '';
    recoveryCode.value = '';
    focus();
};

const input = useTemplateRef('input');
const focus = () => {
    nextTick(() => input.value?.focus());
};

onMounted(focus);
</script>

<template>
    <section>
        <Alert type="danger" :message="error" />

        <div class="card shadow">
            <div class="card-body">
                <p class="h4">
                    <Icon v="mobile" />
                    <T>user.mfa.header</T>
                </p>
                <form :inert="saving" @submit.prevent="validate">
                    <div class="input-group mb-3">
                        <input
                            v-if="!recovery"
                            ref="input"
                            v-model="code"
                            type="text"
                            class="form-control text-center"
                            placeholder="000000"
                            autofocus
                            required
                            minlength="0"
                            maxlength="6"
                            inputmode="numeric"
                            pattern="[0-9]{6}"
                            autocomplete="one-time-code"
                        >
                        <input
                            v-else
                            v-model="recoveryCode"
                            type="text"
                            class="form-control text-center"
                            :placeholder="$t('user.mfa.recovery.header')"
                            autofocus
                            required
                            minlength="0"
                            maxlength="24"
                            autocomplete="one-time-code"
                        >
                        <button type="submit" class="btn btn-primary">
                            <Icon v="key" />
                            <T>user.code.action</T>
                        </button>
                    </div>
                </form>
            </div>
            <div class="card-footer small d-flex justify-content-around">
                <a href="#" @click.prevent="recoverySwitch">
                    <Icon v="ambulance" />
                    <T>user.mfa.recovery.enter</T>
                </a>
                <a href="#" @click.prevent="cancelMfa">
                    <Icon v="sign-out" />
                    <T>user.mfa.cancel</T>
                </a>
            </div>
        </div>
    </section>
</template>
