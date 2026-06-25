import type { ExamplePart } from '#shared/language/examples.ts';
import type { MorphemeValue } from '#shared/language/morphemes.ts';

export class Task {
    parts: ExamplePart[];
    answers?: Answer[];

    constructor(parts: ExamplePart[]) {
        this.parts = parts;
    }

    get partsWithAnswerIndex(): ({ part: string; answerIndex?: undefined } | { part: Exclude<ExamplePart, string>; answerIndex: number })[] {
        let answerIndex = 0;
        return this.parts.map((part) => {
            if (typeof part === 'string') {
                return { part };
            }
            const answerIndexForPart = answerIndex;
            answerIndex += 1;
            return { part, answerIndex: answerIndexForPart };
        });
    }
}

interface Answer {
    value: string;
    isCorrect: boolean;
    solution?: MorphemeValue;
}

export const calculateCorrectTasks = (tasks: Task[]) => {
    return tasks.filter((task) => task.answers?.every((answer) => answer.isCorrect)).length;
};

export const totalTasks = 10;

export const soundSettings = ['muted', 'sound', 'read'];
export type SoundSetting = typeof soundSettings[number];
