import { Router } from 'express';
import sha1 from 'sha1';
import { convertPronunciationStringToSsml, handleErrorAsync } from '../../src/helpers.ts';
import { Base64 } from 'js-base64';

import { awsConfig, awsParams } from '../aws.ts';
import Polly from 'aws-sdk/clients/polly.js';
import S3 from 'aws-sdk/clients/s3.js';

const router = Router();

router.get('/pronounce/:voice/:pronunciation', handleErrorAsync(async (req, res) => {
    const text = Base64.decode(req.params.pronunciation);

    if (!text || text.length > 256) {
        return res.status(404).json({ error: 'Not found' });
    }

    const voice = global.config.pronunciation?.voices?.[req.params.voice];
    if (!voice) {
        return res.status(404).json({ error: 'Not found' });
    }

    const s3 = new S3(awsConfig);
    const polly = new Polly(awsConfig);

    const ssml = convertPronunciationStringToSsml(text);
    const key = `pronunciation/${global.config.locale}-${req.params.voice}/${sha1(ssml)}.mp3`;

    try {
        const s3getResponse = await s3.getObject({ Key: key, ...awsParams }).promise();
        return res.set('content-type', s3getResponse.ContentType).send(s3getResponse.Body);
    } catch {
        const pollyResponse = await polly.synthesizeSpeech({
            TextType: 'ssml',
            Text: ssml,
            OutputFormat: 'mp3',
            LanguageCode: voice.language,
            VoiceId: voice.voice,
            Engine: voice.engine,
        }).promise();

        await s3.putObject({
            Key: key,
            Body: pollyResponse.AudioStream,
            ContentType: pollyResponse.ContentType,
            ...awsParams,
        }).promise();

        return res.set('content-type', pollyResponse.ContentType).send(pollyResponse.AudioStream);
    }
}));

export default router;
