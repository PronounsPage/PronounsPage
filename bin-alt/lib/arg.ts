import type { PositionalOptions } from 'yargs';
import type { z } from 'zod';

class Arg<
    K extends string,
    V extends z.ZodType,
> {
    public name: K;
    public options: Partial<PositionalOptions>;
    public fmt: V;

    constructor(
        name: K,
        options: Partial<PositionalOptions>,
        format: V,
    ) {
        this.name = name;
        this.options = options;
        this.fmt = format;
    }
}

export default Arg;
