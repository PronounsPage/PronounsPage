import type { CommandModule } from 'yargs';

export const projectDir = `${import.meta.dirname}/../..`;

export const defineCommand = <T, U>(command: CommandModule<T, U>) => command;
