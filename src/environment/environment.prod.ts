import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  name: 'production',
  production: true,
  appName: 'ALMIRENE DX Platform',
  apiBaseUrl: 'https://api.example.com/api',
  storageBaseUrl: 'https://cdn.example.com/almirene',
  useMockAuth: false,
  useMockData: false,
  sessionTimeoutMinutes: 240,
  mockAuth: null,
  azure: {
    tenantId: '',
    storageAccountName: 'prodstorage',
    storageContainerName: 'almirene-files-prod',
    cdnBaseUrl: 'https://cdn.example.com/almirene',
  },
  features: {
    internalPortal: true,
    editablePublicPages: true,
  },
};
