import { editor as inquirerEditor } from '@inquirer/prompts';
import type { CommandModule } from 'yargs';

export const projectDir = `${import.meta.dirname}/../..`;

export const defineCommand = <T, U>(command: CommandModule<T, U>) => command;

export const editor = async (message: string) => {
    process.env.EDITOR = process.env.EDITOR || 'nano';

    const input = await inquirerEditor({
        waitForUserInput: true,
        message,
    });

    if (!input) {
        console.error('No input provided. Aborting.');
        console.error('Please make sure your editor supports inline editing.');
        process.exit(1);
    }
    return input;
};
