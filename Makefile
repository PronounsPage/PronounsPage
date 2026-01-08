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
	bun install
	bun --bun run prepare-dev
	bun --bun run run-file server/migrate.ts

lint:
	bun --bun run lint

test:
	bun --bun run test

run:
	bun --bun run dev

build: install
	bun --bun run build
	bun --bun run run-file server/sentry.ts release
deploy:
	bun install -P
	bun --bun run run-file server/migrate.ts
	-redis-cli --scan --pattern "${NUXT_PUBLIC_ENV}:cache:*" | xargs --delimiter "\n" redis-cli DEL
	-bun --bun run run-file server/sentry.ts deploy

migrate:
	bun --bun run run-file server/migrate.ts