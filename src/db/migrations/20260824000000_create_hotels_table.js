/**
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  await knex.schema.createTable('hotels', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('city').notNullable();
    table.integer('star_rating').notNullable();
    table.boolean('active').notNullable().defaultTo(true);
    table.timestamps(true, true);
  });
}

/**
 * @param {import('knex').Knex} knex
 */
export async function down(knex) {
  await knex.schema.dropTable('hotels');
}
