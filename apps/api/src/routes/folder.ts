import express from "express";
import { authMiddleware } from "../middlewares/authentication.js";
import {
  createFolderController,
  deleteFolderController,
  getFolderByIdController,
  getFolderChildrenFoldersController,
  getFoldersController,
  moveFolderController,
  updateFolderController,
} from "../controllers/folder.js";
const folderRouter = express.Router();

folderRouter.use(authMiddleware);
folderRouter.post("/create-folder", createFolderController);
folderRouter.get("/get-folders", getFoldersController);
folderRouter.post("/update-folder/:id", updateFolderController);
folderRouter.post("/move-folder/:id", moveFolderController);
folderRouter.post("/delete-folder/:id", deleteFolderController);
folderRouter.get("/folder-children/:id", getFolderChildrenFoldersController);
folderRouter.get("/get-folder/:id", getFolderByIdController);
export { folderRouter };
