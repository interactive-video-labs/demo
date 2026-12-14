import { defineMain } from '@storybook/react-vite/node';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { mergeConfig } from 'vite';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "msw-storybook-addon"
  ],
  "framework": "@storybook/react-vite",
  "staticDirs": ["../public"],
  async viteFinal(config) {
    const plugins = config.plugins?.flat(Infinity) ?? [];
    if (process.env.VITEST) {
      return config;
    }

    if (
      plugins.some(
        (plugin) =>
          plugin &&
          typeof plugin === 'object' &&
          'name' in plugin &&
          typeof plugin.name === 'string' &&
          plugin.name.startsWith('vite-plugin-svelte'),
      )
    ) {
      return config;
    }

    return mergeConfig(config, {
      plugins: [svelte()],
    });
  }
});