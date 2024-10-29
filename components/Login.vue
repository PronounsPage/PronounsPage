<template>
    <section>
        <Alert type="danger" :message="error" />

        <div class="card shadow">
            <div class="card-body">
                <div v-if="token === null">
                    <p v-if="$te('user.login.help')">
                        <Icon v="info-circle" />
                        <T>user.login.help</T>
                    </p>
                    <div class="row flex-row-reverse">
                        <div class="col-12 col-md-4">
                            <div class="btn-group-vertical w-100 mb-3">
                                <SocialLogin
                                    v-for="(providerOptions, provider) in socialProviders"
                                    :key="provider"
                                    :provider="provider"
                                    :options="providerOptions"
                                />
                            </div>
                        </div>
                        <div class="col-12 col-md-8">
                            <form :inert="saving" class="mb-4 mb-md-0" @submit.prevent="login">
                                <input
                                    v-model="usernameOrEmail"
                                    type="text"
                                    class="form-control mb-3"
                                    :placeholder="$t('user.login.placeholder')"
                                    autofocus
                                    required
                                >
                                <p class="small text-muted mb-1">
                                    <Icon v="info-circle" />
                                    <T>captcha.reason</T>
                                </p>
                                <Captcha v-model="captchaToken" />
                                <button class="btn btn-primary mt-3 d-none d-md-block" :disabled="!canInit">
                                    <Icon v="sign-in" />
                                    <T>user.login.action</T>
                                </button>
                                <button class="btn btn-primary mt-3 d-block-force d-md-none w-100" :disabled="!canInit">
                                    <Icon v="sign-in" />
                                    <T>user.login.action</T>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
                <div v-else-if="payload && !payload.code">
                    <div class="alert alert-success">
                        <p class="mb-0">
                            <Icon v="envelope-open-text" />
                            <T :params="{ email: addBrackets(getEmail(payload)) }">user.login.emailSent</T>
                        </p>
                    </div>

                    <form :inert="saving" @submit.prevent="validate">
                        <div class="input-group mb-3">
                            <input
                                ref="code"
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
                            <button class="btn btn-primary">
                                <Icon v="key" />
                                <T>user.code.action</T>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <div class="card-footer small">
                <p>
                    <Icon v="info-circle" />
                    <T>user.login.why</T>
                </p>
                <p>
                    <Icon v="gavel" />
                    <T>terms.consent</T>
                </p>
                <p class="mb-0">
                    <Icon v="lock" />
                    <T>user.login.passwordless</T>
                </p>
            </div>
        </div>
    </section>
</template>

<script>
import jwt from 'jsonwebtoken';

import useDialogue from '../composables/useDialogue.ts';
import { socialProviders } from '../src/socialProviders.ts';

export default {
    data() {
        return {
            dialogue: useDialogue(),

            token: null,
            usernameOrEmail: '',
            code: '',

            error: '',

            socialProviders,

            saving: false,

            captchaToken: null,
        };
    },
    computed: {
        payload() {
            if (!this.token) {
                return null;
            }

            this.$setToken(this.token);

            return jwt.verify(this.token, this.$config.public.publicKey, {
                algorithm: 'RS256',
                audience: this.$config.public.baseUrl,
                issuer: this.$config.public.baseUrl,
            });
        },
        canInit() {
            return this.usernameOrEmail && this.captchaToken;
        },
    },
    methods: {
        async login() {
            if (this.saving) {
                return;
            }
            this.saving = true;
            try {
                await this.post('/api/user/init', {
                    usernameOrEmail: this.usernameOrEmail,
                    captchaToken: this.captchaToken,
                });
            } finally {
                this.saving = false;
            }
        },
        async validate() {
            if (this.saving) {
                return;
            }
            this.saving = true;
            try {
                await this.post('/api/user/validate', {
                    code: this.code,
                }, {
                    headers: {
                        authorization: `Bearer ${this.token}`,
                    },
                });
            } finally {
                this.saving = false;
            }
        },
        async post(url, data, options = {}) {
            this.error = '';

            const response = await this.dialogue.postWithAlertOnError(url, data, options);

            this.usernameOrEmail = '';
            this.code = '';

            if (response.error) {
                this.error = response.error;
                return;
            }

            this.token = response.token;

            this.$nextTick((_) => {
                if (this.$refs.code) {
                    this.$refs.code.focus();
                }
            });
        },
        getEmail(payload) {
            return payload.email || payload.emailObfuscated || '';
        },
        addBrackets(str) {
            return str ? `(${str})` : '';
        },
    },
};
</script>
