import { sequelize, syncDatabase } from './connection'
import { config } from '../config'

async function migrate() {
  try {
    console.log('Connecting to database...')
    await sequelize.authenticate()
    console.log('Database connection established')

    console.log('Running migrations...')
    await syncDatabase(config.nodeEnv === 'development')
    console.log('Migrations completed successfully')

    process.exit(0)
  } catch (error) {
    console.error('Migration failed:', error)
    process.exit(1)
  }
}

migrate()