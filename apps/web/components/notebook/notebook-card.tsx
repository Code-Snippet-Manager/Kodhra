"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuTrigger
} from "@/components/ui/context-menu";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { fetchData } from "@/lib/fetch";
import DOMPurify from "dompurify";
import {
    Edit,
    ExternalLink,
    Globe,
    MoreVertical,
    Pin,
    Star,
    Trash,
    type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
export interface NotebookType {
    _id: string;
    title: string;
    content: string;
    version: number;
    userId: string;
    isDeleted: boolean | string;
    isFav: boolean | string;
    isPinned: boolean | string;
    isPublic: boolean | string;
    createdAt: string;
    updatedAt: string;
    color?: string;
    __v: number;
}
export interface NotebookCustomMenuItem {
    label: string;
    icon?: LucideIcon;
    onClick: (notebook: NotebookType) => void;
    disabled?: boolean;
    variant?: "default" | "destructive";
}
interface NotebookCardProps {
    notebook: NotebookType;
    refreshNotebook?: () => Promise<void>;
    customMenuItems?: NotebookCustomMenuItem[];
    readOnly?: boolean;
}
export default function NotebookCard({
    notebook,
    refreshNotebook,
    customMenuItems = [],
    readOnly = false,
}: NotebookCardProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const isPinned = notebook.isPinned === true || notebook.isPinned === "true";
    const isFav = notebook.isFav === true || notebook.isFav === "true";
    const isPublic = notebook.isPublic === true || notebook.isPublic === "true";
    // Delete notebook
    const handleDelete = async (id: string) => {
        try {
            await fetchData({
                url: `delete-notebook/${id}`,
                method: "POST",
                setLoading: setIsLoading,
            });
            toast.add({
                title: "Notebook deleted successfully",
                description: "Your notebook has been deleted.",
                type: "success",
            });
            await refreshNotebook?.();
        } catch (error) {
            toast.add({
                title: "Failed to delete notebook",
                description:
                    error instanceof Error
                        ? error.message
                        : "Please try again.",
                type: "error",
            });
        }
    };
    // Edit notebook
    const handleEdit = (id: string) => {
        router.push(`/notebook/edit/${id}`);
    };
    // Pin / Unpin
    const handlePin = async (id: string) => {
        try {
            const { data } = await fetchData({
                url: `pin-notebook/${id}`,
                method: "POST",
                setLoading: setIsLoading,
            });
            const result = data as { isPinned: boolean };
            toast.add({
                title: `Notebook ${result.isPinned ? "pinned" : "unpinned"} successfully`,
                description: "Your notebook has been updated successfully.",
                type: "success",
            });
            await refreshNotebook?.();
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Internal Server Error, Please try again.",
                type: "error",
            });
        }
    };
    // Favorite / Unfavorite
    const handleFav = async (id: string) => {
        try {
            const { data } = await fetchData({
                url: `fav-notebook/${id}`,
                method: "POST",
                setLoading: setIsLoading,
            });
            const result = data as { isFavorite: boolean };
            toast.add({
                title: `Notebook ${result.isFavorite ? "Favorited" : "Unfavorited"} successfully`,
                description: "Your notebook has been updated successfully.",
                type: "success",
            });
            await refreshNotebook?.();
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Internal Server Error, Please try again.",
                type: "error",
            });
        }
    };
    const handleVisibility = async () => {
        try {
            await fetchData({
                url: `update-notebook/${notebook._id}`,
                method: "POST",
                body: { isPublic: !isPublic },
                setLoading: setIsLoading,
            });
            toast.add({
                title: `Notebook is now ${isPublic ? "private" : "public"}`,
                type: "success",
            });
            await refreshNotebook?.();
        } catch (error) {
            toast.add({
                title: "Unable to update notebook visibility",
                description: error instanceof Error ? error.message : "Please try again.",
                type: "error",
            });
        }
    };
    // Shared menu configuration
    const menuItems = [
        {
            label: "Open",
            icon: ExternalLink,
            onClick: () => router.push(`/notebook/${notebook._id}`),
        },
        {
            label: "Edit Notebook",
            icon: Edit,
            onClick: () => handleEdit(notebook._id),
        },
        {
            label: isPinned ? "Unpin Notebook" : "Pin Notebook",
            icon: Pin,
            onClick: () => handlePin(notebook._id),
            disabled: isLoading,
        },
        {
            label: isFav ? "Unfavorite Notebook" : "Favorite Notebook",
            icon: Star,
            onClick: () => handleFav(notebook._id),
            disabled: isLoading,
        },
        {
            label: isPublic ? "Make Notebook Private" : "Make Notebook Public",
            icon: Globe,
            onClick: handleVisibility,
            disabled: isLoading,
        },
        {
            label: "Delete",
            icon: Trash,
            onClick: () => handleDelete(notebook._id),
            disabled: isLoading,
            variant: "destructive" as const,
        },
    ];
    return (
        <ContextMenu>
            <ContextMenuTrigger>
                <Card
                    className="mb-4 mt-0"
                    style={{ background: notebook.color ?? "" }}
                >
                    <CardContent>
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <p className="truncate text-xs text-muted-foreground">
                                {notebook.title}
                            </p>
                            {!readOnly && <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="ml-2"
                                        >
                                            <MoreVertical />
                                        </Button>
                                    }
                                />
                                <DropdownMenuContent className="w-52">
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel>
                                            Actions
                                        </DropdownMenuLabel>
                                        {customMenuItems?.length > 0
                                            ? customMenuItems.map(
                                                  (item, index) => {
                                                      const Icon = item.icon;
                                                      return (
                                                          <DropdownMenuItem
                                                              key={`${item.label}-${index}`}
                                                              disabled={
                                                                  item.disabled
                                                              }
                                                              variant={
                                                                  item.variant
                                                              }
                                                              onClick={() =>
                                                                  item.onClick(
                                                                      notebook,
                                                                  )
                                                              }
                                                          >
                                                              {Icon && <Icon />}
                                                              {item.label}
                                                          </DropdownMenuItem>
                                                      );
                                                  },
                                              )
                                            : menuItems.map((item, index) => {
                                                  const Icon = item.icon;
                                                  return (
                                                      <DropdownMenuItem
                                                          key={`${item.label}-${index}`}
                                                          disabled={
                                                              item.disabled
                                                          }
                                                          variant={item.variant}
                                                          onClick={item.onClick}
                                                      >
                                                          {Icon && <Icon />}
                                                          {item.label}
                                                      </DropdownMenuItem>
                                                  );
                                              })}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>}
                        </div>
                        {/* Content Preview */}
                        <div
                            className="py-3 leading-relaxed font-medium max-h-60 overflow-hidden"
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(notebook.content),
                            }}
                        />
                        {/* Quick Actions */}
                        {!readOnly && <div className="flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={isLoading}
                                onClick={() => handlePin(notebook._id)}
                            >
                                <Pin
                                    className={isPinned ? "fill-current" : ""}
                                />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={isLoading}
                                onClick={() => handleFav(notebook._id)}
                            >
                                <Star className={isFav ? "fill-current" : ""} />
                            </Button>
                        </div>}
                    </CardContent>
                </Card>
            </ContextMenuTrigger>
            {/* Context Menu */}
            {!readOnly && <ContextMenuContent className="w-52">
                <ContextMenuGroup>
                    <ContextMenuLabel>Actions</ContextMenuLabel>
                    {customMenuItems.length > 0
                        ? customMenuItems.map((item, index) => {
                              const Icon = item.icon;
                              return (
                                  <ContextMenuItem
                                      key={`${item.label}-${index}`}
                                      disabled={item.disabled}
                                      variant={item.variant}
                                      onClick={() => item.onClick(notebook)}
                                  >
                                      {Icon && <Icon />}
                                      {item.label}
                                  </ContextMenuItem>
                              );
                          })
                        : menuItems.map((item, index) => {
                              const Icon = item.icon;
                              return (
                                  <ContextMenuItem
                                      key={`${item.label}-${index}`}
                                      disabled={item.disabled}
                                      variant={item.variant}
                                      onClick={item.onClick}
                                  >
                                      {Icon && <Icon />}
                                      {item.label}
                                  </ContextMenuItem>
                              );
                          })}
                </ContextMenuGroup>
            </ContextMenuContent>}
        </ContextMenu>
    );
}
