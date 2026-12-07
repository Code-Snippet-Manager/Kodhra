import { Folder } from "../model/folder.js";
import { Notebook } from "../model/notebook.js";
import { Snippet } from "../model/snippet.js";

export const pinItemsService = async (userId: string) => {
  const notebooks = await Notebook.find({ userId, isDeleted: false, isPinned: true });
  const snippets = await Snippet.find({ author: userId, isDeleted: false, isPinned: true }).populate("author");
  const folders = await Folder.find({ userId, isDeleted: false, isPinned: true });
  return { notebooks, snippets, folders };
};
export const favItemsService = async (userId: string) => {
  const notebooks = await Notebook.find({ userId, isDeleted: false, isFav: true });
  const snippets = await Snippet.find({ author: userId, isDeleted: false, isFavorite: true });
  const folders = await Folder.find({ userId, isDeleted: false, isFav: true });
  return { notebooks, snippets, folders };
};

