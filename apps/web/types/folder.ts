export interface Folder {
  isFav: boolean;
  _id: string;
  name: string;
  description: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    image: string;
  };
  cards: string[];
  folder: Folder[];
  parentFolderId: string | null;
  color: string;
  icon: string;
  isPinned: boolean;
  isPublic: boolean;
  isDeleted: boolean;
  deletedAt: null;
  createdAt: string;
  updatedAt: string;
  path:string
}
