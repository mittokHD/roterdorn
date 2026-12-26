import type { Core } from '@strapi/strapi';

const config: Core.Config.Plugin = {
  upload: {
    config: {
      security: {
        // Uploads are served from the website's origin: no files that can run scripts.
        deniedTypes: [
          'image/svg+xml',
          'text/html',
          'application/xhtml+xml',
          'text/xml',
          'application/xml',
          'text/javascript',
          'application/javascript',
        ],
      },
    },
  },
};

export default config;
