import { expect as bunExpect } from 'bun:test';

import { expect as vitestExpect } from 'vitest';

import { vitestMatchers, bunMatchers } from './matchers.ts';

vitestExpect.extend(vitestMatchers);

bunExpect.extend(bunMatchers as never);
