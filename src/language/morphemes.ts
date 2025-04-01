export const getBaseMorpheme = (morpheme: string): string => {
    return morpheme.replace(/^'/, '');
};
