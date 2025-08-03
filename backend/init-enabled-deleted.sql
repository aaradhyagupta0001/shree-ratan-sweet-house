-- 2025-08-03: Add enabled and deleted columns to items table for soft delete and enable/disable support
ALTER TABLE items
ADD COLUMN IF NOT EXISTS enabled BOOLEAN DEFAULT true;
ALTER TABLE items
ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT false;

-- Backfill for existing rows
UPDATE items SET enabled = true WHERE enabled IS NULL;
UPDATE items SET deleted = false WHERE deleted IS NULL;
