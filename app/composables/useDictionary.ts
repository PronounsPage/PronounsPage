import type { AsyncData } from '#app/composables/asyncData';
import type { Entry } from '#shared/classes';

export default <T extends Entry>(
    entryType: string,
    entriesAsyncData: AsyncData<Record<T['id'], T> | undefined, unknown>,
    loadOnMount: boolean,
    form: Ref<InstanceType<any> | null>, // eslint-disable-line @typescript-eslint/no-explicit-any
) => {
    const entries = ref<Record<string, T>>({});

    const loadEntries = async (): Promise<void> => {
        if (entriesAsyncData.data.value === undefined) {
            await entriesAsyncData.execute();
        }
    };

    const reloadEntries = async (): Promise<void> => {
        await entriesAsyncData.execute();
        form.value?.focus(false);
    };

    onMounted(async () => {
        if (loadOnMount) {
            await loadEntries();
        }
    });

    watch(
        () => entriesAsyncData.status,
        () => {
            entries.value = entriesAsyncData.status.value === 'success'
                ? entriesAsyncData.data.value!
                : {};
        },
        { immediate: true, deep: true },
    );

    const dialogue = useDialogue();
    const { $translator: translator } = useNuxtApp();

    const edit = (entry: T): void => {
        form.value?.edit(entry);
    };

    const approve = async (entry: T): Promise<void> => {
        await dialogue.postWithAlertOnError(`/api/${entryType}/approve/${entry.id}`);
        if (entry.base) {
            entries.value = Object.fromEntries(
                Object.entries(entries.value).filter(([key]) => key !== entry.base),
            );
        }
        entry.approved = true;
        entry.base = null;
    };

    const hide = async (entry: T): Promise<void> => {
        await dialogue.postWithAlertOnError(`/api/${entryType}/hide/${entry.id}`);
        entry.approved = false;
    };

    const remove = async (entry: T): Promise<void> => {
        await dialogue.confirm(translator.translate('crud.removeConfirm'), 'danger');

        await dialogue.postWithAlertOnError(`/api/${entryType}/remove/${entry.id}`);
        entries.value = Object.fromEntries(
            Object.entries(entries.value).filter(([key]) => key !== entry.id),
        );
    };

    return {
        entries,
        loadEntries,
        reloadEntries,
        edit,
        approve,
        hide,
        remove,
    };
};
