USE [ALMIRENE_DX_PLATFORM_DEV];
GO

IF OBJECT_ID(N'dbo.FileAssets', N'U') IS NOT NULL DROP TABLE dbo.FileAssets;
IF OBJECT_ID(N'dbo.PublicInquiries', N'U') IS NOT NULL DROP TABLE dbo.PublicInquiries;
IF OBJECT_ID(N'dbo.SupportTickets', N'U') IS NOT NULL DROP TABLE dbo.SupportTickets;
IF OBJECT_ID(N'dbo.FinanceTransactions', N'U') IS NOT NULL DROP TABLE dbo.FinanceTransactions;
IF OBJECT_ID(N'dbo.WebsiteConfigurations', N'U') IS NOT NULL DROP TABLE dbo.WebsiteConfigurations;
IF OBJECT_ID(N'dbo.Clients', N'U') IS NOT NULL DROP TABLE dbo.Clients;
IF OBJECT_ID(N'dbo.InternalUsers', N'U') IS NOT NULL DROP TABLE dbo.InternalUsers;
GO

CREATE TABLE dbo.InternalUsers (
  InternalUserId INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  DisplayName NVARCHAR(150) NOT NULL,
  Email NVARCHAR(255) NOT NULL,
  PasswordHash VARBINARY(512) NULL,
  PasswordSalt VARBINARY(128) NULL,
  PasswordHashAlgorithm NVARCHAR(50) NULL,
  IsActive BIT NOT NULL CONSTRAINT DF_InternalUsers_IsActive DEFAULT (1),
  LastLoginAt DATETIME2(0) NULL,
  CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_InternalUsers_CreatedAt DEFAULT (SYSUTCDATETIME()),
  ModifiedAt DATETIME2(0) NOT NULL CONSTRAINT DF_InternalUsers_ModifiedAt DEFAULT (SYSUTCDATETIME()),
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT UQ_InternalUsers_Email UNIQUE (Email)
);
GO

CREATE TABLE dbo.Clients (
  ClientId INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  ClientName NVARCHAR(200) NOT NULL,
  Industry NVARCHAR(100) NOT NULL,
  ContactEmail NVARCHAR(255) NOT NULL,
  IsActive BIT NOT NULL CONSTRAINT DF_Clients_IsActive DEFAULT (1),
  CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Clients_CreatedAt DEFAULT (SYSUTCDATETIME()),
  ModifiedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Clients_ModifiedAt DEFAULT (SYSUTCDATETIME()),
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT UQ_Clients_ClientName UNIQUE (ClientName)
);
GO

CREATE TABLE dbo.WebsiteConfigurations (
  WebsiteConfigurationId INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  ConfigurationKey NVARCHAR(100) NOT NULL,
  ConfigurationJson NVARCHAR(MAX) NOT NULL,
  IsActive BIT NOT NULL CONSTRAINT DF_WebsiteConfigurations_IsActive DEFAULT (1),
  CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_WebsiteConfigurations_CreatedAt DEFAULT (SYSUTCDATETIME()),
  ModifiedAt DATETIME2(0) NOT NULL CONSTRAINT DF_WebsiteConfigurations_ModifiedAt DEFAULT (SYSUTCDATETIME()),
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT UQ_WebsiteConfigurations_Key UNIQUE (ConfigurationKey),
  CONSTRAINT CK_WebsiteConfigurations_Json CHECK (ISJSON(ConfigurationJson) = 1)
);
GO

CREATE TABLE dbo.FinanceTransactions (
  FinanceTransactionId BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  ClientId INT NULL,
  RecordedByUserId INT NULL,
  TransactionType NVARCHAR(20) NOT NULL,
  Category NVARCHAR(100) NOT NULL,
  Amount DECIMAL(18,2) NOT NULL,
  TransactionDate DATE NOT NULL,
  ReferenceNo NVARCHAR(50) NOT NULL,
  Description NVARCHAR(500) NOT NULL,
  CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_FinanceTransactions_CreatedAt DEFAULT (SYSUTCDATETIME()),
  ModifiedAt DATETIME2(0) NOT NULL CONSTRAINT DF_FinanceTransactions_ModifiedAt DEFAULT (SYSUTCDATETIME()),
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT CK_FinanceTransactions_Type CHECK (TransactionType IN ('INCOME', 'EXPENSE')),
  CONSTRAINT CK_FinanceTransactions_Amount CHECK (Amount > 0),
  CONSTRAINT FK_FinanceTransactions_Client FOREIGN KEY (ClientId) REFERENCES dbo.Clients (ClientId),
  CONSTRAINT FK_FinanceTransactions_InternalUser FOREIGN KEY (RecordedByUserId) REFERENCES dbo.InternalUsers (InternalUserId)
);
GO

CREATE TABLE dbo.SupportTickets (
  SupportTicketId BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  TicketNumber NVARCHAR(20) NOT NULL,
  ClientId INT NOT NULL,
  OwnerUserId INT NULL,
  Subject NVARCHAR(200) NOT NULL,
  Description NVARCHAR(MAX) NOT NULL,
  Priority NVARCHAR(20) NOT NULL,
  Status NVARCHAR(30) NOT NULL,
  ContactEmail NVARCHAR(255) NOT NULL,
  OpenedAt DATETIME2(0) NOT NULL,
  ClosedAt DATETIME2(0) NULL,
  CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_SupportTickets_CreatedAt DEFAULT (SYSUTCDATETIME()),
  ModifiedAt DATETIME2(0) NOT NULL CONSTRAINT DF_SupportTickets_ModifiedAt DEFAULT (SYSUTCDATETIME()),
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT UQ_SupportTickets_TicketNumber UNIQUE (TicketNumber),
  CONSTRAINT CK_SupportTickets_Priority CHECK (Priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  CONSTRAINT CK_SupportTickets_Status CHECK (Status IN ('NEW', 'IN_PROGRESS', 'WAITING_CLIENT', 'RESOLVED', 'CLOSED')),
  CONSTRAINT FK_SupportTickets_Client FOREIGN KEY (ClientId) REFERENCES dbo.Clients (ClientId),
  CONSTRAINT FK_SupportTickets_Owner FOREIGN KEY (OwnerUserId) REFERENCES dbo.InternalUsers (InternalUserId)
);
GO

CREATE TABLE dbo.PublicInquiries (
  PublicInquiryId BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  SourcePage NVARCHAR(30) NOT NULL,
  InquiryType NVARCHAR(20) NOT NULL,
  FullName NVARCHAR(150) NOT NULL,
  Email NVARCHAR(255) NOT NULL,
  Organization NVARCHAR(200) NULL,
  Phone NVARCHAR(50) NULL,
  Message NVARCHAR(MAX) NOT NULL,
  Status NVARCHAR(20) NOT NULL CONSTRAINT DF_PublicInquiries_Status DEFAULT ('NEW'),
  SubmittedAt DATETIME2(0) NOT NULL CONSTRAINT DF_PublicInquiries_SubmittedAt DEFAULT (SYSUTCDATETIME()),
  RepliedAt DATETIME2(0) NULL,
  Notes NVARCHAR(500) NULL,
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT CK_PublicInquiries_SourcePage CHECK (SourcePage IN ('LANDING', 'SCHOOL_SHOWCASE')),
  CONSTRAINT CK_PublicInquiries_Type CHECK (InquiryType IN ('PRODUCT', 'CUSTOM', 'DEMO', 'GENERAL')),
  CONSTRAINT CK_PublicInquiries_Status CHECK (Status IN ('NEW', 'REVIEWED', 'REPLIED', 'ARCHIVED'))
);
GO

CREATE TABLE dbo.FileAssets (
  FileAssetId BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  ModuleName NVARCHAR(100) NOT NULL,
  ReferenceId BIGINT NULL,
  OriginalFileName NVARCHAR(255) NOT NULL,
  StoredFileName NVARCHAR(255) NOT NULL,
  RelativePath NVARCHAR(400) NOT NULL,
  ContentType NVARCHAR(100) NOT NULL,
  StorageProvider NVARCHAR(50) NOT NULL CONSTRAINT DF_FileAssets_StorageProvider DEFAULT ('LOCAL_FOLDER'),
  UploadedByUserId INT NULL,
  UploadedAt DATETIME2(0) NOT NULL CONSTRAINT DF_FileAssets_UploadedAt DEFAULT (SYSUTCDATETIME()),
  RowVersion ROWVERSION NOT NULL,
  CONSTRAINT FK_FileAssets_InternalUser FOREIGN KEY (UploadedByUserId) REFERENCES dbo.InternalUsers (InternalUserId)
);
GO

CREATE INDEX IX_FinanceTransactions_TransactionDate ON dbo.FinanceTransactions (TransactionDate DESC);
CREATE INDEX IX_FinanceTransactions_ClientId ON dbo.FinanceTransactions (ClientId);
CREATE INDEX IX_SupportTickets_Status ON dbo.SupportTickets (Status, OpenedAt DESC);
CREATE INDEX IX_PublicInquiries_Status ON dbo.PublicInquiries (Status, SubmittedAt DESC);
GO
