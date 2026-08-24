/**
 * @typedef {Object} Env
 * @property {number} port
 * @property {string} databaseUrl
 * @property {'development' | 'production' | 'test'} nodeEnv
 */

/**
 * Application configuration, sourced from environment variables.
 *
 * @type {Env}
 */
export const env = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://hotel:hotel@localhost:5432/hotel',
  nodeEnv: /** @type {Env['nodeEnv']} */ (process.env.NODE_ENV ?? 'development'),
};
