<!-- Standard -->

## Agent context

Agent instructions are compiled from reusable blocks in `context/`, with `context/index.md` listing the blocks in order. This keeps shared and project-specific instructions easy to maintain.

Edit the blocks and index in `context/`. Run `zap task context-build` when you want to regenerate `AGENTS.md` and `CLAUDE.md`, and commit both outputs together. Shared context updates do not require downstream projects to recompile: the committed files remain the project’s chosen snapshot until it opts into a refresh. New projects compile once during setup.


## Code style

- Use PascalCase for components
- Files should have 1 export, and should be named the same. E.g. MyComponent lives in MyComponent.tsx
- Use camelCase for constants, functions, mongo collections
- Use train_case for typed strings
- File routers are an exception
- Generally 1 function/class per file

### Functional decomposition

Good functional decomposition is essential. This applies to react components, hooks, backend functions. Continuously abstract and centralise important code. Functions should be small and "do one thing".

### Code organization

Maintain an extreme approach to code organization. Functions/components should never be large or complex. Generally every function should have it's own file. Those files should be well organised. Continuously break down programs and organise files so that it's always crystal clear what modules relate to each other. You have permission to do this at all times. Flag concerns with the developer if unsure.

Take extra care when organizing tests.

### Tech debt

In general, follow the boy scout principle. But if you come across tech debt that's too big to address, add a .md doc to docs/tech-debt and raise it with the user.


# Shad

Component registry and documentation site. Registry sources live in `registry/`; `registry.json` declares installable artifacts.

### Related tooling

Shared tooling is developed in sibling checkouts under `~/Work`: Zapper (`zapper`) runs tasks, Forum (`forum`) provides `fm`, Tools (`tools`) provides ArcNet, and the Stackforge skills pack (`mp-lb/stackforge` in Forum) owns setup conventions. When a change belongs in an owned dependency, inspect and update that source repository as needed, follow its `AGENTS.md`, then rebuild/relink the CLI or update the consuming dependency. Verify the command resolves to the intended build.

This is a full installation deploying the `docs` Vercel site at `shad.mp-lb.dev`. Its GitHub environment is `arcnet-production`; the `deploy` secret consumer supplies the configured Vercel and Cloudflare credentials.

Component tests belong in `tests/*.test.ts` and run with `zap t test`, using `tsx` and `tsconfig.tests.json` for docs aliases.

## Documentation

Keep Shad-specific documentation under `docs/`. Public component documentation is part of this project; shared standards and extensions stay in Forum.

This project has no dedicated Forum store or `.forum/` sync configuration. Read shared standards with `fm read <file>.md --store mp-lb/dev` (list them with `fm ls --store mp-lb/dev`). Read shared extensions with `fm read shared/fssstack/extensions/<extension>/README.md --store mp-lb/stackforge` (list them with `fm ls shared/fssstack/extensions --store mp-lb/stackforge`).


### Component documentation

The public site uses Next.js routes under `apps/docs/app/docs/components/` for the rendered component pages. Each registry component must have a page with its install command and a working, representative rendered example; use a client demo when the component is interactive. The source lives under `registry/` and `registry.json` defines the installable files and dependencies. The matching MDX entry under `apps/docs/content/docs/components/` supplies the docs navigation metadata; add it to `meta.json`. The docs sidebar is one flat list derived from that metadata, and `/docs` opens its first component. Avoid separate hard-coded component navigation lists.

When adding or changing a component, update the registry, its route, its demo, and its MDX navigation entry together. Run `pnpm registry:build` and `pnpm build` to verify the generated registry and docs. Review every component page for a usable example when reorganizing the docs.

## Delivery

Push `main` to publish the hosted component registry; check the deployment workflow and the changed component URL under `https://shad.mp-lb.dev/r/`.

## Project UI

This repository maintains a component registry. Preserve the actual registry files and consumer docs/playground structure; do not assume `apps/frontend` exists.

Installed shadcn component locations: `apps/playground/src/components/ui` (configuration: `apps/playground/components.json`, theme: `apps/playground/src/index.css`).

## Validation

For context changes run `zap task context-build` and review matching generated outputs. For component changes, follow the existing component documentation policy and run the configured registry/build checks.

## Standards and extensions

When asked to “read the xyz standard”, list the available standards with `fm ls shared/fssstack/standards --store mp-lb/stackforge`, then read the matching file with `fm read shared/fssstack/standards/<file>.md --store mp-lb/stackforge`. Read the relevant guidance before changing the corresponding code; do not guess a filename when the match is unclear.

Discover extensions with `fm ls shared/fssstack/extensions --store mp-lb/stackforge`, then read `fm read shared/fssstack/extensions/<extension>/README.md --store mp-lb/stackforge` for setup or updates. Follow the installed project's configuration and preserve its specific behavior.

Read guidance remotely as needed. Do not create a project Forum store or `.forum/` documentation sync configuration, or install local mirrors of standards, extensions, skills or examples. Keep project-specific documentation in `docs/`.


## Development

Use Zapper for processes and tasks: `zap status`, `zap up`, `zap logs <service> --no-follow`, and `zap task <task>`. Inspect the existing stack before starting another copy. Services and tasks that need environment variables must receive Zapper's resolved environment.

Keep service names, dynamic ports and task commands in `zap.yaml`; do not hardcode development ports. Non-secret defaults live in `.env.local`; secrets belong in ignored `.env` or the configured secret source. Never put secret values in context.

The canonical tool versions are `.node-version` and `package.json#packageManager`; preserve them when changing local tooling or CI.

### Local tool versions

Mise is the base layer: it selects Node and the package manager. Zapper runs tasks and services on top of those tools. Run `mise trust` and `mise install` for checkout setup. With mise’s shell integration or shims configured, run commands normally, such as `zap task <task>`. Otherwise use `mise exec -- <command>` to select the project’s pinned tools.

Read Node from `.node-version` and pnpm from `package.json#packageManager`; `mise.toml` reads these pins rather than duplicating them. npm projects use npm bundled with Node. Preserve the project's versions and package manager. Keep locally built CLI entrypoints in a version-independent PATH directory so switching Node does not hide `zap` or `fm`.


## Validation

Run the applicable configured checks, tests and builds; use `zap task check`, `zap task test` and `zap task build` where available. Run focused checks and follow project-specific validation instructions; report checks that could not run.


## Scripts

Write project scripts in TypeScript in the package that owns the behaviour, or `packages/scripts` when there is no natural owner, and include them in normal lint and typecheck checks. Expose each script as a thin Zap task that invokes it with `tsx` (for example, `zap t somemigration` runs `packages/scripts/somemigration.ts`); keep CI callers aligned when moving scripts.


## Documentation

Keep project-specific documentation in `docs/` and update it with behavior changes. Follow the project's own instructions for any Forum sync mapping; read shared standards and extension setup from their Forum stores.

### Documentation layout

This project's docs live under `docs/` with a fixed layout — keep to it:

- **Root = project surface.** Only top-level, act-on-it files belong at the root
  of `docs/`: `README.md`, `STORY.md`, the task board (`*.board.json`), and any
  studies/positioning you want at eye level. Don't drop loose docs here.
- **`docs/internals/` = this project's own docs.** Every system/engineering doc —
  feature docs, architecture notes, setup runbooks, how-things-work explainers —
  lives here. When you write a doc about how something works, it goes in
  `docs/internals/`, never loose at the root.
- **Shared standards and extensions** live in Forum. Read them directly from
  `mp-lb/stackforge` (under `shared/fssstack/standards/` and `shared/fssstack/extensions/`).
- **`docs/public/`** *(libraries only)* — the opt-in published surface the docs
  site renders (see `fm read shared/fssstack/standards/libs.md --store mp-lb/stackforge`). Everything else in `docs/` is
  unpublished by default.

The project documentation block states whether `docs/` syncs to a dedicated
Forum store. Do not copy shared standards or extensions into it.


## Delivery

Push `main` to run the configured delivery workflows for applications and packages. Check GitHub Actions and follow any project-specific release exceptions. A new Cloud Run custom domain gets its HTTPS certificate 15–60 minutes after the first deploy; until then connections to it fail, which is expected.


<!-- Project types -->

## Frontend

Use shadcn/ui consistently for supported UI patterns. Reuse installed components before creating anything new; when a suitable component is missing, install it through the CLI rather than hand-building a substitute. Use the existing `cn` utility for conditional classes.

Run these commands from the frontend package containing `components.json`:

```sh
pnpm dlx shadcn@latest list @shadcn
pnpm dlx shadcn@latest search @shadcn -q dialog
pnpm dlx shadcn@latest add dialog
```

`components.json` defines component aliases and the theme CSS location; resolve its `aliases.ui` through the app's TypeScript aliases to find installed components. Review existing files before installation and preserve local customizations; do not blindly use `--overwrite`.

Use the shared theme tokens and existing component variants for colors, typography, spacing and radii. UI consistency takes priority over making one screen look different. Do not override theme-owned styles in individual components without a concrete reason; make intentional design-system changes at the shared theme or component level.

CLI reference: https://ui.shadcn.com/docs/cli.

### Loading UI

Use Shad's `FullScreenLoading` and dot-matrix loader for full-screen application/session readiness and root Suspense gates. Keep inline loaders inline and preserve the project theme. Electron offline recovery must use packaged assets, independently of the hosted frontend.

Read `fm read shared/fssstack/extensions/shad/README.md --store mp-lb/stackforge` for registry installation and verification.


<!-- Extensions -->

## ArcNet

This project uses ArcNet. `.arcnet/arcnet.yaml` records its configured sources, consumers and selected deployment services. Read that configuration and the project’s delivery instructions before changing infrastructure. Minimal installations may only manage secrets/variables; do not assume an application is deployed.

Keep deployment build paths, runtime entrypoints, health settings and domains aligned with the actual applications. Local databases are not automatically deployment services. Verify the relevant workflow and runtime result after delivery.

Setup and updates: `fm read shared/fssstack/extensions/arcnet/README.md --store mp-lb/stackforge` and `fm read arcnet-setup/setup.md --store mp-lb/stackforge`.

## ArcNet secrets and variables

Read `.arcnet/arcnet.yaml` for the actual Forum sources and configured consumers. Source values live in those stores; encrypted snapshots under `.arcnet/secrets/` are committed. GitHub repository secrets contain CI decryption keys, not the plaintext source values.

After changing sources, run `arcnet secrets sync` or `arcnet variables sync` as appropriate and commit refreshed snapshots. Use `arcnet env check --password` for local validation and `arcnet env run --consumer <name> -- <command>` for a configured consumer. Keep plaintext, passwords and decryption keys out of context and Git.

These delivery sources are distinct from local `.env` secrets and `.env.local` non-secret defaults where the project uses those files.

## Desktop releases

Desktop release support is available even when this project has no Electron app. The managed desktop workflow is installed during setup and skips when no app exists; do not add signing consumers to ordinary validation merely for readiness. When adding Electron, follow `fm read shared/arcnet/desktop-releases.md --store mp-lb/stackforge` for app metadata and release credentials; the existing workflow discovers the app at runtime and, on each push to `main`, releases it when its installer inputs changed, versioned from the run number. Every desktop app uses this managed workflow; when adopting ArcNet with an existing desktop app, replace its custom release workflow. Desktop releases do not require hosted services. Electron Kit and the FSS Stack extension own runtime integration.
