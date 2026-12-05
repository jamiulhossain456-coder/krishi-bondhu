/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MARKETPLACE_ADMIN_CONTACTS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
