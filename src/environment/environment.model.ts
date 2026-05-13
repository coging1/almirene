export interface MockAuthConfig {
  email: string;
  displayName: string;
  credentialDigest: string;
  salt: string;
}

export interface AppEnvironment {
  name: 'development' | 'qat' | 'production';
  production: boolean;
  appName: string;
  apiBaseUrl: string;
  storageBaseUrl: string;
  useMockAuth: boolean;
  useMockData: boolean;
  sessionTimeoutMinutes: number;
  mockAuth: MockAuthConfig | null;
  azure: {
    tenantId: string;
    storageAccountName: string;
    storageContainerName: string;
    cdnBaseUrl: string;
  };
  features: {
    internalPortal: boolean;
    editablePublicPages: boolean;
  };
}
