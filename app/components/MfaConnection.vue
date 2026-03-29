<script setup lang="ts">
import type { GeneratedSecret } from 'speakeasy';

const { $translator: translator } = useNuxtApp();

const secret = ref<GeneratedSecret | null>(null);
const code = ref('');
const recoveryCodes = ref<string[] | null>(null);
const requesting = ref(false);

const dialogue = useDialogue();
const getLink = async () => {
    requesting.value = true;
    secret.value = await $fetch('/api/mfa/get-url');
    requesting.value = false;
};

const init = async () => {
    if (secret.value === null) {
        return;
    }
    requesting.value = true;
    try {
        recoveryCodes.value = await $fetch('/api/mfa/init', {
            method: 'POST',
            body: {
                secret: secret.value.base32,
                token: code.value,
            },
        });
    } catch {
        await dialogue.alert(translator.translate('user.code.invalid'), 'danger');
    } finally {
        requesting.value = false;
        code.value = '';
    }
};

const disable = async () => {
    await dialogue.confirm(translator.translate('user.mfa.disableConfirm'), 'danger');
    await dialogue.postWithAlertOnError('/api/mfa/disable');
    window.location.reload();
};
</script>

<template>
    <div class="d-md-flex justify-content-between align-items-center">
        <h4 class="my-md-0">
            <Icon v="mobile" />
            <T>user.mfa.header</T>
        </h4>
        <Spinner v-if="requesting" size="2rem" />
        <template v-else>
            <div v-if="$user()!.mfa">
                <span class="badge bg-success fs-6">
                    <Icon v="shield-check" />
                    <T>user.mfa.enabled</T>
                </span>
                <button type="button" class="btn btn-light border" @click="disable">
                    <Icon v="unlink" />
                    <T>user.mfa.disable</T>
                </button>
            </div>
            <div v-else-if="!secret">
                <button type="button" class="btn btn-light border" @click="getLink">
                    <Icon v="link" />
                    <T>user.mfa.enable</T>
                </button>
            </div>
            <div v-else-if="recoveryCodes === null" class="text-center">
                <div class="alert alert-info">
                    <Icon v="info-circle" />
                    <T>user.mfa.init</T>
                </div>
                <p>
                    <QrCode
                        v-if="secret.otpauth_url !== undefined"
                        :url="secret.otpauth_url"
                        style="max-width: 200px; margin: 0 auto;"
                    />
                    <br>
                    <small>{{ secret.base32 }}</small>
                </p>
                <form class="input-group mb-3" @submit.prevent="init">
                    <input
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
                    <button type="submit" class="btn btn-outline-primary">
                        <Icon v="key" />
                        <T>user.code.action</T>
                    </button>
                </form>
            </div>
            <div v-else>
                <p>
                    <Icon v="info-circle" />
                    <T>user.mfa.recovery.save</T>
                </p>
                <ul class="mb-4">
                    <li v-for="recoveryCode in recoveryCodes" :key="recoveryCode">
                        {{ recoveryCode }}
                    </li>
                </ul>
                <p>
                    <button type="button" class="btn btn-primary" @click="$user()!.mfa = true">
                        <Icon v="shield-check" />
                        <T>user.mfa.recovery.saved</T>
                    </button>
                </p>
            </div>
        </template>
    </div>
</template>
