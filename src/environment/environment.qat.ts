import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  name: 'qat',
  production: false,
  appName: 'ALMIRENE DX Platform',
  apiBaseUrl: 'https://qat-api.example.com/api',
  storageBaseUrl: 'https://qatstorage.example.com/public',
  useMockAuth: true,
  useMockData: true,
  sessionTimeoutMinutes: 480,
  mockAuth: {
    email: 'internal@almirenedx.com',
    displayName: 'ALMIRENE DX Internal',
    credentialDigest: 'c2b655fe',
    salt: 'almirene-dx-mock-auth',
  },
  azure: {
    tenantId: '',
    storageAccountName: 'qatstorage',
    storageContainerName: 'almirene-files-qat',
    cdnBaseUrl: '',
  },
  features: {
    internalPortal: true,
    editablePublicPages: true,
  },
};
