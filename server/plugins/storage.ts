import { defineNitroPlugin, useStorage } from 'nitropack/runtime';
import fsDriver from 'unstorage/drivers/fs';

export default defineNitroPlugin(() => {
    useStorage('data').mount('', fsDriver({ base: '.data' }));
});
