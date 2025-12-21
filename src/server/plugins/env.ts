// Plugin untuk load environment variables dari .env file
import { config } from 'dotenv'
import { resolve } from 'path'
import { defineNitroPlugin } from 'nitropack/runtime'

export default defineNitroPlugin(() => {
  // Load .env file dari root project
  config({ path: resolve(process.cwd(), '.env') })
  
  console.log('[env plugin] Environment loaded')
  console.log('[env plugin] TURSO_DATABASE_URL:', process.env.TURSO_DATABASE_URL ? 'SET' : 'NOT SET')
})
