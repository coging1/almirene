# Database scripts

SQL Server / Azure SQL-ready scripts for the ALMIRENE DX public + internal portal.

## Suggested execution order

1. `001-create-database.sql`
2. `002-schema.sql`
3. `003-seed.sql`
4. `004-views.sql`

## Notes

- These scripts target **MSSQL / Azure SQL** syntax.
- `WebsiteConfigurations` is intentionally JSON-based so landing and showcase content can evolve without heavy schema changes.
- `PasswordHash` fields are left nullable in the seed script on purpose. Authentication should be created through a proper backend identity flow, not by storing plaintext or weak hashes in SQL scripts.
- Files are represented through `FileAssets` metadata. In production, store files in Azure Storage and persist only URLs/metadata in the database.
