import childProcess from 'node:child_process';
import { promisify } from 'node:util';

import SentryCli from '@sentry/cli';

import '#server/setup.ts';
import { defineCommand } from '#bin/commands/command.ts';

export default defineCommand({
    command: 'release',
    describe: 'Create a release with Sentry for the current state of the codebase',
    handler: async () => {
        const exec = promisify(childProcess.exec);
        const version = (await exec('git log -n 1 --pretty=format:"%H"')).stdout;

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
    },
});
