
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { fetchData } from "@/lib/fetch";
import { Folder } from "@/types/folder";
import { Copy, FolderInput, Loader2, Share2, Trash2 } from "lucide-react";
import { useState } from "react";

type SelectedFolder = {
    _id: string;
    name: string;
    color: string;
    isPublic: boolean;
};

export default function FolderDialogs({
  selectedFolder,
  folderList,
  openRenameFolderDialog,
  setOpenRenameFolderDialog,
  openChangeFolderColorDialog,
  setOpenChangeFolderColorDialog,
  openMoveFolderDialog,
  setOpenMoveFolderDialog,
  openFolderDeleteDialog,
  setOpenFolderDeleteDialog,
  openShareFolderDialog,
  setOpenShareFolderDialog,
  refreshFolderList,
}: {
  selectedFolder: SelectedFolder;
  folderList: Folder[];
  refreshFolderList: () => void;
  openRenameFolderDialog: boolean;
  setOpenRenameFolderDialog: (open: boolean) => void;
  openChangeFolderColorDialog: boolean;
  setOpenChangeFolderColorDialog: (open: boolean) => void;
  openMoveFolderDialog: boolean;
  setOpenMoveFolderDialog: (open: boolean) => void;
  openFolderDeleteDialog: boolean;
  setOpenFolderDeleteDialog: (open: boolean) => void;
  openShareFolderDialog: boolean;
  setOpenShareFolderDialog: (open: boolean) => void;
}) {
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState(
    selectedFolder?.color ?? "#EDAF00",
  );
  const [targetFolderId, setTargetFolderId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const renameFolder = async () => {
    if (!selectedFolder._id || !newFolderName.trim()) return;
    try {
      const { message, status } = await fetchData({
        url: `update-folder/${selectedFolder._id}`,
        method: "POST",
        body: { name: newFolderName.trim() },
        setLoading: setIsLoading,
      });
      if (status !== "success") throw new Error(message);
      toast.add({
        title: "Folder renamed",
        description: "Folder name updated successfully.",
        type: "success",
      });
      setOpenRenameFolderDialog(false);
      setNewFolderName("");
      refreshFolderList();
    } catch (error) {
      console.error(error);
      toast.add({
        title: "Rename failed",
        description: "Unable to rename folder.",
        type: "error",
      });
    }
  };

  const changeFolderColor = async () => {
    if (!selectedFolder._id) return;
    try {
      const { message, status } = await fetchData({
        url: `update-folder/${selectedFolder._id}`,
        method: "POST",
        body: {
          color: newFolderColor,
        },
        setLoading: setIsLoading,
      });
      if (status !== "success") throw new Error(message);
      toast.add({
        title: "Folder color updated",
        description: "Your folder color has been changed.",
        type: "success",
      });
      refreshFolderList();
      setOpenChangeFolderColorDialog(false);
    } catch (error) {
      console.error(error);
      toast.add({
        title: "Color update failed",
        description: "Unable to update folder color.",
        type: "error",
      });
    }
  };

  const moveFolder = async () => {
    if (!selectedFolder._id || !targetFolderId) return;
    try {
      const { message, status } = await fetchData({
        url: `move-folder/${selectedFolder._id}`,
        method: "POST",
        body: {
          parentFolderId: targetFolderId,
        },
        setLoading: setIsLoading,
      });
      if (status !== "success") throw new Error(message);

      toast.add({
        title: "Folder moved",
        description: "Folder moved successfully.",
        type: "success",
      });
      setOpenMoveFolderDialog(false);
      setTargetFolderId("");
      refreshFolderList?.();
    } catch (error) {
      console.error(error);
      toast.add({
        title: "Move failed",
        description: "Unable to move folder.",
        type: "error",
      });
    }
  };

  const deleteFolder = async () => {
    if (!selectedFolder._id) return;
    try {
      const { message, status } = await fetchData({
        url: `delete-folder/${selectedFolder._id}`,
        method: "POST",
        setLoading: setIsLoading,
      });
      if (status !== "success") {
        throw new Error(message);
      }
      toast.add({
        title: "Folder deleted",
        description: "Folder deleted successfully.",
        type: "success",
      });
      refreshFolderList();
      setOpenFolderDeleteDialog(false);
    } catch (error) {
      console.error(error);
      toast.add({
        title: "Delete failed",
        description: "Unable to delete folder.",
        type: "error",
      });
    }
  };
  const toggleFolderVisibility = async () => {
    if (!selectedFolder._id) return;
    try {
      await fetchData({
        url: `update-folder/${selectedFolder._id}`,
        method: "POST",
        body: { isPublic: !selectedFolder.isPublic },
        setLoading: setIsLoading,
      });
      toast.add({
        title: `Folder is now ${selectedFolder.isPublic ? "private" : "public"}`,
        type: "success",
      });
      setOpenShareFolderDialog(false);
      refreshFolderList();
    } catch (error) {
      console.error(error);
      toast.add({
        title: "Unable to update folder visibility",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    }
  };
const getFolderUrl = (id: string) => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/folder/${id}`;
};
  const shareFolder = async () => {
    const url = getFolderUrl(selectedFolder._id);
    try {
      if (!navigator.share) {
        await navigator.clipboard.writeText(url);
        toast.add({
          title: "Link copied",
          description: "Folder link copied successfully.",
          type: "success",
        });
        return;
      }
      await navigator.share({
        title: selectedFolder.name,
        text: "Check out this folder.",
        url,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      console.error(error);
      toast.add({
        title: "Sharing failed",
        description: "Unable to share folder.",
        type: "error",
      });
    }
  };

  return (
    <>
      {/* Rename */}
      <Dialog
        open={openRenameFolderDialog}
        onOpenChange={setOpenRenameFolderDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Folder</DialogTitle>
            <DialogDescription>
              Enter a new name for your folder.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Label htmlFor="folder-name">Folder Name</Label>

            <Input
              id="folder-name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Enter folder name"
              autoComplete="off"
            />

            <Button
              className="w-full"
              disabled={
                isLoading ||
                !newFolderName.trim() ||
                newFolderName.trim() === selectedFolder.name
              }
              onClick={renameFolder}
            >
              {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isLoading ? "Renaming..." : "Rename Folder"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Change Color */}
      <Dialog
        open={openChangeFolderColorDialog}
        onOpenChange={setOpenChangeFolderColorDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Folder Color</DialogTitle>
            <DialogDescription>
              Choose a color for {selectedFolder.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Label htmlFor="folder-color">Select Color</Label>

            <Input
              id="folder-color"
              type="color"
              value={newFolderColor}
              onChange={(e) => setNewFolderColor(e.target.value)}
              className="h-12 cursor-pointer"
            />

            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-md border"
                style={{ backgroundColor: newFolderColor }}
              />
              <p className="text-sm text-muted-foreground">{newFolderColor}</p>
            </div>

            <Button
              className="w-full"
              disabled={isLoading || newFolderColor === selectedFolder.color}
              onClick={changeFolderColor}
            >
              {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isLoading ? "Saving..." : "Save Color"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Move */}
      <Dialog
        open={openMoveFolderDialog}
        onOpenChange={setOpenMoveFolderDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move Folder</DialogTitle>
            <DialogDescription>
              Select the destination for &quot;{selectedFolder.name}&quot;.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Field>
              <Label>Destination Folder</Label>
              <Select
                value={
                  folderList.find((folder) => folder._id === targetFolderId)
                    ?.name
                }
                onValueChange={(e) => setTargetFolderId(e as string)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select destination folder" />
                </SelectTrigger>

                <SelectContent>
                  {folderList
                    .filter((folder) => folder._id !== selectedFolder._id)
                    .map((folder) => (
                      <SelectItem key={folder._id} value={folder._id}>
                        {folder.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <Button
                className="w-full"
                disabled={isLoading || !targetFolderId}
                onClick={moveFolder}
              >
                <FolderInput className="mr-2 h-4 w-4" />
                {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
                {isLoading ? "Moving..." : "Move Folder"}
              </Button>
            </Field>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog
        open={openFolderDeleteDialog}
        onOpenChange={setOpenFolderDeleteDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Folder?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{selectedFolder.name}&quot;?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setOpenFolderDeleteDialog(false)}
            >
              Cancel
            </Button>

            <Button variant="destructive" onClick={deleteFolder} disabled={isLoading}>
              <Trash2 className="mr-2 h-4 w-4" />
              {isLoading ? "Deleting..." : "Delete Folder"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Share */}
      <Dialog
        open={openShareFolderDialog}
        onOpenChange={setOpenShareFolderDialog}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share Folder</DialogTitle>
            <DialogDescription>
              Anyone with this link can access the folder, depending on its
              sharing permissions.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2">
            <Input value={getFolderUrl(selectedFolder._id)} readOnly />

            <Button
              variant="outline"
              size="icon"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    getFolderUrl(selectedFolder._id),
                  );

                  toast.add({
                    title: "Link copied",
                    description: "Folder link copied successfully.",
                    type: "success",
                  });
                } catch {
                  toast.add({
                    title: "Copy failed",
                    description: "Unable to copy folder link.",
                    type: "error",
                  });
                }
              }}
            >
              <Copy />
            </Button>
          </div>

          <Button className="w-full" onClick={shareFolder}>
            <Share2 className="mr-2 h-4 w-4" />
            Share Folder
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={toggleFolderVisibility}
            disabled={isLoading}
          >
            {selectedFolder.isPublic ? "Make Folder Private" : "Make Folder Public"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
