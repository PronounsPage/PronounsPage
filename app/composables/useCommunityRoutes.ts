import { PermissionAreas } from '#shared/helpers.ts';

export default () => {
    const config = useConfig();
    const { $isGranted: isGranted } = useNuxtApp();

    return computed(() => {
        return [
            config.terminology.enabled && (config.terminology.published || isGranted(PermissionAreas.Terms)) ? 'terminology' : undefined,
            config.calendar?.enabled ? 'calendar' : undefined,
            config.calendar?.enabled ? 'calendarDay' : undefined,
            config.mutualAid?.enabled ? 'mutualAid' : undefined,
            config.census.enabled ? 'census' : undefined,
            config.inclusive.enabled ? 'inclusive' : undefined,
            config.names.enabled && (config.names.published || isGranted(PermissionAreas.Names)) ? 'names' : undefined,
            config.people.enabled ? 'people' : undefined,
            config.contact.enabled && config.contact.team?.enabled ? 'team' : undefined,
            config.workshops?.enabled ? 'workshops' : undefined,
        ].filter((route) => route !== undefined);
    });
};
