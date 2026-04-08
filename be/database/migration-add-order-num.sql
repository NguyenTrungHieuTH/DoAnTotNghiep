-- Migration: Add order_num column to check_ins table
-- This adds support for daily sequential order numbers

-- Add order_num column if it doesn't exist
IF NOT EXISTS (
  SELECT * FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_NAME = 'check_ins' AND COLUMN_NAME = 'order_num'
)
BEGIN
  ALTER TABLE check_ins
  ADD order_num NVARCHAR(50) NULL;
  
  PRINT 'Column order_num added to check_ins table successfully.';
END
ELSE
BEGIN
  PRINT 'Column order_num already exists in check_ins table. Migration skipped.';
END

-- Create index on order_num for faster lookups
IF NOT EXISTS (
  SELECT * FROM sys.indexes 
  WHERE object_id = OBJECT_ID('check_ins') AND name = 'IX_check_ins_order_num'
)
BEGIN
  CREATE INDEX IX_check_ins_order_num ON check_ins(order_num);
  PRINT 'Index IX_check_ins_order_num created successfully.';
END
