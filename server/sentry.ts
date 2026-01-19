import childProcess from 'node:child_process';
import { promisify } from 'node:util';

import SentryCli from '@sentry/cli';

import './setup.ts';

const exec = promisify(childProcess.exec);
const version = (await exec('git log -n 1 --pretty=format:"%H"')).stdout;

const notifyRelease = async () => {
    if (!process.env.SENTRY_DSN) {
        process.stdout.write('SENTRY_DSN is not defined, skipping deployment information to Sentry');
        return;
    }

    const sentryCli = new SentryCli();
    await sentryCli.releases.new(version);
    await sentryCli.releases.setCommits(version, {
        auto: true,
    });
    await sentryCli.releases.finalize(version);
};

const main = async () => {
    switch (process.argv[2]) {
        case 'release':
            await notifyRelease();
            break;
        default:
            throw new Error(`Unknown command: ${process.argv[2]}`);
    }
};

await main();
