# Database Migration Script - Production Indexes

## Overview
This script adds essential indexes to improve query performance on frequently accessed fields.

## SQL Queries to Run on Production Database

Execute these queries directly on your MySQL database to add the recommended indexes:

```sql
-- Add indexes to booking table for better query performance
ALTER TABLE booking ADD INDEX idx_booking_email (email);
ALTER TABLE booking ADD INDEX idx_booking_status (status);
ALTER TABLE booking ADD INDEX idx_booking_createdAt (createdAt);

-- Add indexes to users table
ALTER TABLE users ADD INDEX idx_users_email (email);
ALTER TABLE users ADD INDEX idx_users_role (role);
ALTER TABLE users ADD INDEX idx_users_createdAt (createdAt);
ALTER TABLE users ADD INDEX idx_users_lastLogin (lastLogin);
```

## Important Notes

1. **Run these queries on your production database** using a database management tool like:
   - MySQL Workbench
   - phpMyAdmin
   - AWS RDS console
   - Or via CLI: `mysql -u [username] -p [database_name] < migration.sql`

2. **Minimal Downtime**: These ALTER operations typically lock the table briefly. Consider running during off-peak hours.

3. **Backup First**: Always backup your database before making schema changes.

## Alternative: Using Prisma for New Deployments

For future deployments or development environments, Prisma Migrations are configured. The schema has been updated in `prisma/schema.prisma` with these indexes. To apply them in a managed environment:

```bash
npx prisma migrate deploy
```

## Index Explanation

| Table | Index | Fields | Purpose |
|-------|-------|--------|---------|
| booking | idx_booking_email | email | Fast lookup by passenger email |
| booking | idx_booking_status | status | Quick filtering by booking status |
| booking | idx_booking_createdAt | createdAt | Date range queries for reports |
| users | idx_users_email | email | Login and user lookup |
| users | idx_users_role | role | Admin queries to filter by role |
| users | idx_users_createdAt | createdAt | User analytics by registration date |
| users | idx_users_lastLogin | lastLogin | Activity tracking queries |

## Verification

After running the migration, verify indexes were created:

```sql
-- Check indexes on booking table
SHOW INDEX FROM booking;

-- Check indexes on users table
SHOW INDEX FROM users;
```
