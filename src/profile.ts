export interface Profile {
    pronouns: PronounOpinion[];
}

interface PronounOpinion {
    value: string;
    opinion: string;
}

export interface Timezone {
    tz: string;
    area: boolean;
    loc: boolean;
}
