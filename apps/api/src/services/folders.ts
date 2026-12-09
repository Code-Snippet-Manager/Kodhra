import mongoose from "mongoose";
import { Folder, FolderSchemaType } from "../model/folder.js";
import { Snippet } from "../model/snippet.js";
import userSchema from "../model/user.js";
export const createFolderService = async (
  userId: mongoose.Types.ObjectId,
  props: FolderSchemaType,
) => {
  try {
    const folder = await Folder.create({ ...props, userId });
    return folder;
  } catch (error) {
    throw error;
  }
};
export const getFoldersService = async (userId: string) => {
  try {
    const User = Folder.db.models.User || Folder.db.model("User", userSchema, "user");
    const getFolders = await Folder.find({ userId, isDeleted: false, parentFolderId: null })
      .populate({
        path: "userId",
        model: User,
        select: "name email image",
      })
      .populate({
        path: "folders",
        model: Folder,
      })
      .sort({ createdAt: -1 });
    return getFolders;
  } catch (error) {
    throw error;
  }
};
type UpdateFolderProps = {
  name?: string;
  color?: string;
  parentFolderId?: string | null;
  isPublic?: boolean;
};
export const updateFolderService = async (
  folderId: string,
  userId: string,
  props: UpdateFolderProps,
) => {
  try {
    const updatedFolder = await Folder.updateOne(
      { userId, _id: folderId },
      {
        $set: {
          ...props,
        },
      },
    );
    return updatedFolder;
  } catch (error) {
    throw error;
  }
};
export const deleteFolderService = async (folderId: string, userId: string) => {
  const deletedFolder = await Folder.updateOne(
    { userId, _id: folderId },
    {
      $set: {
        isDeleted: true,
        deletedAt: Date.now(),
      },
    },
  );
  if (deletedFolder.matchedCount === 0) {
    throw new Error("Folder not found");
  }
  return deletedFolder;
};

export const getFolderChildrenFoldersService = async (userId: string, folderId: string) => {
  try {
    const parentFolder = await Folder.findOne({ userId, _id: folderId });
    const getFolders = await Folder.find({
      userId,
      parentFolderId: folderId,
      isDeleted: false,
    }).sort({ createdAt: -1 });
    const getSnippets = await Snippet.find({ folder: folderId, author: userId, isDeleted: false });
    return { folders: getFolders, snippets: getSnippets, parentFolder };
  } catch (error) {
    throw error;
  }
};

export const moveFolderService = async (
  userId: string,
  folderId: string,
  targetFolderId: string,
) => {
  try {
    const session = await mongoose.startSession();
    session.startTransaction();
    const movedFolder = await Folder.findOneAndUpdate(
      { _id: folderId, userId },
      { $set: { parentFolderId: targetFolderId } },
    ).session(session);
    const parentFolder = await Folder.findOneAndUpdate(
      { _id: targetFolderId },
      { $addToSet: { folders: folderId } },
    ).session(session);
    const getParentPath = parentFolder?.path;
    if (getParentPath) {
      await Folder.findOneAndUpdate(
        { _id: folderId },
        { $set: { path: `${getParentPath}/${folderId}` } },
      ).session(session);
    } else {
      await Folder.findOneAndUpdate(
        { _id: folderId },
        { $set: { path: `${targetFolderId}/${folderId}` } },
      ).session(session);
    }
    await session.commitTransaction();
    await session.endSession();
    return movedFolder;
  } catch (error) {
    throw error;
  }
};

export const getFolderByIdService = async ({ id, userId }: { id: string; userId: string }) => {
  const getFolder = await Folder.findOne({ userId, _id: id, isDeleted: false })
    .populate({
      path: "folders",
      model: Folder,
    })
    .populate({
      path: "cards",
      model: Snippet,
    });
  if (!getFolder) throw new Error("Folder not found");
  return getFolder;
};


