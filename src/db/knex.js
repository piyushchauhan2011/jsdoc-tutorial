import knex from 'knex';

import knexConfig from '../../knexfile.js';
import { env } from '../config/env.js';

/**
 * Shared Knex query builder instance, configured for the current environment.
 *
 * @type {import('knex').Knex}
 */
const db = knex(knexConfig[env.nodeEnv] ?? knexConfig.development);

export default db;
