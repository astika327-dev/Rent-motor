-- =====================================================
-- MIGRATION SCRIPT: Add Blockchain Audit Trail Tables
-- =====================================================
-- Run this script on your Turso database to add the
-- BookingLog table and bookingRef column to Rental
--
-- Instructions:
-- 1. Install Turso CLI: curl -sSfL https://get.tur.so/install.sh | bash
-- 2. Login: turso auth login
-- 3. Run: turso db shell <your-database-name> < prisma/migrations/add_blockchain_audit.sql
-- =====================================================

-- Step 1: Add bookingRef column to Rental table
ALTER TABLE Rental ADD COLUMN bookingRef TEXT UNIQUE;

-- Step 2: Create BookingLog table for audit trail
CREATE TABLE IF NOT EXISTS BookingLog (
    id TEXT PRIMARY KEY,
    rentalId TEXT NOT NULL,
    bookingRef TEXT NOT NULL,
    action TEXT NOT NULL,
    previousHash TEXT NOT NULL,
    currentHash TEXT NOT NULL,
    dataSnapshot TEXT NOT NULL,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    txHash TEXT,
    blockNumber INTEGER,
    anchoredAt DATETIME,
    
    FOREIGN KEY (rentalId) REFERENCES Rental(id)
);

-- Step 3: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookinglog_rentalid ON BookingLog(rentalId);
CREATE INDEX IF NOT EXISTS idx_bookinglog_bookingref ON BookingLog(bookingRef);
CREATE INDEX IF NOT EXISTS idx_bookinglog_currenthash ON BookingLog(currentHash);

-- Step 4: Verify the migration
SELECT 'Migration completed successfully!' as status;
SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;
