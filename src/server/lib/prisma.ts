// Load environment variables FIRST before any other imports
import { config } from 'dotenv'
import { resolve } from 'path'
config({ path: resolve(process.cwd(), '.env') })

import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

const prismaClientSingleton = () => {
  console.log('[prisma] Initializing Prisma Client...')
  console.log('[prisma] TURSO_DATABASE_URL:', process.env.TURSO_DATABASE_URL ? 'SET' : 'NOT SET')
  
  // Cek apakah menggunakan Turso (production) atau SQLite lokal (development)
  if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
    console.log('[prisma] Using Turso database')
    
    // Sesuai dokumentasi Turso: PrismaLibSQL menerima config object langsung
    const adapter = new PrismaLibSql({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    })
    
    return new PrismaClient({ adapter })
  }
  
  // Fallback ke SQLite lokal untuk development
  console.log('[prisma] Using SQLite local database')
  const dbPath = resolve(process.cwd(), 'prisma', 'dev.db')
  const databaseUrl = `file:${dbPath}`
  
  return new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl
      }
    }
  })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma

