declare module '~/assets/languages.csv' {
    interface Language {
        id: string;
        latitude: number;
        longitude: number;
    }

    declare const languages: Language[];
    export default languages;
}
