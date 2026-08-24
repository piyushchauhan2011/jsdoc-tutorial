import * as hotelService from '../services/hotel-service.js';

/**
 * @typedef {import('../../types/models.js').CreateHotelInput} CreateHotelInput
 */

/**
 * GET /hotels
 *
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export async function listHotels(_req, res) {
  const hotels = await hotelService.listActiveHotels();
  res.json({ hotels });
}

/**
 * GET /hotels/:id
 *
 * @param {import('express').Request<{ id: string }>} req
 * @param {import('express').Response} res
 */
export async function getHotel(req, res) {
  const id = Number(req.params.id);
  const hotel = await hotelService.getHotel(id);

  if (!hotel) {
    res.status(404).json({ error: 'Hotel not found' });
    return;
  }

  res.json(hotel);
}

/**
 * POST /hotels
 *
 * @param {import('express').Request<{}, {}, CreateHotelInput>} req
 * @param {import('express').Response} res
 */
export async function createHotel(req, res) {
  const hotel = await hotelService.registerHotel(req.body);
  res.status(201).json(hotel);
}
