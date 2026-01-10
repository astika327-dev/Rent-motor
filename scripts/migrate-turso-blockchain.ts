/**
 * Migration Script: Add Blockchain Audit Trail to Turso Database
 * 
 * Usage: npx tsx scripts/migrate-turso-blockchain.ts
 */

import { createClient } from '@libsql/client'
import { config } from 'dotenv'
import { resolve } from 'path'

// Load environment variables
config({ path: resolve(process.cwd(), '.env') })

const TURSO_URL = process.env.TURSO_DATABASE_URL
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN

if (!TURSO_URL || !TURSO_TOKEN) {
  console.error('❌ Error: TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set in .env')
  process.exit(1)
}

const client = createClient({
  url: TURSO_URL,
  authToken: TURSO_TOKEN,
})

async function migrate() {
  console.log('🚀 Starting Turso database migration...')
  console.log(`📍 Database: ${TURSO_URL}`)
  console.log('')

  try {
    // Step 1: Check if bookingRef column already exists in Rental
    console.log('Step 1: Checking existing schema...')
    const tableInfo = await client.execute("PRAGMA table_info(Rental)")
    const hasBookingRef = tableInfo.rows.some((row: any) => row.name === 'bookingRef')
    
    if (hasBookingRef) {
      console.log('  ✅ bookingRef column already exists in Rental table')
    } else {
      console.log('  📝 Adding bookingRef column to Rental table...')
      // SQLite can't add UNIQUE column directly if table has data
      // Add column first without UNIQUE, then create unique index
      await client.execute('ALTER TABLE Rental ADD COLUMN bookingRef TEXT')
      console.log('  ✅ bookingRef column added')
      
      // Create unique index for bookingRef
      console.log('  📝 Creating unique index for bookingRef...')
      await client.execute('CREATE UNIQUE INDEX IF NOT EXISTS idx_rental_bookingref ON Rental(bookingRef)')
      console.log('  ✅ Unique index created')
    }

    // Step 2: Check if BookingLog table exists
    console.log('\nStep 2: Creating BookingLog table...')
    const tables = await client.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='BookingLog'")
    
    if (tables.rows.length > 0) {
      console.log('  ✅ BookingLog table already exists')
    } else {
      await client.execute(`
        CREATE TABLE BookingLog (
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
        )
      `)
      console.log('  ✅ BookingLog table created')
    }

    // Step 3: Create indexes
    console.log('\nStep 3: Creating indexes...')
    
    const indexes = [
      { name: 'idx_bookinglog_rentalid', sql: 'CREATE INDEX IF NOT EXISTS idx_bookinglog_rentalid ON BookingLog(rentalId)' },
      { name: 'idx_bookinglog_bookingref', sql: 'CREATE INDEX IF NOT EXISTS idx_bookinglog_bookingref ON BookingLog(bookingRef)' },
      { name: 'idx_bookinglog_currenthash', sql: 'CREATE INDEX IF NOT EXISTS idx_bookinglog_currenthash ON BookingLog(currentHash)' },
    ]

    for (const index of indexes) {
      await client.execute(index.sql)
      console.log(`  ✅ Index ${index.name} created/verified`)
    }

    // Step 4: Verify migration
    console.log('\nStep 4: Verifying migration...')
    
    const rentalColumns = await client.execute("PRAGMA table_info(Rental)")
    console.log('\n  Rental table columns:')
    rentalColumns.rows.forEach((row: any) => {
      console.log(`    - ${row.name} (${row.type})`)
    })

    const logColumns = await client.execute("PRAGMA table_info(BookingLog)")
    console.log('\n  BookingLog table columns:')
    logColumns.rows.forEach((row: any) => {
      console.log(`    - ${row.name} (${row.type})`)
    })

    // Show rental count
    const rentalCount = await client.execute("SELECT COUNT(*) as count FROM Rental")
    console.log(`\n  📊 Current rentals in database: ${rentalCount.rows[0].count}`)

    console.log('\n✅ Migration completed successfully!')
    console.log('\n📋 Next steps:')
    console.log('  1. Restart your Nuxt dev server')
    console.log('  2. Run: npx prisma generate')
    console.log('  3. Test the booking flow at /booking')
    console.log('  4. Check audit trail at /audit')

  } catch (error) {
    console.error('\n❌ Migration failed:', error)
    process.exit(1)
  } finally {
    client.close()
  }
}

migrate()
