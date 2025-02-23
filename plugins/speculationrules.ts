export default defineNuxtPlugin(() => {
    useHead({
        script: [
            {
                type: 'speculationrules',
                innerHTML: `
{
    "prerender": [
        {
            "where": {
                "and": [
                    { "href_matches": "/*" },
                    { "not": { "selector_matches": ".no-prerender" } },
                    { "not": { "selector_matches": "[rel~=nofollow]" } }
                ]
            }
        }
    ],
    "eagerness": "moderate",
}`,
            },
        ],
    });
});
