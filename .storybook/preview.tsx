import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonMsw from 'msw-storybook-addon';
import { setupWorker } from 'msw/browser';
import { mswHandlers } from './msw-handlers';

export default definePreview({
  addons: [
    addonA11y(),
    addonDocs(),
    addonMsw(async () => {
      const worker = setupWorker();
      await worker.start({
        serviceWorker: {
          url: new URL('mockServiceWorker.js', window.location.href).toString(),
        },
      });
      return worker;
    }),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  async beforeEach({ msw }) {
    msw.use(...mswHandlers);
  },
});