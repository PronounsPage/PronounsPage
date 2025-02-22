import { defineNitroPlugin, useStorage } from 'nitropack/runtime';
import fsLiteDriver from 'unstorage/drivers/fs-lite';

export default defineNitroPlugin(async () => {
    await useStorage().unmount('data');
    useStorage().mount('data', fsLiteDriver({ base: '.data/kv' }));
});
