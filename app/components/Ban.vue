<script setup lang="ts">
import type { BanProposal, ModMessage } from '#shared/admin.ts';
import type { AbuseReport } from '#shared/classes.ts';
import forbidden from '#shared/forbidden.ts';
import { PermissionAreas, sleep } from '#shared/helpers.ts';
import type { Profile, UserWithProfiles } from '#shared/profile.ts';
import { getUrlForLocale } from '~/src/domain.ts';

const props = defineProps<{
    user: UserWithProfiles;
    profile?: Partial<Profile>;
}>();

const { $translator: translator } = useNuxtApp();

const dialogue = useDialogue();

const showReportForm = ref(false);
const reportComment = ref('');
const reported = ref(false);

const showBanForm = ref(!!props.user.bannedReason);
const isBanned = ref(!!props.user.bannedReason);

const banSnapshot = ref<string | undefined>(undefined);

const showMessages = ref(false);
const messages = ref<ModMessage[]>([]);
const message = ref('');

const showSensitive = ref(!!props.profile?.sensitive?.length);
const sensitive = ref(props.profile?.sensitive);

const saving = ref(false);

const abuseReports = ref<AbuseReport[]>([]);
const banProposals = ref<BanProposal[]>([]);

const modMessageTemplates = {
    'Generic content warning': `Hi!

The following content is in breach of our Terms of Service (https://en.pronouns.page/terms):

<insert context & more info here>

To keep our platform safe and inclusive, please remove this content.

Thanks!`,
    'Suicide encouragement warning': `Hi!

<describe the suicide encouragement content here>
Suicide encouragement is prohibited by our Terms of Service (https://en.pronouns.page/terms).

To keep our platform safe and inclusive, please remove this content.

Thanks!
`,
    'Underage account removal notice': `Hi!

We cannot process personal data of minors under 13 years old, as described in our Terms of Service: https://en.pronouns.page/terms

Unfortunately, I need to remove your account.
`,
    'FB data removal confirmation': `Hi!

We've received (via Facebook's system) your request to remove your data from our database.

We've removed your Pronouns.page account as requested.
`,
};

const moderationQueue = ref<string[]>([]);
const moderationQueueCaret = ref<string | null>(null);
const moderationQueueIndex = ref(0);

// Local copies to avoid mutating props
const localBannedReason = ref(props.user.bannedReason || '');
const localBannedTerms = ref(props.user.bannedTerms ? [...props.user.bannedTerms] : []);

const { $isGranted: isGranted, $isSafari: isSafari } = useNuxtApp();
const canApplyBan = computed(() => {
    return !isBanned.value &&
        (isGranted(PermissionAreas.Users) || isGranted(PermissionAreas.Community)) &&
        (banProposals.value.length >= 2 || isGranted(PermissionAreas.Superuser));
});

onMounted(async () => {
    if (!isGranted(PermissionAreas.Users) && !isGranted(PermissionAreas.Community)) {
        return;
    }
    if (isSafari()) {
        await sleep(500); // spread out less important requests, it seems to cause issues on safari
    }
    abuseReports.value = await $fetch(`/api/admin/reports/${props.user.id}`);
    if (isSafari()) {
        await sleep(500);
    }
    banProposals.value = await $fetch(`/api/admin/ban/proposals/${encodeURIComponent(props.user.username)}`);
    if (isSafari()) {
        await sleep(500);
    }
    banSnapshot.value = await $fetch(`/api/admin/ban/snapshot/${props.user.id}`);
    if (banProposals.value.length > 0) {
        showBanForm.value = true;
    }
    if (isSafari()) {
        await sleep(500);
    }
    messages.value = await $fetch(`/api/admin/message/${encodeURIComponent(props.user.username)}/list`);
    if (messages.value.length > 0) {
        showMessages.value = true;
    }

    const moderationQueueValue = localStorage.getItem('moderationQueue');
    moderationQueueCaret.value = localStorage.getItem('moderationQueueCaret');

    if (moderationQueueValue && moderationQueueCaret.value) {
        moderationQueue.value = moderationQueueValue.split(',');
        moderationQueueIndex.value = moderationQueue.value.indexOf(moderationQueueCaret.value);
        if (moderationQueueIndex.value < 0) {
            moderationQueue.value = [];
            moderationQueueCaret.value = null;
            moderationQueueIndex.value = 0;
            localStorage.removeItem('moderationQueue');
            localStorage.removeItem('moderationQueueCaret');
            return;
        }
    }
});

const ban = async () => {
    await dialogue.confirm(translator.translate('ban.confirm', { username: props.user.username }), 'danger');
    saving.value = true;
    try {
        await dialogue.postWithAlertOnError(`/api/admin/ban/proposals/create/${encodeURIComponent(props.user.username)}`, {
            reason: localBannedReason.value,
            terms: localBannedTerms.value,
        });
        window.location.reload();
    } finally {
        saving.value = false;
    }
};

const applyBan = async (proposalId: BanProposal['id'] | 0) => {
    await dialogue.confirm(translator.translate(proposalId ? 'ban.confirm' : 'ban.confirmUnban', { username: props.user.username }), 'danger');
    saving.value = true;
    try {
        await dialogue.postWithAlertOnError(`/api/admin/ban/apply/${encodeURIComponent(props.user.username)}/${proposalId}`);
        window.location.reload();
    } finally {
        saving.value = false;
    }
};
const report = async () => {
    if (!reportComment.value) {
        return;
    }
    await dialogue.confirm(translator.translate('report.confirm', { username: props.user.username }), 'danger');
    saving.value = true;
    try {
        await dialogue.postWithAlertOnError(`/api/profile/report/${encodeURIComponent(props.user.username)}`, {
            comment: reportComment.value,
        });
        reported.value = true;
    } finally {
        saving.value = false;
    }
};
const block = async () => {
    await dialogue.confirm(translator.translate('profile.blocks.confirm', { username: props.user.username }), 'danger');
    await dialogue.postWithAlertOnError(`/api/user/block/create/${props.user.id}`);
    window.location.reload();
};
const copyProposal = (proposal: BanProposal) => {
    localBannedReason.value = proposal.bannedReason;
    localBannedTerms.value = proposal.bannedTerms.split(',');
};
const sendMessage = async () => {
    if (!message.value) {
        return;
    }
    await dialogue.confirm(`<strong>Please proof-read and confirm sending:</strong><br/><br/><div class="text-start">${nl2br(message.value)}</div>`, 'danger');
    saving.value = true;
    try {
        messages.value = await dialogue.postWithAlertOnError(`/api/admin/message/${encodeURIComponent(props.user.username)}/send`, {
            message: message.value,
        });
        message.value = '';
    } finally {
        saving.value = false;
    }
};
const saveSensitive = async () => {
    await dialogue.confirm('Are you sure?', 'danger');
    saving.value = true;
    try {
        await dialogue.postWithAlertOnError(`/api/admin/overwrite-sensitive/${encodeURIComponent(props.user.username)}`, {
            sensitive: sensitive.value,
        });
        window.location.reload();
    } finally {
        saving.value = false;
    }
};
const nl2br = (text: string) => {
    return text.replace(new RegExp('\\n', 'g'), '<br/>');
};

const router = useRouter();
const queuePrevious = () => {
    if (moderationQueueIndex.value === 0) {
        return;
    }
    moderationQueueCaret.value = moderationQueue.value[moderationQueueIndex.value - 1];
    localStorage.setItem('moderationQueueCaret', moderationQueueCaret.value);
    router.push(`/@${moderationQueueCaret.value}`);
};
const queueNext = () => {
    if (moderationQueueIndex.value === moderationQueue.value.length - 1) {
        return;
    }
    moderationQueueCaret.value = moderationQueue.value[moderationQueueIndex.value + 1];
    localStorage.setItem('moderationQueueCaret', moderationQueueCaret.value);
    router.push(`/@${moderationQueueCaret.value}`);
};
</script>

<template>
    <div v-if="$user()?.username !== user.username">
        <section>
            <a v-if="!showReportForm" href="#" class="small" @click.prevent="showReportForm = true">
                <Icon v="spider" />
                <T>report.action</T>
            </a>
            <div v-else-if="!reported">
                <textarea
                    v-model="reportComment"
                    class="form-control"
                    rows="3"
                    :placeholder="$t('report.comment')"
                    :disabled="saving"
                    required
                ></textarea>
                <div class="alert alert-info small mt-3">
                    <p><T>report.terms</T><T>quotation.colon</T></p>
                    <blockquote>
                        <T>terms.content.content.violations</T>
                        <template v-for="(violation, i) in forbidden" :key="violation">
                            <T>terms.content.content.violationsExamples.{{ violation }}</T><template v-if="i !== forbidden.length - 1">
                                ,
                            </template>
                        </template>.
                    </blockquote>
                    <p class="mb-0">
                        <T>report.hoarding</T>
                    </p>
                </div>
                <button
                    type="button"
                    class="btn btn-danger d-block-force w-100 mt-2"
                    :disabled="saving || !reportComment"
                    @click="report"
                >
                    <Icon v="spider" />
                    <T>report.action</T>
                </button>
            </div>
            <div v-else class="alert alert-success">
                <T>report.sent</T>
            </div>
        </section>
        <section>
            <a href="#" class="small" @click.prevent="block">
                <Icon v="ban" />
                <T>profile.blocks.action</T>
            </a>
        </section>
        <section v-if="$isGranted(PermissionAreas.Users) || $isGranted(PermissionAreas.Community)">
            <div v-if="banSnapshot" class="my-3">
                <a
                    href="#"
                    class="badge bg-info"
                    @click.prevent="dialogue.alertRaw(banSnapshot)"
                >
                    <Icon v="camera-polaroid" />
                    Show snapshot at the time of banning
                </a>
            </div>
            <a v-if="!showBanForm" href="#" class="small" @click.prevent="showBanForm = true">
                <Icon v="ban" />
                <T>ban.action</T>
            </a>
            <div v-else>
                <div class="alert alert-warning">
                    <h5>Ban proposals</h5>
                    <p>
                        After at least 2 moderators had proposed bans,
                        you'll be able to pick one of the proposals in order to actually issue the ban.
                        If the proposed reasons/term points significantly differ
                        or if you think the person shouldn't be banned despite another moderator thinking otherwise,
                        please start a thread in #moderation on Discord to discuss it.
                    </p>
                    <div class="table-responsive">
                        <table class="table table-striped" :style="!user.bannedReason && user.bannedBy ? `opacity: 0.5` : ``">
                            <thead>
                                <tr>
                                    <th>Proposed at</th>
                                    <th>Proposed by</th>
                                    <th>Reason</th>
                                    <th>Terms</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="proposal in banProposals" :key="proposal.id">
                                    <td>{{ $datetime($ulidTime(proposal.id)) }}</td>
                                    <td>
                                        <a :href="`${getUrlForLocale('_')}/@${proposal.bannedByUsername}`" target="_blank" rel="noopener">
                                            @{{ proposal.bannedByUsername }}
                                        </a>
                                    </td>
                                    <td>{{ proposal.bannedReason }}</td>
                                    <td>
                                        <ul>
                                            <li v-for="term in proposal.bannedTerms.split(',')" :key="term">
                                                {{ term }}
                                            </li>
                                        </ul>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            class="btn btn-outline-primary btn-sm"
                                            @click="copyProposal(proposal)"
                                        >
                                            Copy
                                        </button>
                                        <button
                                            v-if="canApplyBan"
                                            type="button"
                                            class="btn btn-outline-danger btn-sm"
                                            @click="applyBan(proposal.id)"
                                        >
                                            Apply ban
                                        </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p v-if="!user.bannedReason && user.bannedBy">
                        <Icon v="check-circle" /> Ban (proposals) were cancelled / account was unbanned.
                    </p>
                    <p v-else>
                        <button
                            v-if="isBanned || banProposals.length > 0"
                            type="button"
                            class="btn btn-success btn-sm"
                            @click="applyBan(0)"
                        >
                            Unban / cancel proposals
                        </button>
                    </p>
                </div>
                <textarea v-model="localBannedReason" class="form-control" rows="3" :placeholder="`${$t('ban.reason')} ${$t('ban.visible')}`" :disabled="saving"></textarea>
                <div class="form-group">
                    <p class="my-1">
                        <label><strong><T>ban.terms</T><T>quotation.colon</T></strong></label>
                    </p>
                    <div style="columns: 3" class="small">
                        <div v-for="violation in [...forbidden, 'miscellaneous']" :key="violation" class="form-check ps-0">
                            <label>
                                <input v-model="localBannedTerms" type="checkbox" :value="violation" :disabled="violation === 'ableism' && new Date < new Date(2023, 3, 6)">
                                <T>terms.content.content.violationsExamples.{{ violation }}</T>
                            </label>
                        </div>
                    </div>
                </div>
                <button
                    type="button"
                    class="btn btn-danger d-block-force w-100 mt-2"
                    :disabled="localBannedReason === '' || saving"
                    @click="ban"
                >
                    <Icon v="ban" />
                    <T>ban.action</T>
                </button>
            </div>
            <AbuseReports v-if="abuseReports.length" :abuse-reports="abuseReports" allow-resolving />
        </section>
        <section v-if="$isGranted(PermissionAreas.Users) || $isGranted(PermissionAreas.Community)">
            <a v-if="!showMessages" href="#" class="small" @click.prevent="showMessages = true">
                <Icon v="comment-exclamation" />
                Mod messages
            </a>
            <div v-else>
                <h5>
                    <Icon v="comment-exclamation" />
                    Mod messages
                </h5>
                <p>
                    You can use this feature to warn a user without banning them, etc.
                </p>
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Sent on</th>
                            <th>Sent by</th>
                            <th>Message</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="msg in messages" :key="msg.id">
                            <td>{{ $datetime($ulidTime(msg.id)) }}</td>
                            <td>
                                <a :href="`${getUrlForLocale('_')}/@${msg.adminUsername}`" target="_blank" rel="noopener">
                                    @{{ msg.adminUsername }}
                                </a>
                            </td>
                            <!-- eslint-disable-next-line vue/no-v-html -->
                            <td v-html="nl2br(msg.message)"></td>
                        </tr>
                    </tbody>
                </table>
                <textarea v-model="message" class="form-control" rows="5" :disabled="saving" required></textarea>
                <button
                    type="button"
                    class="btn btn-danger d-block-force w-100 mt-2"
                    :disabled="saving"
                    @click="sendMessage"
                >
                    <Icon v="comment-exclamation" />
                    Send
                </button>
                <ul class="list-inline small mt-2">
                    <li class="list-inline-item">
                        Templates:
                    </li>
                    <li v-for="(templateContent, templateName) in modMessageTemplates" :key="templateName" class="list-inline-item">
                        <a href="#" @click.prevent="message = templateContent">{{ templateName }}</a>
                    </li>
                </ul>
            </div>
        </section>
        <section v-if="($isGranted(PermissionAreas.Users) || $isGranted(PermissionAreas.Community)) && profile">
            <a v-if="!showSensitive" href="#" class="small" @click.prevent="showSensitive = true">
                <Icon v="engine-warning" />
                Content warning
            </a>
            <div v-else>
                <h5>
                    <Icon v="engine-warning" />
                    Content warning
                </h5>
                <ListInput v-model="sensitive" :maxlength="64" :maxitems="16" />
                <button
                    type="button"
                    class="btn btn-danger d-block-force w-100 mt-2"
                    :disabled="saving"
                    @click="saveSensitive"
                >
                    <Icon v="engine-warning" />
                    Overwrite CWs and notify user
                </button>
            </div>
        </section>
        <ModerationRules v-if="$isGranted(PermissionAreas.Users) || $isGranted(PermissionAreas.Community)" type="rulesUsers" class="mt-4" />
        <div v-if="moderationQueueCaret === user.username" class="btn-group w-100">
            <button
                type="button"
                class="btn btn-outline-primary"
                :disabled="moderationQueueIndex === 0"
                @click="queuePrevious"
            >
                <Icon v="arrow-circle-left" />
                Previous profile in the queue
            </button>
            <button
                type="button"
                class="btn btn-primary"
                :disabled="moderationQueueIndex === moderationQueue.length - 1"
                @click="queueNext"
            >
                <Icon v="arrow-circle-right" />
                Next profile in the queue
            </button>
        </div>
    </div>
</template>
