interface ImportMetaEnv {
  /** Base URL of the Strapi server, e.g. https://cms.example.com */
  readonly STRAPI_URL?: string;
  /** Read-only Strapi API token. */
  readonly STRAPI_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
