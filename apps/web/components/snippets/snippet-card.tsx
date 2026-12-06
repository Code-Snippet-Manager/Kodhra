
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CodeEditor from "@/components/ui/editor";
import { Field, FieldLabel } from "@/components/ui/field";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { fetchData } from "@/lib/fetch";
import { snippetMenu as menus } from "@/lib/context-menus/snippet-menu";
import { SnippetMenu, Snippets } from "@/types/snippet";

import {
  AlertCircle,
  Copy,
  Folder,
  FolderOpen,
  LucideIcon,
  MoreVertical,
} from "lucide-react";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  FaDiscord,
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";

type CustomSnippetMenuItem = {
  label: string;
  icon: LucideIcon;
  onClick: (snippet: Snippets) => void | Promise<void>;
  disabled?: boolean;
  variant?: "default" | "destructive";
};

type MenuAction = {
  value: string;
  label: string;
  icon: LucideIcon;
  disabled?: boolean;
  variant: "default" | "destructive";
};

type MenuGroup = {
  label: string;
  items: MenuAction[];
};

type FolderItem = {
  name: string;
  description: string;
  color: string;
  _id: string;
};

// Check whether a value is a normal object.
function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Validate snippet data before using it.
function getSnippetErrors(value: unknown): string[] {
  const errors: string[] = [];

  if (!isRecord(value)) {
    return ["Snippet data is missing or is not a valid object."];
  }

  if (typeof value._id !== "string" || !value._id.trim()) {
    errors.push("Snippet ID is missing or invalid.");
  }

  if (typeof value.title !== "string" || !value.title.trim()) {
    errors.push("Snippet title is missing or invalid.");
  }

  if (typeof value.code !== "string") {
    errors.push("Snippet code is missing or is not a string.");
  }

  if (typeof value.language !== "string" || !value.language.trim()) {
    errors.push("Snippet language is missing or invalid.");
  }

  if (
    value.createdAt === undefined ||
    value.createdAt === null ||
    Number.isNaN(new Date(value.createdAt as string | number | Date).getTime())
  ) {
    errors.push("Snippet creation date is missing or invalid.");
  }

  if (
    value.description !== undefined &&
    value.description !== null &&
    typeof value.description !== "string"
  ) {
    errors.push("Snippet description must be a string.");
  }

  if (
    value.tags !== undefined &&
    (!Array.isArray(value.tags) ||
      !value.tags.every((tag) => typeof tag === "string"))
  ) {
    errors.push("Snippet tags must be an array of strings.");
  }

  if (
    value.author !== undefined &&
    value.author !== null &&
    !isRecord(value.author)
  ) {
    errors.push("Snippet author data is invalid.");
  }

  if (
    isRecord(value.author) &&
    ((value.author.name !== undefined &&
      value.author.name !== null &&
      typeof value.author.name !== "string") ||
      (value.author.image !== undefined &&
        value.author.image !== null &&
        typeof value.author.image !== "string"))
  ) {
    errors.push("Snippet author name or image is invalid.");
  }

  if (
    value.isPinned !== undefined &&
    typeof value.isPinned !== "boolean"
  ) {
    errors.push("Snippet isPinned value must be a boolean.");
  }

  if (
    value.isFavorite !== undefined &&
    typeof value.isFavorite !== "boolean"
  ) {
    errors.push("Snippet isFavorite value must be a boolean.");
  }

  return errors;
}

export default function SnippetCard({
  item,
  snippetMenu = menus,
  setSnippets,
  customSnippetMenu = [],
}: {
  item: Snippets | null | undefined;
  snippetMenu?: SnippetMenu;
  setSnippets: React.Dispatch<React.SetStateAction<Snippets[] | []>>;
  customSnippetMenu?: CustomSnippetMenuItem[];
}) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [snippetId, setSnippetId] = useState<string | null>(null);

  const [openShareDialog, setOpenShareDialog] = useState(false);
  const [openMoveFolderDialog, setOpenMoveFolderDialog] = useState(false);

  const [selectedFolderId, setSelectedFolderId] = useState<
    string | undefined
  >();

  const [folderList, setFolderList] = useState<FolderItem[]>([]);

  // Validate incoming data.
  const snippetErrors = getSnippetErrors(item);

  const getSnippetUrl = useCallback((id: string) => {
    if (typeof window === "undefined") return "";

    return `${window.location.origin}/snippet/${id}`;
  }, []);

  // Refresh snippets.
  const refreshSnippets = useCallback(async () => {
    try {
      const { data } = await fetchData({
        url: "get-snippets",
        method: "GET",
        setLoading: setIsLoading,
      });

      if (!Array.isArray(data)) {
        throw new Error("Invalid snippets response from server.");
      }

      setSnippets(data as Snippets[]);
    } catch (error) {
      console.error("Snippet fetch error:", error);

      toast.add({
        title: "Failed to refresh snippets",
        description:
          error instanceof Error ? error.message : "Something went wrong.",
        type: "error",
      });
    }
  }, [setSnippets]);

  // Duplicate snippet.
  const duplicateSnippet = async (id: string) => {
    try {
      await fetchData({
        url: `duplicate-snippet/${id}`,
        method: "POST",
        setLoading: setIsLoading,
      });

      toast.add({
        title: "Snippet duplicated successfully",
        description: "Your snippet has been duplicated.",
        type: "success",
      });

      await refreshSnippets();
    } catch (error) {
      console.error(error);

      toast.add({
        title: "Failed to duplicate snippet",
        description: "Please try again.",
        type: "error",
      });
    }
  };

  // Delete snippet.
  const deleteSnippet = async (id: string) => {
    try {
      await fetchData({
        url: `delete-snippet/${id}`,
        method: "POST",
        setLoading: setIsLoading,
      });

      toast.add({
        title: "Snippet deleted successfully",
        description: "Your snippet has been deleted.",
        type: "success",
      });

      await refreshSnippets();
    } catch (error) {
      console.error(error);

      toast.add({
        title: "Failed to delete snippet",
        description: "Please try again.",
        type: "error",
      });
    }
  };

  // Fetch folders.
  const fetchFolder = useCallback(async () => {
    try {
      const { data } = await fetchData({
        url: "get-folders",
        method: "GET",
        setLoading: setIsLoading,
      });

      if (!Array.isArray(data)) {
        throw new Error("Invalid folders response from server.");
      }

      setFolderList(data as FolderItem[]);
    } catch (error) {
      console.error("Folder fetch error:", error);

      toast.add({
        title: "Error Fetching Folders",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    }
  }, []);

  // Move snippet.
  const moveFolder = async () => {
    if (!item || !snippetId || !selectedFolderId) return;

    try {
      await fetchData({
        url: `move-snippet/${snippetId}`,
        method: "POST",
        body: {
          folderId: selectedFolderId,
        },
        setLoading: setIsLoading,
      });

      setOpenMoveFolderDialog(false);
      setSelectedFolderId(undefined);

      toast.add({
        title: "Snippet Moved",
        description: "Your snippet moved successfully.",
        type: "success",
      });

      await refreshSnippets();
    } catch (error) {
      console.error(error);

      toast.add({
        title: "Error Moving Snippet",
        type: "error",
      });
    }
  };

  // Pin / unpin snippet.
  const pinSnippet = async (id: string) => {
    try {
      const { data } = await fetchData({
        url: `pin-snippet/${id}`,
        method: "POST",
        setLoading: setIsLoading,
      });

      const result = data as { isPinned: boolean };

      await refreshSnippets();

      toast.add({
        title: `Snippet ${result.isPinned ? "pinned" : "unpinned"} successfully`,
        description: "Your snippet has been updated successfully.",
        type: "success",
      });
    } catch (error) {
      console.error(error);

      toast.add({
        title: "Failed to update pin status",
        type: "error",
      });
    }
  };

  // Favorite / unfavorite snippet.
  const favSnippet = async (id: string) => {
    try {
      const { data } = await fetchData({
        url: `fav-snippet/${id}`,
        method: "POST",
        setLoading: setIsLoading,
      });

      const result = data as { isFavorite: boolean };

      await refreshSnippets();

      toast.add({
        title: `Snippet ${result.isFavorite ? "Favorited" : "Unfavorited"} successfully`,
        description: "Your snippet has been updated successfully.",
        type: "success",
      });
    } catch (error) {
      console.error(error);

      toast.add({
        title: "Failed to update favorite status",
        type: "error",
      });
    }
  };

  // Fetch folders when the card mounts.
  useEffect(() => {
    fetchFolder();
  }, [fetchFolder]);

  // Show a card-level error instead of crashing the page.
  if (snippetErrors.length > 0) {
    return (
      <Card className="mb-3 border-destructive/50">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle size={20} />

            <CardTitle className="text-base">
              Invalid Snippet Data
            </CardTitle>
          </div>

          <CardDescription>
            This snippet could not be displayed because some data is missing
            or invalid.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ul className="space-y-2">
            {snippetErrors.map((error, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0 text-destructive"
                />

                {error}
              </li>
            ))}
          </ul>

          <p className="mt-4 text-xs text-muted-foreground">
            Check the API response or database record for this snippet.
          </p>
        </CardContent>
      </Card>
    );
  }

  // From this point, snippet data has passed validation.
  const snippet = item as Snippets;

  // Built-in snippet actions.
  const handleSnippetAction = async (
    action: string,
    currentSnippet: Snippets,
  ) => {
    switch (action) {
      case "edit":
        router.push(`/card/edit/${currentSnippet._id}`);
        break;

      case "share":
        setSnippetId(currentSnippet._id);
        setOpenShareDialog(true);
        break;

      case "duplicate":
        await duplicateSnippet(currentSnippet._id);
        break;

      case "pin":
        await pinSnippet(currentSnippet._id);
        break;

      case "fav":
        await favSnippet(currentSnippet._id);
        break;

      case "copy-link":
        try {
          await navigator.clipboard.writeText(
            getSnippetUrl(currentSnippet._id),
          );

          toast.add({
            title: "Link copied successfully",
            description: "The link has been copied.",
            type: "success",
          });
        } catch {
          toast.add({
            title: "Copy failed",
            description: "Unable to copy link.",
            type: "error",
          });
        }
        break;

      case "move":
        setSnippetId(currentSnippet._id);
        setOpenMoveFolderDialog(true);
        break;

      case "copy-content":
        try {
          await navigator.clipboard.writeText(currentSnippet.code);

          toast.add({
            title: "Code copied successfully",
            description: "The code has been copied.",
            type: "success",
          });
        } catch {
          toast.add({
            title: "Copy failed",
            description: "Unable to copy code.",
            type: "error",
          });
        }
        break;

      case "delete":
        await deleteSnippet(currentSnippet._id);
        break;

      case "report":
        router.push(`/card/edit/${currentSnippet._id}`);
        break;

      case "cancel":
      default:
        break;
    }
  };

  const menuGroups: MenuGroup[] =
    customSnippetMenu.length > 0
      ? [
          {
            label: "Custom Actions",
            items: customSnippetMenu.map((menu, index) => ({
              value: `custom:${index}`,
              label: menu.label,
              icon: menu.icon,
              variant: menu.variant ?? "default",
              disabled: menu.disabled,
            })),
          },
        ]
      : snippetMenu.map((group) => ({
          label: group.label,
          items: group.items.map((menu) => ({
            value: menu.value,
            label:
              menu.value === "pin" && snippet.isPinned
                ? "Unpin"
                : menu.value === "fav" && snippet.isFavorite
                  ? "Unfavorite"
                  : menu.label,
            icon: menu.icon,
            disabled: isLoading,
            variant: menu.value === "delete" ? "destructive" : "default",
          })),
        }));

  // Handle built-in and custom menu actions.
  const handleMenuAction = async (value: string) => {
    if (value.startsWith("custom:")) {
      const index = Number(value.slice("custom:".length));
      const customAction = customSnippetMenu[index];

      if (!customAction || customAction.disabled || isLoading) return;

      try {
        await customAction.onClick(snippet);
      } catch (error) {
        console.error("Custom snippet action failed:", error);

        toast.add({
          title: "Action failed",
          description: "Please try again.",
          type: "error",
        });
      }

      return;
    }

    await handleSnippetAction(value, snippet);
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileTap={{ opacity: 0.5 }}
          >
            <Card
              className="mb-3 break-inside-avoid"
              onClick={() => router.push(`/card/${snippet._id}`)}
            >
              <CardHeader className="flex justify-between items-center">
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar>
                    <AvatarImage src={snippet.author?.image} />

                    <AvatarFallback>
                      {snippet.author?.name?.split(" ")[0]?.[0] ?? "U"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <CardTitle className="capitalize truncate">
                      {snippet.title}
                    </CardTitle>

                    <CardDescription className="text-xs">
                      Author: {snippet.author?.name ?? "Unknown"} | Language:{" "}
                      {snippet.language}
                    </CardDescription>
                  </div>
                </div>

                <div className="ml-2 flex items-center">
                  {snippet.isFavorite && (
                    <Badge
                      variant="ghost"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await favSnippet(snippet._id);
                      }}
                      render={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-star-check preview-icon"
                        >
                          <path d="m19.06 12.501 2.78-2.707a.53.53 0 0 0-.294-.905l-5.166-.755a2.1 2.1 0 0 1-1.595-1.16l-2.31-4.68a.53.53 0 0 0-.95.001L9.216 6.974a2.1 2.1 0 0 1-1.597 1.16l-5.165.755a.53.53 0 0 0-.294.906l3.736 3.637a2.1 2.1 0 0 1 .611 1.879l-.88 5.139a.53.53 0 0 0 .769.56l4.617-2.428.027-.014" />
                          <path d="m15 18 2 2 4-4" />
                        </svg>
                      }
                    />
                  )}

                  {snippet.isPinned && (
                    <Badge
                      variant="ghost"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await pinSnippet(snippet._id);
                      }}
                      render={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-pin preview-icon"
                        >
                          <path d="M12 17v5" />
                          <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                        </svg>
                      }
                    />
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          className="h-8 w-8 rounded-full"
                          variant="ghost"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical size={20} />
                        </Button>
                      }
                    />

                    <DropdownMenuContent className="w-52">
                      {menuGroups.map((group) => (
                        <DropdownMenuGroup key={group.label}>
                          <DropdownMenuLabel>
                            {group.label}
                          </DropdownMenuLabel>

                          {group.items.map((menu) => {
                            const Icon = menu.icon;

                            return (
                              <DropdownMenuItem
                                key={menu.value}
                                disabled={menu.disabled}
                                variant={menu.variant}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleMenuAction(menu.value);
                                }}
                              >
                                <Icon className="mr-2 h-4 w-4" />
                                {menu.label}
                              </DropdownMenuItem>
                            );
                          })}
                        </DropdownMenuGroup>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>

              <CardContent>
                <CodeEditor
                  value={snippet.code}
                  language={snippet.language}
                  onChange={() => {}}
                  readOnly
                  className="max-h-100 overflow-hidden"
                />

                <p className="mt-2 line-clamp-2">
                  {snippet.description}
                </p>
              </CardContent>

              <CardFooter className="flex flex-col items-start gap-3">
                <div className="flex flex-wrap gap-2">
                  {snippet.tags?.map((tag) => (
                    <Badge key={tag} variant="link">
                      #{tag}
                    </Badge>
                  ))}
                </div>

                <p className="text-xs text-muted-foreground">
                  Created on:{" "}
                  {new Date(snippet.createdAt).toLocaleDateString()}
                </p>
              </CardFooter>
            </Card>
          </motion.div>
        </ContextMenuTrigger>

        <ContextMenuContent className="w-52">
          {menuGroups.map((group) => (
            <ContextMenuGroup key={group.label}>
              <ContextMenuLabel>
                {group.label}
              </ContextMenuLabel>

              {group.items.map((menu) => {
                const Icon = menu.icon;

                return (
                  <ContextMenuItem
                    key={menu.value}
                    disabled={menu.disabled}
                    variant={menu.variant}
                    onClick={() => {
                      void handleMenuAction(menu.value);
                    }}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {menu.label}
                  </ContextMenuItem>
                );
              })}
            </ContextMenuGroup>
          ))}
        </ContextMenuContent>
      </ContextMenu>

      {/* Share Dialog */}
      <Dialog
        open={openShareDialog}
        onOpenChange={setOpenShareDialog}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share Snippet</DialogTitle>

            <DialogDescription>
              Anyone who has this link will be able to view this.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="snippet-link" className="sr-only">
                Link
              </Label>

              <Input
                id="snippet-link"
                value={snippetId ? getSnippetUrl(snippetId) : ""}
                readOnly
              />
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={async () => {
                if (!snippetId) return;

                try {
                  await navigator.clipboard.writeText(
                    getSnippetUrl(snippetId),
                  );

                  toast.add({
                    title: "Link copied",
                    description: "Snippet link copied successfully.",
                    type: "success",
                  });
                } catch {
                  toast.add({
                    title: "Copy failed",
                    description: "Unable to copy snippet link.",
                    type: "error",
                  });
                }
              }}
            >
              <Copy />
            </Button>
          </div>

          <div className="flex flex-wrap items-center">
            {[
              FaInstagram,
              FaTwitter,
              FaLinkedin,
              FaGithub,
              FaDiscord,
              FaFacebook,
            ].map((Icon, index) => (
              <Tooltip key={index}>
                <TooltipTrigger>
                  <Button
                    variant="outline"
                    className="mr-2"
                    onClick={async () => {
                      if (!snippetId) return;

                      try {
                        await navigator.clipboard.writeText(
                          getSnippetUrl(snippetId),
                        );

                        toast.add({
                          title: "Link copied",
                          description: "You can now share your snippet.",
                          type: "success",
                        });
                      } catch {
                        toast.add({
                          title: "Copy failed",
                          description: "Unable to copy snippet link.",
                          type: "error",
                        });
                      }
                    }}
                  >
                    <Icon />
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>{Icon.name.replace("Fa", "")}</p>
                </TooltipContent>
              </Tooltip>
            ))}

            <Button
              variant="outline"
              onClick={async () => {
                if (!snippetId) return;

                try {
                  if (navigator.share) {
                    await navigator.share({
                      title: "Share Snippet",
                      text: "Share snippet with your friends",
                      url: getSnippetUrl(snippetId),
                    });
                  } else {
                    await navigator.clipboard.writeText(
                      getSnippetUrl(snippetId),
                    );
                  }
                } catch (error) {
                  if (
                    error instanceof Error &&
                    error.name === "AbortError"
                  ) {
                    return;
                  }

                  console.error(error);
                }
              }}
            >
              Other
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Move Folder Dialog */}
      <Dialog
        open={openMoveFolderDialog}
        onOpenChange={setOpenMoveFolderDialog}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-lg font-bold">
            <DialogTitle>Move Snippet</DialogTitle>

            <DialogDescription>
              Move snippet to another folder.
            </DialogDescription>
          </DialogHeader>

          <Field>
            <FieldLabel>
              <FolderOpen size={18} />
              Select Folder
            </FieldLabel>

            <Select
              value={selectedFolderId}
              onValueChange={(value) =>
                setSelectedFolderId(value as string)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a folder">
                  {
                    folderList.find(
                      (folder) => folder._id === selectedFolderId,
                    )?.name
                  }
                </SelectValue>
              </SelectTrigger>

              <SelectContent>
                {folderList.map((folder) => (
                  <SelectItem
                    key={folder._id}
                    value={folder._id}
                  >
                    <Folder
                      size={18}
                      color={folder.color}
                    />
                    {folder.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Button
            onClick={moveFolder}
            disabled={isLoading || !selectedFolderId}
          >
            Move Snippet
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
