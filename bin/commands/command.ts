import type { CommandModule } from 'yargs';

export const defineCommand = <T, U>(command: CommandModule<T, U>) => command;
