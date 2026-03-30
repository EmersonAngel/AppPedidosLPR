type RuntimeAppConfig = {
  catalogApiUrl?: string;
  orderApiUrl?: string;
};

declare global {
  interface Window {
    __appConfig?: RuntimeAppConfig;
  }
}

function normalizeBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  return value.endsWith('/') ? value.slice(0, -1) : value;
}

const runtimeConfig =
  typeof window !== 'undefined' && window.__appConfig ? window.__appConfig : {};

export const appConfig = {
  catalogApiUrl: normalizeBaseUrl(runtimeConfig.catalogApiUrl) || '/api/catalog',
  orderApiUrl: normalizeBaseUrl(runtimeConfig.orderApiUrl) || '/api/orders'
};
