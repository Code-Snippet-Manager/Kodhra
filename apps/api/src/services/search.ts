import mongoose from "mongoose";
import { Folder } from "../model/folder.js";
import { Notebook } from "../model/notebook.js";
import { Snippet } from "../model/snippet.js";
import userSchema from "../model/user.js";

export type PublicSearchType = "all" | "snippet" | "folder" | "notebook";

export type PublicSearchFilters = {
  query?: string;
  type?: PublicSearchType;
  language?: string;
  folderId?: string;
  startDate?: Date;
  endDate?: Date;
};

const RESULT_LIMIT = 20;
const FOLDER_OPTION_LIMIT = 100;

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchPublicContentService = async (filters: PublicSearchFilters) => {
  const search = filters.query?.trim();
  const searchPattern = search ? new RegExp(escapeRegex(search), "i") : null;

  const type = filters.type || "all";

  // Common date filter
  const createdAt: Record<string, Date> = {};

  if (filters.startDate) {
    createdAt.$gte = new Date(filters.startDate);
  }

  if (filters.endDate) {
    createdAt.$lte = new Date(filters.endDate);
  }

  const dateFilter = Object.keys(createdAt).length > 0 ? { createdAt } : {};

  // Validate folder ID
  if (filters.folderId && !mongoose.Types.ObjectId.isValid(filters.folderId)) {
    throw new Error("Invalid folder ID");
  }

  // User model for populate
  const User = Snippet.db.models.User || Snippet.db.model("User", userSchema, "user");

  // Snippet filters
  const snippetsQuery: Record<string, any> = {
    isPublic: true,
    ...dateFilter,
  };

  if (searchPattern) {
    snippetsQuery.$or = [
      { title: searchPattern },
      { description: searchPattern },
      { code: searchPattern },
      { language: searchPattern },
      { tags: searchPattern },
    ];
  }

  if (filters.language?.trim()) {
    snippetsQuery.language = {
      $regex: `^${escapeRegex(filters.language.trim())}$`,
      $options: "i",
    };
  }

  if (filters.folderId) {
    snippetsQuery.folder = new mongoose.Types.ObjectId(filters.folderId);
  }

  // Folder filters
  const foldersQuery: Record<string, any> = {
    isPublic: true,
    ...dateFilter,
  };

  if (searchPattern) {
    foldersQuery.$or = [{ name: searchPattern }, { description: searchPattern }];
  }

  // Notebook filters
  const notebooksQuery: Record<string, any> = {
    isPublic: true,
    isDeleted: { $ne: true },
    ...dateFilter,
  };

  if (searchPattern) {
    notebooksQuery.$or = [{ title: searchPattern }, { content: searchPattern }];
  }

  // Execute queries
  const [snippets, folders, notebooks, languages, folderOptions] = await Promise.all([
    type === "all" || type === "snippet"
      ? Snippet.find(snippetsQuery)
          .select("title description code language tags author createdAt updatedAt version folder")
          .populate({
            path: "author",
            model: User,
            select: "name image",
          })
          .sort({ createdAt: -1 })
          .limit(RESULT_LIMIT)
          .lean()
      : [],

    type === "all" || type === "folder"
      ? Folder.find(foldersQuery)
          .select("name description color parentFolderId userId createdAt updatedAt isPublic")
          .populate({
            path: "userId",
            model: User,
            select: "name image",
          })
          .sort({ createdAt: -1 })
          .limit(RESULT_LIMIT)
          .lean()
          .then((results) =>
            results.map((folder) => ({
              ...folder,
              cards: [],
            })),
          )
      : [],

    type === "all" || type === "notebook"
      ? Notebook.find(notebooksQuery)
          .select("title content userId createdAt updatedAt version isPublic")
          .populate({
            path: "userId",
            model: User,
            select: "name image",
          })
          .sort({ createdAt: -1 })
          .limit(RESULT_LIMIT)
          .lean()
      : [],

    Snippet.distinct("language", {
      isPublic: true,
      isDeleted: { $ne: true },
    }),

    Folder.find({
    })
      .select("name")
      .sort({ name: 1 })
      .limit(FOLDER_OPTION_LIMIT)
      .lean(),
  ]);

  return {
    snippets,
    folders,
    notebooks,
    languages: languages.sort((a, b) => String(a).localeCompare(String(b))),
    folderOptions,
  };
};
