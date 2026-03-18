/* eslint-disable @typescript-eslint/no-explicit-any */
import { ok } from 'node:assert/strict';

import type { Argv, CommandBuilder, CommandModule } from 'yargs';
import type { infer as zi, z } from 'zod';

import type Option from './option.ts';

/**
 * Utility type to convert an array of objects with key-value pairs into a single object type using the value set at the key
 * as the new key and the value set at the value key as the new value.
 *
 * @example
 * ```ts
 * type Input = { name: 'option1', fmt: z.ZodString } | { name: 'option2', fmt: z.ZodNumber };
 *
 * type Result = ArrayKeyValue<Input[], 'name', 'fmt'>;
 * ```
 *
 * Result will be:
 * ```ts
 * {
 *  'option1': z.ZodString;
 *  'option2': z.ZodNumber;
 * }
 * ```
 */
type ArrayKeyValue<A extends any[], K extends string, V extends string> = {
    [I in A[number][K]]: A[number] extends { [key in K]: infer U }
        ? A[number] extends { [key in V]: infer T }
            ? U extends A[number][K]
                ? T
                : never
            : never
        : never;
};

/**
 * Utility type to format the argv object based on the provided options array.
 *
 * @extends ArrayKeyValue {@link ArrayKeyValue}
 * @example
 * ```ts
 * type Options = [ Option<'option1', z.ZodString>, Option<'option2', z.ZodNumber> ];
 *
 * type Formatted = FormattedArgv<Options>;
 * ```
 *
 * Formatted will be:
 * ```ts
 * {
 *  'option1': string;
 *  'option2': number;
 * }
 * ```
 */
type FormattedArgv<
    A extends Option<string, z.ZodType<any>>[],
    KVP = ArrayKeyValue<A, 'name', 'fmt'>,
    // @ts-expect-error For some reason, TS is complaining about type collisions
> = { [K in keyof KVP]: zi<KVP[K]>; };

class Command<
    Name extends string,
    Options extends Option<string, z.ZodType<any>>[],
    Commands extends Command<string, any[], any[]>[],
> implements Omit<CommandModule, 'handler'> {
    command: Name;
    handler: ((args: FormattedArgv<Options>) => Promise<void>) | undefined;
    builder: CommandBuilder<object, object>;
    opts: Options = [] as unknown as Options;
    cmds: Commands = [] as unknown as Commands;
    constructor(
        name: Name,
        details: Partial<CommandModule> = {},
        opts: Options = [] as unknown as Options,
        cmds: Commands = [] as unknown as Commands,
    ) {
        this.command = name;
        this.opts = opts;
        this.cmds = cmds;

        for (const [key, value] of Object.entries(details)) {
            // @ts-expect-error -- TS7053 Fix --
            this[key] = value;
        }

        this.builder = (yargs: Argv) => {
            for (const cmd of cmds) {
                // @ts-expect-error -- TS2769 Fix --
                yargs.command(cmd);
            }
            for (const opt of opts) {
                yargs.option(opt.name, opt.options);
            }

            if (cmds.length > 0) {
                yargs.demandCommand();
            }

            return yargs.help().showHelpOnFail(true).strict();
        };
    }

    set handle(fn: (args: FormattedArgv<Options>) => Promise<void>) {
        this.handler = async (argv) => {
            process.env.IS_CLI = 'true';
            const Controller = new AbortController();

            Controller.signal.addEventListener('abort', () => {
                const { reason } = Controller.signal;
                if (reason.message.toLowerCase().includes('sigint')) {
                    process.exit(0);
                }
                console.error(reason instanceof Error ? reason.message : reason);
                process.exit(1);
            });

            return void await fn(
                Object.fromEntries(
                    await Promise.all(
                        Object
                            .entries(argv)
                            .filter(([key, value]) => this.opts.some((opt) => opt.name === key) && value !== undefined)
                            .map(([key, value]) => new Promise<[string, any]>((res, rej) => {
                                const opt = this.opts.find((o) => o.name === key)!;
                                try {
                                    // Checking Options (Required ones)
                                    ok(
                                        !opt.options.demandOption,
                                        `Missing required option: ${opt.name}`,
                                    );
                                    // Type checking specified options
                                    ok(
                                        opt.fmt.safeParse(value).success,
                                        opt.fmt.safeParse(value).error?.message || `Invalid value for option: ${opt.name}`,
                                    );
                                    res([key, opt.fmt.safeParse(value).data]);
                                } catch (error) { rej(error); }
                            }).catch((error) => Controller.abort(error))),
                    )! as [string, any][],
                ) as FormattedArgv<Options>,
            );
        };
    }
}

export default Command;
