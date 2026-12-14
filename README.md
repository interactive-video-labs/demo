# Interactive Video Labs Demo

This repository is a cross-framework demo for the Interactive Video Labs player.
It shows how the same player context can be mounted through the React, Angular,
Vue, and Svelte wrappers while keeping framework-specific integration examples
in one project.

## Player context

The player stories load their base configuration from:

`https://interactive-video-labs.github.io/data/ivlabs-player-config.json`

The configuration is fetched by `src/utils/loadPlayerConfig.ts`. It can provide
the video URL, locale, debugger state, cues, translations, and protection
settings. Storybook controls can override those values for a focused
interactive-video experiment.

The remote config is a shared starting point rather than a hard-coded player
implementation. Story-specific overrides demonstrate behavior such as
framework-specific cues, locale changes, autoplay and looping, analytics events,
and protection token refresh.

## Framework wrappers

The Storybook stories under `src/stories/` show the player in each supported
framework:

- React: `Wrappers/React/InteractiveVideo`
- Angular: `Wrappers/Angular/InteractiveVideo`
- Vue: `Wrappers/Vue/InteractiveVideo`
- Svelte: `Wrappers/Svelte/InteractiveVideo`

The Angular, Vue, and Svelte stories expose a `configUrl` control so the player
configuration can be loaded from another JSON endpoint. The React story uses
the shared `PLAYER_CONFIG_URL` constant.

For a local player experiment:

1. Start Storybook with `pnpm storybook`.
2. Open the wrapper story for the framework you want to test.
3. Change the player controls or select a story with a specific override.
4. Use the browser console to inspect analytics events and protection refresh
   messages.

## Development

Install dependencies with `pnpm install`, then use:

- `pnpm dev` starts the Vite project.
- `pnpm storybook` starts the Storybook development server at
  `http://localhost:6006`.
- `pnpm build` runs the TypeScript build and creates a production bundle.
- `pnpm build-storybook` builds the static Storybook site.
- `pnpm lint` runs ESLint.
