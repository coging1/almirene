import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  name: 'development',
  production: false,
  appName: 'ALMIRENE DX Platform',
  apiBaseUrl: 'http://localhost:5000/api',
  storageBaseUrl: '/assets/uploads',
  useMockAuth: true,
  useMockData: true,
  sessionTimeoutMinutes: 720,
  mockAuth: {
    email: 'internal@almirenedx.com',
    displayName: 'ALMIRENE DX Internal',
    credentialDigest: 'c2b655fe',
    salt: 'almirene-dx-mock-auth',
  },
  azure: {
    tenantId: '',
    storageAccountName: '',
    storageContainerName: 'almirene-files-dev',
    cdnBaseUrl: '',
  },
  features: {
    internalPortal: true,
    editablePublicPages: true,
  },
};
