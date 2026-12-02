"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Edit,
    ExternalLink,
    MoreVertical,
    Pin,
    Star,
    Trash,
} from "lucide-react";
import DOMPurify from "dompurify";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
interface NotebookType {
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
export default function NotebookCard({
    notebook,
    refreshNotebook,
}: {
    notebook: NotebookType;
    refreshNotebook: () => Promise<void>;
}) {
    const router = useRouter();
    const handleDelete = async (id: string) => {
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/delete-notebook/${id}`,
                {
                    method: "POST",
                    credentials: "include",
                },
            );
            if (!res.ok) {
                throw new Error("Delete failed");
            }
            toast.add({
                title: "Notebook deleted successfully",
                description: "Your notebook has been deleted.",
                type: "success",
            });
            await refreshNotebook();
        } catch (error) {
            if (error instanceof Error) {
                toast.add({
                    title: "Failed to delete notebook",
                    description: error.message,
                    type: "error",
                });
                return;
            } else {
                toast.add({
                    title: "Failed to delete notebook",
                    description: "Please try again.",
                    type: "error",
                });
                return;
            }
        }
    };
    const handleEdit = (id: string) => {
        router.push(`/notebook/edit/${id}`);
    };
    const handlePin = async (id: string) => {
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/pin-notebook/${id}`,
                { method: "POST", credentials: "include" },
            );
            if (!res.ok) {
                throw new Error("Error to pin notebook");
            }
            const { data } = await res.json();
            toast.add({
                title: `Notebook ${data.isPinned ? "pinned" : "unpinned"} successfully`,
                description: "Your notebook has been updated successfully.",
                type: "success",
            });
            await refreshNotebook();
        } catch (error) {
            if (error instanceof Error) {
                toast.add({
                    title: "Error",
                    description: error.message,
                    type: "error",
                });
                return;
            } else {
                toast.add({
                    title: "Error",
                    description: "Internal Server Error, Please try Again.",
                    type: "error",
                });
            }
        }
    };
    const handleFav = async (id: string) => {
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/fav-notebook/${id}`,
                { method: "POST", credentials: "include" },
            );
            if (!res.ok) {
                throw new Error("Error to Favorited notebook");
            }
            const { data } = await res.json();
            toast.add({
                title: `Notebook ${data.isFavorite ? "Favorited" : "Unfavorited"} successfully`,
                description: "Your notebook has been updated successfully.",
                type: "success",
            });
            await refreshNotebook();
        } catch (error) {
            if (error instanceof Error) {
                toast.add({
                    title: "Error",
                    description: error.message,
                    type: "error",
                });
                return;
            }
            toast.add({
                title: "Error",
                description: "Internal Server Error, Please try Again.",
                type: "error",
            });
        }
    };
    return (
        <ContextMenu>
            <ContextMenuTrigger>
                <Card
                    className="mb-4 mt-0"
                    style={{ background: notebook?.color ?? "#fff" }}
                >
                    <CardContent>
                        {/* header */}
                        <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground truncate">
                                {notebook.title}
                            </p>
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className={"ml-2"}
                                        >
                                            <MoreVertical />
                                        </Button>
                                    }
                                />
                                <DropdownMenuContent className={"w-fit"}>
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel>
                                            Actions
                                        </DropdownMenuLabel>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                router.push(
                                                    `/notebook/${notebook._id}`,
                                                )
                                            }
                                        >
                                            <ExternalLink />
                                            Open
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleEdit(notebook._id)
                                            }
                                        >
                                            <Edit />
                                            Edit Notebook
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handlePin(notebook._id)
                                            }
                                        >
                                            <Pin />
                                            {notebook.isPinned === "true"
                                                ? "Unpin Notebook"
                                                : "Pin Notebook"}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleFav(notebook._id)
                                            }
                                        >
                                            <Star />
                                            {notebook.isFav === "true"
                                                ? "Unfavorite Notebook"
                                                : "Favorite Notebook"}
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            variant="destructive"
                                            onClick={() =>
                                                handleDelete(notebook._id)
                                            }
                                        >
                                            <Trash />
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        {/* content preview */}
                        <div
                            className="py-3 leading-relaxed font-medium max-h-60 overflow-hidden"
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(notebook.content),
                            }}
                        />
                        {/* actions */}
                        <div className="flex justify-end gap-3">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={async () =>
                                    await handlePin(notebook._id)
                                }
                            >
                                <Pin
                                    className={
                                        notebook.isPinned ? "fill-current" : ""
                                    }
                                />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={async () =>
                                    await handleFav(notebook._id)
                                }
                            >
                                <Star
                                    className={
                                        notebook.isFav ? "fill-current" : ""
                                    }
                                />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-52">
                <ContextMenuGroup>
                    <ContextMenuLabel>Actions</ContextMenuLabel>
                    <ContextMenuItem>
                        <Link
                            href={`/notebook/${notebook._id}`}
                            className="flex cursor-pointer items-center"
                        >
                            <ExternalLink className="mr-2 size-4" />
                            Open
                        </Link>
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => handleEdit(notebook._id)}>
                        <Edit />
                        Edit Notebook
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => handlePin(notebook._id)}>
                        <Pin className="size-4" />
                        {notebook.isPinned === "true"
                            ? "Unpin Notebook"
                            : "Pin Notebook"}
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => handleFav(notebook._id)}>
                        <Star className=" size-4" />
                        {notebook.isFav === "true"
                            ? "Unfavorite Notebook"
                            : "Favorite Notebook"}
                    </ContextMenuItem>
                </ContextMenuGroup>
                <ContextMenuGroup>
                    <ContextMenuGroup>
                        <ContextMenuLabel>Danger</ContextMenuLabel>
                        <ContextMenuItem
                            variant="destructive"
                            onClick={async () =>
                                await handleDelete(notebook._id)
                            }
                        >
                            <Trash />
                            Delete
                        </ContextMenuItem>
                    </ContextMenuGroup>
                </ContextMenuGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
}
