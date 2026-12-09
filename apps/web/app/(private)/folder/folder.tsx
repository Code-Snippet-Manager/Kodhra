"use client";
import CreateNewFolder from "@/components/folder/create-new-folder";
import FolderCard from "@/components/folder/folder-card";
import FolderDialogs from "@/components/folder/FolderDialogs";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { fetchData } from "@/lib/fetch";
import { Folder } from "@/types/folder";
import { Download, FolderPlus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
type SelectedFolder = {
  _id: string;
  name: string;
  color: string;
  isPublic: boolean;
};
type FolderType = {
  _id: string;
  name: string;
  color: string;
  createdAt: string;
  isPublic: boolean;
};
const getFolderUrl = (id: string) => {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/folder/${id}`;
};

interface Selected {
  _id: string;
  checked: boolean;
}

export default function FolderPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedFolders, setSelectedFolders] = useState<Selected[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<SelectedFolder>({
    _id: "",
    name: "",
    color: "#000000",
    isPublic: false,
  });

  const [folderList, setFolderList] = useState<Folder[]>([]);
  const [openRenameFolderDialog, setOpenRenameFolderDialog] = useState(false);
  const [openChangeFolderColorDialog, setOpenChangeFolderColorDialog] =
    useState(false);
  const [openMoveFolderDialog, setOpenMoveFolderDialog] = useState(false);
  const [openFolderDeleteDialog, setOpenFolderDeleteDialog] = useState(false);
  const [openShareFolderDialog, setOpenShareFolderDialog] = useState(false);
  const handleSelectFolder = (folder: FolderType) => {
    setSelectedFolder({
      _id: folder._id,
      name: folder.name,
      color: folder.color,
      isPublic: folder.isPublic,
    });
  };
  const refreshFolders = useCallback(async () => {
    try {
      const { data } = await fetchData({
        url: "get-folders",
        method: "GET",
        setLoading,
      });
      setFolderList(data as Folder[]);
      setFolders(data as Folder[]);
    } catch (error) {
      console.error("Folder fetch error:", error);
    }
  }, []);

  const handleFolderAction = (action: string, folder: FolderType) => {
    handleSelectFolder(folder);
    switch (action) {
      case "rename":
        setOpenRenameFolderDialog(true);
        break;
      case "change-color":
        setOpenChangeFolderColorDialog(true);
        break;
      case "move":
        setOpenMoveFolderDialog(true);
        break;
      case "share":
        setOpenShareFolderDialog(true);
        break;
      case "copy-link":
        navigator.clipboard
          .writeText(getFolderUrl(folder._id))
          .then(() => {
            toast.add({
              title: "Link copied successfully",
              description: "The folder link has been copied.",
              type: "success",
            });
          })
          .catch(() => {
            toast.add({
              title: "Copy failed",
              description: "Unable to copy folder link.",
              type: "error",
            });
          });
        break;
      case "delete":
        setOpenFolderDeleteDialog(true);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    const fetchFolder = async () => {
      setLoading(true);
      try {
        const { data } = await fetchData({
          url: "get-folders",
          method: "GET",
          setLoading,
        });
        setFolders(data as Folder[]);
      } catch (error) {
        if (error instanceof Error) {
          console.error(error.message);
          return toast.add({
            title: "Error",
            description: error.message,
            type: "error",
          });
        }
        console.error("Error fething data:", error);
        return toast.add({
          title: "Error",
          description: "Something went wrong",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchFolder();
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.key.toLocaleLowerCase() === "a") {
        e.preventDefault();
        setSelectedFolders(
          folders.map((folder) => ({ _id: folder._id, checked: true })),
        );
      }
    });
  }, [folders]);
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 p-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 p-5">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="p-3">
      {/* Toolbar */}
      <div className="pb-3 flex justify-between items-center">
        <Breadcrumb>
          <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/folder"/>}>Folders</BreadcrumbLink>
          </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {/* tools */}
        <div className="flex gap-2 items-center">
          {selectedFolders.length > 0 && (
            <>
              <Badge variant={"outline"}>
                Selected Folders: {selectedFolders.length}
              </Badge>
              <Button
                variant={"outline"}
                onClick={() => {
                  if (selectedFolders.length === folders.length) {
                    setSelectedFolders([]);
                  } else {
                    setSelectedFolders(
                      folders.map((folder) => {
                        return {
                          _id: folder._id,
                          checked: true,
                        };
                      }),
                    );
                  }
                }}
              >
                {selectedFolders.length === folders.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
              <Button variant={"outline"}>
                <Download />
              </Button>
            </>
          )}
          {/* <CreateNewFolder
            type="default"
            refresh={() => refreshFolders()}
            render={
              <Button>
                <FolderPlus /> New Folder
              </Button>
            }
          /> */}
        </div>
        {/* tools end */}
      </div>
      {/* Toolbar end */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {folders.map((folder) => (
          <FolderCard
            folder={folder}
            key={folder._id}
            onAction={handleFolderAction}
            selected={selectedFolders.some(
              (selected) => selected._id === folder._id && selected.checked,
            )}
            onSelect={(id, checked) =>
              setSelectedFolders((prev) => {
                if (!checked) {
                  return prev.filter((folder) => folder._id !== id);
                }
                return prev.some((folder) => folder._id === id)
                  ? prev.map((folder) =>
                      folder._id === id ? { ...folder, checked: true } : folder,
                    )
                  : [...prev, { _id: id, checked: true }];
              })
            }
          />
        ))}
      </div>

      {selectedFolder && folderList && (
        <FolderDialogs
          folderList={folders}
          openChangeFolderColorDialog={openChangeFolderColorDialog}
          setOpenChangeFolderColorDialog={setOpenChangeFolderColorDialog}
          openFolderDeleteDialog={openFolderDeleteDialog}
          setOpenFolderDeleteDialog={setOpenFolderDeleteDialog}
          openMoveFolderDialog={openMoveFolderDialog}
          setOpenMoveFolderDialog={setOpenMoveFolderDialog}
          openRenameFolderDialog={openRenameFolderDialog}
          setOpenRenameFolderDialog={setOpenRenameFolderDialog}
          openShareFolderDialog={openShareFolderDialog}
          setOpenShareFolderDialog={setOpenShareFolderDialog}
          selectedFolder={selectedFolder}
          refreshFolderList={refreshFolders}
        />
      )}
    </div>
  );
}
