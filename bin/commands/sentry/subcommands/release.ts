import { $ } from 'bun';

import SentryCli from '@sentry/cli';
import Command from 'lib/command';

import '~~/server/setup.ts';

const Release = new Command(
    'release',
    {
        describe: 'Create a release with Sentry for the current state of the codebase',
    },
    [],
    [],
);

Release.handle = async (_argv) => {
    const version = (await $`git log -n 1 --pretty=format:"%H"`.quiet()).text();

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

export default Release;
