import 'reflect-metadata'
import { DataSource, DataSourceOptions } from 'typeorm'
import { SeederOptions } from 'typeorm-extension'

const dev = process.env.NODE_ENV == 'development'
const options: DataSourceOptions & SeederOptions = {
  type: 'sqlite',
  database: process.env.DB_NAME || 'database.sqlite',
  synchronize: dev, //set true if entities changed
  logging: dev, //log during dev
  entities: [__dirname + '/database/entities/*{.js,.ts}'],
  seeds: [__dirname + '/database/seeding/seeds/*{.ts}'],
  migrations: [],
  subscribers: []
}

export const source = new DataSource(options)
