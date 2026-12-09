import { Request, Response } from "express";
import mongoose from "mongoose";
import { logger } from "../config/logger.js";
import { apiResponse } from "../lib/api-response.js";
import {
  PublicSearchType,
  searchPublicContentService,
} from "../services/search.js";

const searchTypes: PublicSearchType[] = ["all", "snippet", "folder", "notebook"];

const parseDate = (value: unknown) => {
  if (typeof value !== "string" || !value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const searchPublicContentController = async (req: Request, res: Response) => {
  const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
  const type = typeof req.query.type === "string" ? req.query.type : "all";
  const language = typeof req.query.language === "string" ? req.query.language : undefined;
  const folderId = typeof req.query.folderId === "string" ? req.query.folderId : undefined;
  const startDate = parseDate(req.query.startDate);
  const endDate = parseDate(req.query.endDate);

  if (query.length > 100) {
    return apiResponse(res, "Search query must be 100 characters or fewer", 400, "error");
  }
  if (!searchTypes.includes(type as PublicSearchType)) {
    return apiResponse(res, "Invalid search type", 400, "error");
  }
  if (folderId && !mongoose.isValidObjectId(folderId)) {
    return apiResponse(res, "Invalid folder ID", 400, "error");
  }
  if (startDate === null || endDate === null) {
    return apiResponse(res, "Invalid date filter", 400, "error");
  }
  if (startDate && endDate && startDate > endDate) {
    return apiResponse(res, "Start date must be before end date", 400, "error");
  }

  try {
    const results = await searchPublicContentService({
      query,
      type: type as PublicSearchType,
      language,
      folderId,
      startDate,
      endDate,
    });
    return apiResponse(res, "Public content found", 200, "success", results);
  } catch (error) {
    logger.error({ err: error }, "Failed to search public content");
    return apiResponse(res, "Unable to search public content", 500, "error");
  }
};
