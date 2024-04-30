import type { Config } from '../locale/config.ts';
import type { Translations } from '../locale/translations.ts';

declare namespace Data {
    declare module '*/config.suml' {
        declare const config: Config;
        export default config;
    }

    declare module '*/translations.suml' {
        declare const translations: Translations;
        export default translations;
    }

    declare module '*.tsv' {
        declare const data: Record<string, any>[];
        export default data;
    }
}
