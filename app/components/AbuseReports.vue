<script setup lang="ts">
import type { AbuseReport } from '#shared/classes.js';
import { getUrlForLocale } from '~/src/domain.ts';
import type { LocaleCode } from '~~/locale/locales.ts';

const props = defineProps<{
    abuseReports: AbuseReport[];
    allowResolving?: boolean;
    allowQueue?: boolean;
}>();

const config = useConfig();

const formatComment = (comment: string) => {
    return comment
        .split(', ')
        .map((x) => x.replace(/^(.*) \((.*)\)$/, '<dfn title="$2">$1</dfn>'))
        .join(', ');
};

const dialogue = useDialogue();
const handleReport = async (id: AbuseReport['id']) => {
    // await this.dialogue.confirm('Are you sure you want to mark this report as handled?', 'success');
    await dialogue.postWithAlertOnError(`/api/admin/reports/handle/${id}`);
    const report = props.abuseReports.find((report) => report.id === id);
    if (report) {
        report.isHandled = 1;
    }
};

const canBeInQueue = (report: AbuseReport) => {
    return report.profiles && report.profiles.split(',').includes(config.locale);
};

const router = useRouter();
const startQueue = (report: AbuseReport) => {
    localStorage.setItem(
        'moderationQueue',
        [...new Set(props.abuseReports.filter((report) => canBeInQueue(report)).map((report) => report.susUsername))].join(','),
    );
    localStorage.setItem('moderationQueueCaret', report.susUsername);
    router.push(`/@${report.susUsername}`);
};
</script>

<template>
    <Table :data="abuseReports">
        <template #header>
            <div class="bold text-nowrap">
                Suspicious account
            </div>
            <div class="bold text-nowrap">
                Reported by
            </div>
            <div class="bold text-nowrap">
                Comment
            </div>
            <div class="bold text-nowrap">
                Action
            </div>
            <div v-if="abuseReports.length && abuseReports[0].snapshot" class="bold text-nowrap">
                Snapshot
            </div>
        </template>

        <template #row="s">
            <template v-if="s && s.el.susUsername">
                <div>
                    <a :href="`${getUrlForLocale('_')}/@${s.el.susUsername}`" target="_blank" rel="noopener">
                        @{{ s.el.susUsername }}
                    </a>
                    <ul v-if="s.el.profiles" class="small list-inline">
                        <li v-for="locale in s.el.profiles.split(',') as LocaleCode[]" :key="locale" class="list-inline-item mt-2">
                            <LocaleLink :locale="locale" :link="`/@${s.el.susUsername}`">
                                {{ $locales[locale]?.fullName || locale }}
                            </LocaleLink>
                        </li>
                    </ul>
                </div>
                <div>
                    <span v-if="s.el.isAutomatic" class="badge bg-info">
                        Keyword found
                    </span>
                    <a v-else :href="`${getUrlForLocale('_')}/@${s.el.reporterUsername}`" target="_blank" rel="noopener">
                        @{{ s.el.reporterUsername }}
                    </a>
                    <small>({{ $datetime($ulidTime(s.el.id)) }})</small>
                </div>
                <!-- eslint-disable-next-line vue/no-v-html -->
                <div class="small" v-html="s.el.isAutomatic ? formatComment(s.el.comment) : s.el.comment"></div>
                <div>
                    <span v-if="s.el.isHandled" class="badge bg-success">
                        Case closed
                    </span>
                    <template v-else>
                        <a
                            v-if="allowQueue && canBeInQueue(s.el)"
                            href="#"
                            class="badge bg-light text-primary border border-primary m-1"
                            @click.prevent="startQueue(s.el)"
                        >
                            <Icon v="play" />
                            Start a moderation queue here
                        </a>
                        <a
                            v-if="allowResolving"
                            href="#"
                            class="badge bg-light text-success border border-success m-1"
                            @click.prevent="handleReport(s.el.id)"
                        >
                            <Icon v="thumbs-up" />
                            I checked the profile, it's OK.
                        </a>
                    </template>
                </div>
                <div v-if="s.el.snapshot">
                    <a
                        href="#"
                        class="badge bg-info"
                        @click.prevent="dialogue.alertRaw(s.el.snapshot)"
                    >
                        <Icon v="camera-polaroid" />
                        Snapshot
                    </a>
                </div>
            </template>
        </template>
    </Table>
</template>

<style scoped lang="scss">
    :deep(.row-header), :deep(.row-content) {
        grid-template-columns: 10em 10em 1fr 13.5em 5.5em;
        word-wrap: break-word;
    }
</style>
