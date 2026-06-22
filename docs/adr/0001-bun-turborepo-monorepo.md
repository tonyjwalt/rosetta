# Bun/Turborepo monorepo with @rosetta-* packages

The Figma plugin was originally a single-directory project with a monolithic `src/` folder (Rollup build, Jest tests, ~15 source files). We restructured it as a Bun workspace monorepo with Turborepo orchestration, splitting the codebase into focused packages (`@rosetta-preprocessor`, `@rosetta-commands`, `@rosetta-node-factory`, `@rosetta-types`, `@rosetta-utils`, `@rosetta-constants`, `@rosetta-react`, `@rosetta-analyzer`, `@rosetta-configs`).

We chose this because the project was growing toward multiple consumers (Figma plugin, Chrome extension, demo app) that share core logic but bundle differently. A monorepo lets packages depend on each other via workspace protocol, build in dependency order, and test in isolation — while keeping everything in one repo with one CI pipeline. Bun was chosen for speed (install, test, build) and native TypeScript execution. Turborepo handles task orchestration and caching across packages.

The trade-off: more boilerplate per package (package.json, tsconfig, build script) and a steeper onboarding curve for contributors unfamiliar with workspaces. The old single-directory structure was simpler to navigate. The archived `.v1/` directory preserves the original codebase for reference.

## Considered Options

- **Keep single directory, add entry points** — simpler but couples plugin, extension, and demo builds. Any change to shared code requires rebuilding everything.
- **Separate repos** — too much coordination overhead for a small team. Cross-repo changes would require multiple PRs.
- **Nx instead of Turborepo** — heavier, more features we don't need. Turborepo is minimal and fast.
