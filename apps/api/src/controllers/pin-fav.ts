import { Request, Response } from "express";
import { favItemsService, pinItemsService } from "../services/pin-fav.js";
import { apiResponse } from "../lib/api-response.js";
import { logger } from "../config/logger.js";

export const pinItemsController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const getData = await pinItemsService(userId);
    if (
      getData.folders.length === 0 &&
      getData.notebooks.length === 0 &&
      getData.snippets.length === 0
    ) {
      apiResponse(res, "No pinned items found", 404, "error");
    }
    apiResponse(res, "Pinned items fetched successfully", 200, "success", getData);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(error.message);
    }
    apiResponse(res, "Internal Server Error", 500, "error");
  }
};

export const favItemsController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const getData = await favItemsService(userId);
    if (
      getData.folders.length === 0 &&
      getData.notebooks.length === 0 &&
      getData.snippets.length === 0
    ) {
      apiResponse(res, "No faved items found", 404, "error");
    }
    apiResponse(res, "Faved items fetched successfully", 200, "success", getData);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(error.message);
    }
    apiResponse(res, "Internal Server Error", 500, "error");
  }
};

