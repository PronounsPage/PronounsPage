export default defineEventHandler(async (event) => {
    const pronoun = getRouterParam(event, 'pronoun');

    return await event.$fetch(`/api/public/v2/pronouns/${pronoun}`);
});
