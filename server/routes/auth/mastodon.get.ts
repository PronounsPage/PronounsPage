export default defineOAuthMastodonEventHandler({
    config: {
        scope: ['read:accounts'],
    },
    async onSuccess(event, { user, tokens }) {
        await setUserSession(event, {
            user: {
                githubId: user.id
            }
        })
        return sendRedirect(event, '/')
    },
    // Optional, will return a json error and 401 status code by default
    onError(event, error) {
        console.error('Mastodon OAuth error:', error)
        return sendRedirect(event, '/')
    },
})