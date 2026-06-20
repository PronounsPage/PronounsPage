import type { ExamplePartMorpheme, ExamplePartNoun } from '#shared/language/examples.ts';
import type { MorphemeValue } from '#shared/language/morphemes.ts';

export type ProcessedExamplePart = string | ExamplePartMorpheme & { inputKey: number } | ExamplePartNoun & { inputKey: number };

export interface Task {
    parts: ProcessedExamplePart[];
    answers?: Answer[];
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

export const soundSettings = ['muted', 'read'];
export type SoundSetting = typeof soundSettings[number];
