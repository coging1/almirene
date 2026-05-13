USE [ALMIRENE_DX_PLATFORM_DEV];
GO

IF OBJECT_ID(N'dbo.vwDashboardSummary', N'V') IS NOT NULL DROP VIEW dbo.vwDashboardSummary;
GO

CREATE VIEW dbo.vwDashboardSummary
AS
SELECT
  TotalIncome = SUM(CASE WHEN TransactionType = 'INCOME' THEN Amount ELSE 0 END),
  TotalExpenses = SUM(CASE WHEN TransactionType = 'EXPENSE' THEN Amount ELSE 0 END),
  NetTotal = SUM(CASE WHEN TransactionType = 'INCOME' THEN Amount ELSE -Amount END),
  OpenTicketCount = (SELECT COUNT(*) FROM dbo.SupportTickets WHERE Status NOT IN ('RESOLVED', 'CLOSED')),
  NewInquiryCount = (SELECT COUNT(*) FROM dbo.PublicInquiries WHERE Status = 'NEW')
FROM dbo.FinanceTransactions;
GO

IF OBJECT_ID(N'dbo.vwMonthlyFinanceSummary', N'V') IS NOT NULL DROP VIEW dbo.vwMonthlyFinanceSummary;
GO

CREATE VIEW dbo.vwMonthlyFinanceSummary
AS
SELECT
  [YearMonth] = CONVERT(CHAR(7), TransactionDate, 120),
  TotalIncome = SUM(CASE WHEN TransactionType = 'INCOME' THEN Amount ELSE 0 END),
  TotalExpenses = SUM(CASE WHEN TransactionType = 'EXPENSE' THEN Amount ELSE 0 END),
  NetTotal = SUM(CASE WHEN TransactionType = 'INCOME' THEN Amount ELSE -Amount END)
FROM dbo.FinanceTransactions
GROUP BY CONVERT(CHAR(7), TransactionDate, 120);
GO
