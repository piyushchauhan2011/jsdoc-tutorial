import db from '../db/knex.js';

/**
 * @typedef {import('../../types/models.js').Hotel} Hotel
 * @typedef {import('../../types/models.js').HotelRow} HotelRow
 * @typedef {import('../../types/models.js').CreateHotelInput} CreateHotelInput
 */

/**
 * @param {HotelRow} row
 * @returns {Hotel}
 */
function toHotel(row) {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    starRating: row.star_rating,
    active: row.active,
  };
}

/**
 * Find all active hotels.
 *
 * @returns {Promise<Hotel[]>}
 */
export async function findActiveHotels() {
  const rows = await db('hotels').select('*').where('active', true);
  return rows.map(toHotel);
}

/**
 * Find a hotel by its ID.
 *
 * @param {number} id
 * @returns {Promise<Hotel | undefined>}
 */
export async function findHotelById(id) {
  const row = await db('hotels').where('id', id).first();
  return row ? toHotel(row) : undefined;
}

/**
 * Create a new hotel.
 *
 * @param {CreateHotelInput} input
 * @returns {Promise<Hotel>}
 */
export async function createHotel(input) {
  const [row] = await db('hotels')
    .insert({ name: input.name, city: input.city, star_rating: input.starRating })
    .returning('*');
  return toHotel(row);
}
