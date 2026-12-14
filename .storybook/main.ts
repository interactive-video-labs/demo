import { defineMain } from '@storybook/react-vite/node';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { mergeConfig } from 'vite';

export default defineMain({
  stories: [
    '../src/**/*.mdx',
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  addons: [
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    'msw-storybook-addon',
  ],
  framework: '@storybook/react-vite',
  staticDirs: ['../public'],
  managerHead: (head) => `
    ${head}
    <title>Interactive Video Labs — Storybook</title>
    <link rel="icon" type="image/x-icon" href="https://interactive-video-labs.github.io/img/favicon.ico" />
    <link rel="shortcut icon" href="https://interactive-video-labs.github.io/img/favicon.ico" />
  `,
  async viteFinal(config) {
    const plugins = config.plugins?.flat(Infinity) ?? [];
    const hasSveltePlugin = plugins.some(
      (plugin) =>
        plugin &&
        typeof plugin === 'object' &&
        'name' in plugin &&
        typeof plugin.name === 'string' &&
        plugin.name.startsWith('vite-plugin-svelte'),
    );

    if (process.env.VITEST || hasSveltePlugin) {
      return config;
    }

    return mergeConfig(config, {
      plugins: [svelte()],
    });
  },
});