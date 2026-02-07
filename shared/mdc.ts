/**
 * MDC treats frontmatter `filename.png: "label"` as a nested tree {filename: {png: "label"}}
 * and I didn't find a way to disable that behaviour. hence, the workaround
 */
export function flattenYamlDict(obj: Record<string, any>, parentKey: string = '', result: Record<string, any> = {}): Record<string, any> {
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            const newKey = parentKey ? `${parentKey}.${key}` : key;
            if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                flattenYamlDict(obj[key], newKey, result);
            } else {
                result[newKey] = obj[key];
            }
        }
    }
    return result;
}
