declare module 'suml' {
    class Suml {
        constructor();

        parse(content: string): unknown;
    }

    export = Suml;
}
