import { Request, Response } from "express";
import { logger } from "../config/logger.js";
import { apiResponse } from "../lib/api-response.js";
import { FolderSchemaType } from "../model/folder.js";
import {
  createFolderService,
  deleteFolderService,
  getFolderByIdService,
  getFolderChildrenFoldersService,
  getFoldersService,
  moveFolderService,
  updateFolderService,
} from "../services/folders.js";

export const createFolderController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const { ...rest }: FolderSchemaType = req.body;
    if (!req.body.name) return apiResponse(res, "Missing required fields", 400, "error");
    const createFolder = await createFolderService(userId, rest);
    apiResponse(res, "Folder created successfully", 201, "success", createFolder);
  } catch (error) {
    logger.error("Internal Server Error, Can't create folder");
    if (error instanceof Error) {
      apiResponse(res, error.message, 500, "error");
    }
  }
};

export const getFoldersController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const folders = await getFoldersService(userId);
    apiResponse(res, "Folders fetched successfully", 200, "success", folders);
  } catch (error) {
    logger.error("Internal Server Error, Can't fetch folders");
    if (error instanceof Error) {
      apiResponse(res, error.message, 500, "error");
    }
  }
};

export const updateFolderController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const id = req.params.id;
    const { name, parentFolderId, color, isPublic } = req.body as Partial<FolderSchemaType>;
    if (typeof id !== "string") {
      return apiResponse(res, "Invalid folder id", 400, "error");
    }

    const props: {
      name?: string;
      parentFolderId?: string | null;
      color?: string;
      isPublic?: boolean;
    } = {};
    if (typeof name === "string") props.name = name;
    if (parentFolderId === null || typeof parentFolderId === "string") {
      props.parentFolderId = parentFolderId;
    }
    if (typeof color === "string") props.color = color;
    if (typeof isPublic === "boolean") props.isPublic = isPublic;
    if (Object.keys(props).length === 0) {
      return apiResponse(res, "No valid folder fields provided", 400, "error");
    }

    const folder = await updateFolderService(id, userId, props);
    return apiResponse(res, "Folder updated successfully", 200, "success", folder);
  } catch (error) {
    logger.error(`Internal server error ${error}`);
    return apiResponse(res, "Internal Server Error", 500, "error");
  }
};

export const deleteFolderController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const folderId = req.params.id;
    const deletedFolder = await deleteFolderService(folderId as string, userId);
    apiResponse(res, "Folder deleted successfully", 200, "success", deletedFolder);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(error.message);
    }
    apiResponse(res, "Internal Server Error", 500, "error");
  }
};

export const getFolderChildrenFoldersController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const folderId = req.params.id;
    const folders = await getFolderChildrenFoldersService(userId, folderId as string);
    apiResponse(res, "Folders fetched successfully", 200, "success", folders);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(error.message);
    }
    apiResponse(res, "Internal Server Error", 500, "error");
  }
};

export const moveFolderController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const folderId = req.params.id;
    const { parentFolderId } = req.body;
    const folder = await moveFolderService(userId, folderId as string, parentFolderId as string);
    apiResponse(res, "Folder moved successfully", 200, "success", folder);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(error.message);
    }
    apiResponse(res, "Internal Server Error", 500, "error");
  }
};

export const getFolderByIdController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user.id;
    const folderId = req.params.id;
    const folder = await getFolderByIdService({
      userId,
      id: folderId as string,
    });
    apiResponse(res, "Folder fetched successfully", 200, "success", folder);
  } catch (error) {
    if (error instanceof Error) {
      logger.error(error.message);
      apiResponse(res, error.message, 500, "error");
    }
    apiResponse(res, "Internal Server Error", 500, "error");
  }
};
