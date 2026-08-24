import { Router } from 'express';

import * as hotelController from '../controllers/hotel-controller.js';

const router = Router();

router.get('/', hotelController.listHotels);
router.get('/:id', hotelController.getHotel);
router.post('/', hotelController.createHotel);

export default router;
