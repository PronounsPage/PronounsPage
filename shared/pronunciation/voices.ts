import type { Engine, LanguageCode, VoiceId } from '@aws-sdk/client-polly';

export type Voice = AwsPollyVoice | NarakeetVoice;

/**
 * @see https://docs.aws.amazon.com/polly/latest/dg/voicelist.html
 */
export interface AwsPollyVoice {
    /**
     * text-to-speech provider (aws_polly is the default, if not specified)
     */
    provider?: 'aws_polly';
    /**
     * language code
     */
    language: LanguageCode;
    /**
     * voice name
     */
    voice: VoiceId;
    /**
     * voice engine (default: 'standard')
     */
    engine?: Engine;
}

export interface NarakeetVoice {
    /**
     * text-to-speech provider
     */
    provider: 'narakeet';
    /**
     * language code
     */
    language: string;
    /**
     * voice name
     */
    voice: string;
}

const defineVoices = <T extends Record<string, Voice>>(voices: T) => voices as Readonly<Record<keyof T, Voice>>;

export const voices = defineVoices({
    ar: {
        language: 'arb',
        voice: 'Zeina',
        engine: 'standard',
    },
    ae: {
        language: 'ar-AE',
        voice: 'Hala',
        engine: 'neural',
    },
    de: {
        language: 'de-DE',
        voice: 'Vicki',
        engine: 'standard',
    },
    gb: {
        language: 'en-GB',
        voice: 'Emma',
        engine: 'neural',
    },
    es: {
        language: 'es-ES',
        voice: 'Lucia',
        engine: 'standard',
    },
    mx: {
        language: 'es-MX',
        voice: 'Mia',
        engine: 'standard',
    },
    fi: {
        language: 'fi-FI',
        voice: 'Suvi',
        engine: 'neural',
    },
    fr: {
        language: 'fr-FR',
        voice: 'Lea',
        engine: 'standard',
    },
    ca: {
        language: 'fr-CA',
        voice: 'Gabrielle',
        engine: 'neural',
    },
    bos: {
        language: 'bos',
        voice: 'suada',
        provider: 'narakeet',
    },
    hrv: {
        language: 'hrv',
        voice: 'jasna',
        provider: 'narakeet',
    },
    srp: {
        language: 'srp',
        voice: 'milica-latin',
        provider: 'narakeet',
    },
    it: {
        language: 'it-IT',
        voice: 'Bianca',
        engine: 'neural',
    },
    ja: {
        language: 'ja-JP',
        voice: 'Mizuki',
        engine: 'standard',
    },
    ko: {
        language: 'ko-KR',
        voice: 'Seoyeon',
        engine: 'neural',
    },
    nb: {
        language: 'nb-NO',
        voice: 'Liv',
        engine: 'standard',
    },
    nl: {
        language: 'nl-NL',
        voice: 'Ruben',
        engine: 'standard',
    },
    pl: {
        language: 'pl-PL',
        voice: 'Ewa',
        engine: 'standard',
    },
    pt: {
        language: 'pt-PT',
        voice: 'Cristiano',
        engine: 'standard',
    },
    br: {
        language: 'pt-BR',
        voice: 'Vitoria',
        engine: 'standard',
    },
    ro: {
        language: 'ro-RO',
        voice: 'Carmen',
        engine: 'standard',
    },
    ru: {
        language: 'ru-RU',
        voice: 'Tatyana',
        engine: 'standard',
    },
    se: {
        language: 'sv-SE',
        voice: 'Astrid',
        engine: 'standard',
    },
    tok: {
        language: 'es-US',
        voice: 'Lupe',
        engine: 'standard',
    },
    tr: {
        language: 'tr-TR',
        voice: 'Filiz',
        engine: 'standard',
    },
    cn: {
        language: 'cmn-CN',
        voice: 'Zhiyu',
        engine: 'standard',
    },
});

export type VoiceKey = keyof typeof voices;
