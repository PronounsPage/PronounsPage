-include .env.dist
-include .env

KEYS_DIR=./keys

# make targets phony because some commands match with a directory
.PHONY: install test run start stop deploy switch migrate

install:
	-cp -n .env.dist .env
	if [ ! -d "${KEYS_DIR}" ]; then mkdir -p ${KEYS_DIR}; openssl genrsa  -out ${KEYS_DIR}/private.pem 2048; openssl rsa -in ${KEYS_DIR}/private.pem -outform PEM -pubout -out ${KEYS_DIR}/public.pem; fi
	mkdir -p moderation
	touch moderation/sus.txt moderation/rules-users.md moderation/rules-terminology.md moderation/rules-sources.md moderation/timesheets.md moderation/expenses.md moderation/blog.md
	[ -f moderation/adsInternal.js ] || echo "export default [];" > moderation/adsInternal.js
	bun install --no-summary
	bun --bun run prepare-dev
	bun --bun locale/generate.ts
	bun server/migrate.ts

lint:
	bun --bun run lint

run:
	bun run dev

ci: install type test-run lint

type:
	pnpm nuxt typecheck

test:
	bun --bun run test

build: install
	bun --bun run build
	bun server/sentry.ts release

deploy:
	bun install -P
	bun server/migrate.ts
	-redis-cli --scan --pattern "${NUXT_PUBLIC_ENV}:cache:*" | xargs --delimiter "\n" redis-cli DEL

migrate:
	bun server/migrate.ts