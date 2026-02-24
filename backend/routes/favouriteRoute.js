import express from 'express';
import { addToFavourite, removeFromFavourite, getFavourites } from '../controllers/favouriteController.js';

const favouriteRouter = express.Router();

favouriteRouter.post('/add', addToFavourite);
favouriteRouter.post('/remove', removeFromFavourite);
favouriteRouter.post('/get', getFavourites);

export default favouriteRouter;

