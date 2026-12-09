/// <reference types="vite/client" />

// frontend/.env içindeki değişkenler. Vite yalnızca VITE_ ile başlayanları tarayıcıya gönderir.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
