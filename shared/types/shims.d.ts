declare module '*.md' {
    declare const content: string;
    export default content;
}

declare module '*?raw' {
    declare const content: string;
    export default content;
}
