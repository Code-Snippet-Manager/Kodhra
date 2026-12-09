import express from "express";
import { searchPublicContentController } from "../controllers/search.js";

const searchRouter = express.Router();
searchRouter.get("/discover/search", searchPublicContentController);

export { searchRouter };
