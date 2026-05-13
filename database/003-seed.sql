USE [ALMIRENE_DX_PLATFORM_DEV];
GO

INSERT INTO dbo.InternalUsers (DisplayName, Email, PasswordHash, PasswordSalt, PasswordHashAlgorithm)
VALUES
  (N'ALMIRENE DX Internal', N'internal@almirenedx.com', NULL, NULL, N'PBKDF2-SHA256');
GO

INSERT INTO dbo.Clients (ClientName, Industry, ContactEmail)
VALUES
  (N'St. Meridian College', N'Education', N'registrar@stmeridian.edu'),
  (N'Northfield Private School', N'Education', N'finance@northfield.edu'),
  (N'Bright Oak School', N'Education', N'ict@brightoak.edu'),
  (N'Lakeside Academy', N'Education', N'accounting@lakeside.edu');
GO

DECLARE @InternalUserId INT = (SELECT TOP (1) InternalUserId FROM dbo.InternalUsers WHERE Email = N'internal@almirenedx.com');
DECLARE @StMeridianId INT = (SELECT ClientId FROM dbo.Clients WHERE ClientName = N'St. Meridian College');
DECLARE @NorthfieldId INT = (SELECT ClientId FROM dbo.Clients WHERE ClientName = N'Northfield Private School');
DECLARE @BrightOakId INT = (SELECT ClientId FROM dbo.Clients WHERE ClientName = N'Bright Oak School');
DECLARE @LakesideId INT = (SELECT ClientId FROM dbo.Clients WHERE ClientName = N'Lakeside Academy');

INSERT INTO dbo.FinanceTransactions (ClientId, RecordedByUserId, TransactionType, Category, Amount, TransactionDate, ReferenceNo, Description)
VALUES
  (@StMeridianId, @InternalUserId, N'INCOME', N'Project Milestone', 60000.00, '2026-04-17', N'ALM-SMC-001', N'Discovery and workflow-mapping milestone for school management rollout.'),
  (@NorthfieldId, @InternalUserId, N'INCOME', N'Design Sprint', 45000.00, '2026-04-09', N'ALM-NPS-007', N'Landing page and internal workflow design sprint.'),
  (@BrightOakId, @InternalUserId, N'INCOME', N'Prototype Review', 18000.00, '2026-04-02', N'ALM-BOS-003', N'Prototype review and requirement refinement session.'),
  (NULL, @InternalUserId, N'EXPENSE', N'Software', 3200.00, '2026-04-14', N'EXP-2026-011', N'Design, planning, and developer tooling subscriptions.'),
  (NULL, @InternalUserId, N'EXPENSE', N'Operations', 1500.00, '2026-04-06', N'EXP-2026-008', N'Administrative and communication expenses.'),
  (NULL, @InternalUserId, N'EXPENSE', N'Research', 8900.00, '2026-03-29', N'EXP-2026-004', N'Private school workflow interviews and process documentation.');
GO

INSERT INTO dbo.SupportTickets (TicketNumber, ClientId, OwnerUserId, Subject, Description, Priority, Status, ContactEmail, OpenedAt, ClosedAt)
VALUES
  (N'ALM-0001', @StMeridianId, @InternalUserId, N'Enrollment workflow adjustment', N'Client requested a revised approval flow for walk-in and online enrollment.', N'HIGH', N'IN_PROGRESS', N'registrar@stmeridian.edu', '2026-04-18T09:15:00', NULL),
  (N'ALM-0002', @NorthfieldId, @InternalUserId, N'Finance report export format', N'Client needs a monthly PDF and Excel-friendly format for collections reporting.', N'MEDIUM', N'WAITING_CLIENT', N'finance@northfield.edu', '2026-04-15T14:20:00', NULL),
  (N'ALM-0003', @BrightOakId, @InternalUserId, N'Class adviser permissions', N'Clarify if advisers can update attendance after cutoff with an approval trail.', N'LOW', N'NEW', N'ict@brightoak.edu', '2026-04-20T08:05:00', NULL),
  (N'ALM-0004', @LakesideId, @InternalUserId, N'Billing reminders completed', N'Reminder scheduling enhancement has been delivered and validated.', N'MEDIUM', N'RESOLVED', N'accounting@lakeside.edu', '2026-04-08T10:45:00', '2026-04-11T17:00:00');
GO

INSERT INTO dbo.PublicInquiries (SourcePage, InquiryType, FullName, Email, Organization, Phone, Message, Status, SubmittedAt)
VALUES
  (N'LANDING', N'CUSTOM', N'Patricia Ramos', N'patricia.ramos@example.com', N'Ramos Learning Center', N'+63 917 000 0001', N'We need a customized workflow for enrollment, cashiering, and parent notifications.', N'REVIEWED', '2026-04-12T13:30:00'),
  (N'SCHOOL_SHOWCASE', N'DEMO', N'Leo Mendoza', N'leo.mendoza@example.com', N'Harbor Ridge Academy', N'+63 917 000 0002', N'Interested in a demo for registrar, accounting, and school admin modules.', N'NEW', '2026-04-19T11:05:00');
GO

INSERT INTO dbo.WebsiteConfigurations (ConfigurationKey, ConfigurationJson)
VALUES
  (
    N'LANDING_PAGE',
    N'{
      "brand": {
        "companyName": "ALMIRENE DX",
        "motto": "Human-Centered. Tech-Driven.",
        "email": "inquire.almirenedx@gmail.com"
      },
      "landing": {
        "heroTitle": "Dynamic systems built for real people and real workflows.",
        "heroSubtitle": "We create focused SaaS solutions and customized systems for specific clients.",
        "contactTitle": "Interested in one of our existing products?"
      }
    }'
  ),
  (
    N'SCHOOL_SHOWCASE',
    N'{
      "schoolShowcase": {
        "heroTitle": "Dynamic School Management System",
        "heroBadges": ["Private School Ready", "Cloud-Based", "Role-Based Access"],
        "contactTitle": "Let''s talk about your school''s workflow"
      }
    }'
  );
GO

INSERT INTO dbo.FileAssets (ModuleName, ReferenceId, OriginalFileName, StoredFileName, RelativePath, ContentType, StorageProvider, UploadedByUserId)
VALUES
  (N'BRAND', NULL, N'logo-horizontal-dark.png', N'logo-horizontal-dark.png', N'assets/brand/logo-horizontal-dark.png', N'image/png', N'LOCAL_FOLDER', @InternalUserId),
  (N'SCHOOLS', NULL, N'school-1.svg', N'school-1.svg', N'assets/schools/school-1.svg', N'image/svg+xml', N'LOCAL_FOLDER', @InternalUserId);
GO
