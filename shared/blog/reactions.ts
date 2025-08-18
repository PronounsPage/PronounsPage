export const reactionOptions = ['👍', '❤️', '👏', '😂', '😯', '😢', '😡'];

export interface BlogReactions {
    total: Record<string, number>;
    user?: string[];
}
