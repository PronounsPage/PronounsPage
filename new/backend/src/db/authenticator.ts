import { db, Authenticator, User } from "#self/db";
import { ulid } from "ulid";
import * as social from "#self/social";
import time from "@pronounspage/common/util/time";

type IAuthenticatorPayload = Record<string, string | null | undefined>;
export interface EmailAuthenticatorPayload extends IAuthenticatorPayload {
    username?: string | null;
    email: string;
    code: string;
}
export interface GenericAuthenticatorPayload extends IAuthenticatorPayload {
    id: string;
}
interface PayloadTypes {
    email: EmailAuthenticatorPayload;
    mfa_recovery: GenericAuthenticatorPayload;
}
type PayloadTypeKey = keyof PayloadTypes & keyof typeof social.lookup;

export async function findInBanArchive(type: string, value: string) {
    const found = await db.ban.findFirst({
        where: {
            type,
            value
        }
    });
    return found != null;
}
export function findInBanArchiveWithPayload<T extends keyof PayloadTypes>(type: T, value: PayloadTypes[T]) {
    if (type === "email") {
        return findInBanArchive(type, (value as EmailAuthenticatorPayload).email);
    }
    throw new Error("Unsupported payload type")
}

export async function saveAuthenticator<T extends keyof PayloadTypes>(type: T, user: User | null, payload: PayloadTypes[T], validForMinutes?: number): Promise<Authenticator> {
    if (!user && await findInBanArchiveWithPayload(type, payload)) {
        // NOTE(tecc): Maybe we shouldn't throw here? Perhaps info in the return type would be more suitable
        throw new Error("banned");
    }

    const id = ulid();

    const authenticator = await db.authenticator.create({
        data: {
            id,
            type: type as string,
            userId: user?.id,
            payload: JSON.stringify(payload),
            validUntil: validForMinutes ? Date.now() + (validForMinutes * 60) : null,
        }
    });
    if (user && user.socialLookup) {
        await saveAuthenticatorSocialLookup({
            userId: user.id,
            type,
            payload
        })
    }
    return authenticator;
}

interface AuthenticatorSave {
    userId: string,
    type: string,
    payload: IAuthenticatorPayload
}
export async function saveAuthenticatorSocialLookup(authenticator: AuthenticatorSave) {
    const lookup = social.lookup[authenticator.type];
    if (lookup == undefined) { return; }
    for (let field of lookup.payloadFields) {
        const identifier = authenticator.payload[field];
        if (identifier == undefined) { continue; }
        // Maybe this should be an upsert but that would be changing behaviour quite drastically
        await db.socialLookup.create({
            data: {
                userId: authenticator.userId,
                provider: authenticator.type,
                identifier: identifier
            }
        });
    }
}
export async function findLatestEmailAuthenticator(email: string, type: string) {
    const authenticator = await db.authenticator.findFirst({
        where: {
            payload: {
                contains: `"email":"${email}+"`
            },
            type: type,
            OR: [
                {
                    validUntil: null
                },
                {
                    validUntil: { gt: time.nowSeconds() }
                }
            ]
        },
        orderBy: {
            id: 'desc'
        }
    });

    if (authenticator) {
        authenticator.payload = JSON.parse(authenticator.payload);
    }

    return authenticator;
}