import 'dotenv/config';

/**
 * @type {import('knex').Knex.Config}
 */
const baseConfig = {
  client: 'pg',
  connection: process.env.DATABASE_URL ?? 'postgres://hotel:hotel@localhost:5432/hotel',
  migrations: {
    directory: './src/db/migrations',
  },
  seeds: {
    directory: './src/db/seeds',
  },
};

/**
 * @type {Record<string, import('knex').Knex.Config>}
 */
const config = {
  development: baseConfig,

  test: {
    ...baseConfig,
    connection: process.env.DATABASE_URL ?? 'postgres://hotel:hotel@localhost:5432/hotel_test',
  },

  production: {
    ...baseConfig,
    pool: { min: 2, max: 10 },
  },
};

export default config;
