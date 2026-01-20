import { LazyDatabase } from '~~/server/db.ts';

export default () => {
    return new LazyDatabase();
};
