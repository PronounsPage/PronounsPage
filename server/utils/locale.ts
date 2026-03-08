import { isEnabled } from '~~/locale/config.ts';
import type { Config, ConfigModule } from '~~/locale/config.ts';

export const checkIsConfigEnabled = <M extends ConfigModule>(config: Config, module: M) => {
    if (!isEnabled(config, module)) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }
};
