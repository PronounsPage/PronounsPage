-include .env.dist
-include .env

KEYS_DIR=./keys

# make targets phony because some commands match with a directory
.PHONY: install test run start stop deploy switch migrate

install:
	-cp -n .env.dist .env
	if [ ! -d "${KEYS_DIR}" ]; then mkdir -p ${KEYS_DIR}; openssl genrsa  -out ${KEYS_DIR}/private.pem 2048; openssl rsa -in ${KEYS_DIR}/private.pem -outform PEM -pubout -out ${KEYS_DIR}/public.pem; fi
	mkdir -p moderation
	touch moderation/sus.txt moderation/rules-users.md moderation/rules-terminology.md moderation/rules-sources.md moderation/timesheets.md moderation/expenses.md
	pnpm store prune
	pnpm install
	pnpm prepare-dev
	pnpm cli db migrate

run:
	pnpm dev

ci: install type test-run lint

type:
	pnpm nuxt typecheck

test:
	pnpm test

test-run:
	pnpm test --silent --run

lint:
	pnpm lint

build: install
	pnpm build
	pnpm cli sentry release

deploy:
	pnpm store prune
	pnpm install -P --ignore-scripts=false
	pnpm cli db migrate
	-redis-cli --scan --pattern "${NUXT_PUBLIC_ENV}:cache:*" | xargs --delimiter "\n" redis-cli DEL

migrate:
	pnpm cli db migrate
