import * as hotelRepository from '../repositories/hotel-repository.js';

/**
 * @typedef {import('../../types/models.js').Hotel} Hotel
 * @typedef {import('../../types/models.js').CreateHotelInput} CreateHotelInput
 */

/**
 * List all active hotels.
 *
 * @returns {Promise<Hotel[]>}
 */
export async function listActiveHotels() {
  return hotelRepository.findActiveHotels();
}

/**
 * Get a single hotel by ID.
 *
 * @param {number} id
 * @returns {Promise<Hotel | undefined>}
 */
export async function getHotel(id) {
  return hotelRepository.findHotelById(id);
}

/**
 * Register a new hotel.
 *
 * @param {CreateHotelInput} input
 * @returns {Promise<Hotel>}
 */
export async function registerHotel(input) {
  return hotelRepository.createHotel(input);
}
