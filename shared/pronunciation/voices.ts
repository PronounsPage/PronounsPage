import type { Engine, LanguageCode, VoiceId } from '@aws-sdk/client-polly';

export type Voice = AwsPollyVoice | NarakeetVoice;

/**
 * @see https://docs.aws.amazon.com/polly/latest/dg/voicelist.html
 */
export interface AwsPollyVoice {
    /**
     * human-readable name
     */
    name: string;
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
     * human-readable name
     */
    name: string;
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
    'ar': {
        name: 'العربية',
        language: 'arb',
        voice: 'Zeina',
        engine: 'standard',
    },
    'ae': {
        name: '(الخليجية) العربية',
        language: 'ar-AE',
        voice: 'Hala',
        engine: 'neural',
    },
    'de': {
        name: 'Deutsch',
        language: 'de-DE',
        voice: 'Vicki',
        engine: 'standard',
    },
    'gb': {
        name: 'English (British)',
        language: 'en-GB',
        voice: 'Emma',
        engine: 'neural',
    },
    'en-US': {
        name: 'English (US)',
        language: 'en-US',
        voice: 'Danielle',
        engine: 'neural',
    },
    'es': {
        name: 'Español (España)',
        language: 'es-ES',
        voice: 'Lucia',
        engine: 'standard',
    },
    'mx': {
        name: 'Español (México)',
        language: 'es-MX',
        voice: 'Mia',
        engine: 'standard',
    },
    'es-US': {
        name: 'Español (EE. UU.)',
        language: 'es-US',
        voice: 'Lupe',
        engine: 'standard',
    },
    'fi': {
        name: 'Suomi',
        language: 'fi-FI',
        voice: 'Suvi',
        engine: 'neural',
    },
    'fr': {
        name: 'Français (France)',
        language: 'fr-FR',
        voice: 'Lea',
        engine: 'standard',
    },
    'ca': {
        name: 'Français (Canada)',
        language: 'fr-CA',
        voice: 'Gabrielle',
        engine: 'neural',
    },
    'bos': {
        name: 'Босански',
        language: 'bos',
        voice: 'suada',
        provider: 'narakeet',
    },
    'hrv': {
        name: 'Hrvatski',
        language: 'hrv',
        voice: 'jasna',
        provider: 'narakeet',
    },
    'srp': {
        name: 'Српски',
        language: 'srp',
        voice: 'milica-latin',
        provider: 'narakeet',
    },
    'it': {
        name: 'Italiano',
        language: 'it-IT',
        voice: 'Bianca',
        engine: 'neural',
    },
    'ja': {
        name: '日本語',
        language: 'ja-JP',
        voice: 'Mizuki',
        engine: 'standard',
    },
    'ko': {
        name: '한국어',
        language: 'ko-KR',
        voice: 'Seoyeon',
        engine: 'neural',
    },
    'nb': {
        name: 'Norsk',
        language: 'nb-NO',
        voice: 'Liv',
        engine: 'standard',
    },
    'nl': {
        name: 'Nederlands',
        language: 'nl-NL',
        voice: 'Ruben',
        engine: 'standard',
    },
    'pl': {
        name: 'Polski',
        language: 'pl-PL',
        voice: 'Ewa',
        engine: 'standard',
    },
    'pt': {
        name: 'Português (europeu)',
        language: 'pt-PT',
        voice: 'Cristiano',
        engine: 'standard',
    },
    'br': {
        name: 'Português (brasileiro)',
        language: 'pt-BR',
        voice: 'Vitoria',
        engine: 'standard',
    },
    'ro': {
        name: 'Română',
        language: 'ro-RO',
        voice: 'Carmen',
        engine: 'standard',
    },
    'ru': {
        name: 'Русский',
        language: 'ru-RU',
        voice: 'Tatyana',
        engine: 'standard',
    },
    'se': {
        name: 'Svenska',
        language: 'sv-SE',
        voice: 'Astrid',
        engine: 'standard',
    },
    'tr': {
        name: 'Türkçe',
        language: 'tr-TR',
        voice: 'Filiz',
        engine: 'standard',
    },
    'cn': {
        name: '中文（普通话)',
        language: 'cmn-CN',
        voice: 'Zhiyu',
        engine: 'standard',
    },
});

export type VoiceKey = keyof typeof voices;
