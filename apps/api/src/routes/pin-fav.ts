import express from "express"
import { favItemsController, pinItemsController } from "../controllers/pin-fav.js";
const pinFavRouter = express.Router();

pinFavRouter.get("/pin-items", pinItemsController);
pinFavRouter.get("/fav-items", favItemsController);
export {pinFavRouter};