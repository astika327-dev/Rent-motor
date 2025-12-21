// Script untuk membuat tabel di Turso database
import 'dotenv/config'
import { createClient } from '@libsql/client'

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
})

async function createTables() {
  console.log('Connecting to Turso database...')
  console.log('URL:', process.env.TURSO_DATABASE_URL)
  
  try {
    // Drop existing tables first
    await client.execute('DROP TABLE IF EXISTS Rental')
    await client.execute('DROP TABLE IF EXISTS Bike')
    console.log('✓ Dropped existing tables')

    // Create Bike table - use TEXT for dates, Prisma will handle conversion
    await client.execute(`
      CREATE TABLE Bike (
        id TEXT PRIMARY KEY,
        model TEXT NOT NULL,
        category TEXT NOT NULL,
        plateNumber TEXT UNIQUE NOT NULL,
        pricePerDay INTEGER NOT NULL,
        status TEXT DEFAULT 'AVAILABLE',
        imageUrl TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `)
    console.log('✓ Bike table created')

    // Create Rental table
    await client.execute(`
      CREATE TABLE Rental (
        id TEXT PRIMARY KEY,
        userName TEXT NOT NULL,
        userContact TEXT NOT NULL,
        startDate TEXT NOT NULL,
        endDate TEXT NOT NULL,
        totalCost INTEGER NOT NULL,
        status TEXT DEFAULT 'ACTIVE',
        documentUrl TEXT,
        bikeId TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        FOREIGN KEY (bikeId) REFERENCES Bike(id)
      )
    `)
    console.log('✓ Rental table created')

    // Insert seed data with ISO8601 format
    const now = new Date().toISOString()
    const bikes = [
      { 
        id: 'bike1', 
        model: 'Yamaha NMAX', 
        category: 'Matic Premium', 
        plateNumber: 'DK 1234 AB', 
        pricePerDay: 150000,
        imageUrl: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=400&q=80'
      },
      { 
        id: 'bike2', 
        model: 'Honda PCX', 
        category: 'Matic Premium', 
        plateNumber: 'DK 5678 CD', 
        pricePerDay: 175000,
        imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'
      },
      { 
        id: 'bike3', 
        model: 'Honda Scoopy', 
        category: 'Matic', 
        plateNumber: 'DK 9012 EF', 
        pricePerDay: 100000,
        imageUrl: 'https://images.unsplash.com/photo-1571188654248-7a89213915f7?w=400&q=80'
      },
      { 
        id: 'bike4', 
        model: 'Honda Vario', 
        category: 'Matic', 
        plateNumber: 'DK 3456 GH', 
        pricePerDay: 120000,
        imageUrl: 'https://images.unsplash.com/photo-1622185135505-2d795003994a?w=400&q=80'
      },
      { 
        id: 'bike5', 
        model: 'Yamaha Filano', 
        category: 'Matic Classic', 
        plateNumber: 'DK 7890 IJ', 
        pricePerDay: 130000,
        imageUrl: 'https://images.unsplash.com/photo-1604357209793-fca5dca89f97?w=400&q=80'
      },
    ]

    for (const bike of bikes) {
      await client.execute({
        sql: `INSERT INTO Bike (id, model, category, plateNumber, pricePerDay, status, imageUrl, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, 'AVAILABLE', ?, ?, ?)`,
        args: [bike.id, bike.model, bike.category, bike.plateNumber, bike.pricePerDay, bike.imageUrl, now, now]
      })
    }
    console.log('✓ Seed data inserted with ISO8601 format')

    // Verify
    const result = await client.execute('SELECT * FROM Bike')
    console.log('Bikes in database:', result.rows)

    console.log('\n✅ Database setup complete!')
  } catch (error) {
    console.error('Error:', error)
  }
}

createTables()

