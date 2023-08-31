# `/new`

This is the working directory for the Pronouns.page rewrite.

## Development environment

### `setup.mjs`

Run `setup.mjs` for a quick setup. It'll symlink some directories and will work as the equivalent of `make switch` et al.
The reason for making this a script is that make was causing problems for Windows users.

This script does not yet depend on a package manager, so you're free to use whatever you like, provided it'll play nice 
with the remaining setup.

### Package managers

pnpm should work without any prior setup.
I haven't tested yarn and npm here, and I don't think I will either.
Just use pnpm for as little friction as possible.

### Style and lints

Prettier and ESLint are used for formatting and linting respectively.

### Other notes

Currently, the packages here are using `"type": "module"`. This is mostly experimental and can be changed if it turns out to be annoying/code-breaking.

## Process and collaboration

Most decisions should be discussed in the team Discord.
