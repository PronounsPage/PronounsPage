#!/bin/bash
# wrapper for external contexts (cronjob, supervisor) which have no access to nvm to
# use the correct node version and execute pnpm

PATH=~/.nvm/versions/node/"$(<.nvmrc)"/bin:$PATH ./node_modules/.bin/"$1" "${@:2}"
