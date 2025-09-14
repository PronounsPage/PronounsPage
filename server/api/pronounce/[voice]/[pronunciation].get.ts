import { Polly } from '@aws-sdk/client-polly';
import { NoSuchKey } from '@aws-sdk/client-s3';
import type { S3 } from '@aws-sdk/client-s3';
import type { NodeJsClient } from '@smithy/types';
import { Base64 } from 'js-base64';
import sha1 from 'sha1';

import {
    convertPronunciationStringToSsml,
    convertPronunciationStringToNarakeetFormat,
} from '#shared/helpers.ts';
import { voices } from '#shared/pronunciation/voices.ts';
import type { VoiceKey, AwsPollyVoice, NarakeetVoice, Voice } from '#shared/pronunciation/voices.ts';
import { s3, awsConfig, s3BucketParams } from '~~/server/cloudServices.ts';
import { getLocale, loadConfig, localesDict } from '~~/server/data.ts';

type ProviderKey = 'aws_polly' | 'narakeet';
interface Provider {
    tokenised(text: string): string;
    generate(textTokenised: string, voice: Voice): Promise<[Uint8Array, string]>;
}

const providers: Record<ProviderKey, Provider> = {
    aws_polly: {
        tokenised(text: string): string {
            return convertPronunciationStringToSsml(text);
        },
        async generate(textTokenised: string, voice: AwsPollyVoice): Promise<[Uint8Array, string]> {
            const polly = new Polly(awsConfig) as NodeJsClient<Polly>;

            const pollyResponse = await polly.synthesizeSpeech({
                TextType: 'ssml',
                Text: textTokenised,
                OutputFormat: 'mp3',
                LanguageCode: voice.language,
                VoiceId: voice.voice,
                Engine: voice.engine || 'standard',
            });

            return [
                await pollyResponse.AudioStream!.transformToByteArray(),
                pollyResponse.ContentType!,
            ];
        },
    },
    narakeet: {
        tokenised(text: string): string {
            return convertPronunciationStringToNarakeetFormat(text);
        },
        async generate(textTokenised: string, voice: NarakeetVoice): Promise<[Uint8Array, string]> {
            const url = `https://api.narakeet.com/text-to-speech/mp3?voice=${voice.voice}&language=${voice.language}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'accept': 'application/octet-stream',
                    'x-api-key': process.env.NARAKEET_API_KEY!,
                    'content-type': 'text/plain',
                },
                body: textTokenised,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            return [
                new Uint8Array(await response.arrayBuffer()),
                response.headers.get('content-type')!,
            ];
        },
    },
};

export default defineEventHandler(async (event) => {
    const text = Base64.decode(getRouterParam(event, 'pronunciation')!);

    if (!text || text.length > 256) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }

    const locale = getLocale(event);
    const config = await loadConfig(locale);

    const voiceKey = getRouterParam(event, 'voice');
    if (voiceKey === undefined || !(voiceKey in voices)) {
        throw createError({
            status: 404,
            statusMessage: 'Not Found',
        });
    }

    const voice = voices[voiceKey as VoiceKey];
    const provider = providers[(voice.provider || 'aws_polly') as ProviderKey];
    const tokenised = provider.tokenised(text);
    const key = `pronunciation/${config.locale}-${voiceKey}/${sha1(tokenised)}.mp3`;

    try {
        const s3Response = await (s3 as NodeJsClient<S3>).getObject({ Key: key, ...s3BucketParams });
        setResponseHeader(event, 'content-type', s3Response.ContentType);
        return s3Response.Body;
    } catch (error) {
        if (!(error instanceof NoSuchKey)) {
            throw error;
        }

        const [buffer, contentType] = await provider.generate(tokenised, voice);

        if (localesDict[locale]?.published) {
            // don't populate the cache for locales still under construction
            await s3.putObject({
                Key: key,
                Body: buffer,
                ContentType: contentType,
                ...s3BucketParams,
            });
        }

        setResponseHeader(event, 'content-type', contentType);
        return buffer;
    }
});
