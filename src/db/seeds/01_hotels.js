/**
 * @param {import('knex').Knex} knex
 */
export async function seed(knex) {
  await knex('hotels').del();
  await knex('hotels').insert([
    { name: 'Grand Palace', city: 'Bangkok', star_rating: 5, active: true },
    { name: 'Riverside Inn', city: 'Chiang Mai', star_rating: 3, active: true },
  ]);
}
