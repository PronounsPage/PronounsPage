import crypto from 'crypto';
import fs from 'fs';
import type { KeyObject, BinaryLike } from 'crypto';

const __dirname = new URL('.', import.meta.url).pathname;

class Crypto {
    privateKey: KeyObject;
    publicKey: KeyObject;

    constructor(privateKey: string, publicKey: string) {
        this.privateKey = crypto.createPrivateKey(fs.readFileSync(privateKey));
        this.publicKey = crypto.createPublicKey(fs.readFileSync(publicKey));
    }

    sign(payload: BinaryLike): string {
        const sign = crypto.createSign('SHA256');
        sign.update(payload);
        return sign.sign(this.privateKey, 'hex');
    }

    validate(payload: BinaryLike, signature: string): boolean {
        const verify = crypto.createVerify('SHA256');
        verify.update(payload);
        return verify.verify(this.publicKey, signature, 'hex');
    }
}

export default new Crypto(`${__dirname}/../keys/private.pem`, `${__dirname}/../keys/public.pem`);
