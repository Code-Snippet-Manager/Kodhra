"use client";

import {
    AlertCircle,
    Calendar,
    Code2,
    FileText,
    Folder,
    Grid2X2,
    List,
    RefreshCw,
    Search,
    Star,
    X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

type Notebook = {
    _id: string;
    title: string;
    content: string;
    version?: number;
    userId?: string;
    isDeleted?: boolean;
    isFav?: boolean;
    isPinned?: boolean;
    isPublic?: boolean;
    createdAt: string;
    updatedAt: string;
};

type Snippet = {
    _id: string;
    title: string;
    content?: string;
    language?: string;
    isFav?: boolean;
    createdAt: string;
    updatedAt: string;
};

type FolderItem = {
    _id: string;
    name: string;
    description?: string;
    isFav?: boolean;
    createdAt: string;
    updatedAt: string;
};

type FavData = {
    notebooks: Notebook[];
    snippets: Snippet[];
    folders: FolderItem[];
};

type FavItem = {
    id: string;
    title: string;
    description: string;
    type: "notebook" | "snippet" | "folder";
    updatedAt: string;
};

const EMPTY_DATA: FavData = {
    notebooks: [],
    snippets: [],
    folders: [],
};

export default function FavPage() {
    const [data, setData] = useState<FavData>(EMPTY_DATA);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [view, setView] = useState<"grid" | "list">("grid");

    const fetchFavItems = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/fav-items`,
                {
                    method: "GET",
                    credentials: "include",
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to fetch favorite items",
                );
            }

            setData({
                notebooks: result.data?.notebooks || [],
                snippets: result.data?.snippets || [],
                folders: result.data?.folders || [],
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while fetching favorite items.",
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchFavItems();
    }, [fetchFavItems]);

    const getPlainText = (html?: string) => {
        if (!html) return "No description available";

        return (
            html
                .replace(/<[^>]*>/g, " ")
                .replace(/&nbsp;/g, " ")
                .replace(/&amp;/g, "&")
                .replace(/&#39;/g, "'")
                .replace(/&quot;/g, '"')
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 140) || "No description available"
        );
    };
    const allItems = useMemo<FavItem[]>(() => {
        const notebooks: FavItem[] = data.notebooks.map((item) => ({
            id: item._id,
            title: item.title,
            description: getPlainText(item.content),
            type: "notebook",
            updatedAt: item.updatedAt,
        }));

        const snippets: FavItem[] = data.snippets.map((item) => ({
            id: item._id,
            title: item.title,
            description: item.content || item.language || "Code snippet",
            type: "snippet",
            updatedAt: item.updatedAt,
        }));

        const folders: FavItem[] = data.folders.map((item) => ({
            id: item._id,
            title: item.name,
            description: item.description || "Folder",
            type: "folder",
            updatedAt: item.updatedAt,
        }));

        return [...notebooks, ...snippets, ...folders];
    }, [data]);

    const stats = useMemo(
        () => ({
            total: allItems.length,
            notebooks: data.notebooks.length,
            snippets: data.snippets.length,
            folders: data.folders.length,
        }),
        [allItems.length, data],
    );

    const filteredItems = useMemo(() => {
        return allItems.filter((item) => {
            const matchesSearch =
                item.title.toLowerCase().includes(search.toLowerCase()) ||
                item.description.toLowerCase().includes(search.toLowerCase());

            const matchesTab = activeTab === "all" || item.type === activeTab;

            return matchesSearch && matchesTab;
        });
    }, [allItems, search, activeTab]);

    const formatDate = (date: string) => {
        if (!date) return "Recently updated";

        return new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(new Date(date));
    };

    const getItemIcon = (type: FavItem["type"]) => {
        switch (type) {
            case "notebook":
                return FileText;
            case "snippet":
                return Code2;
            case "folder":
                return Folder;
        }
    };

    const getItemColor = (type: FavItem["type"]) => {
        switch (type) {
            case "notebook":
                return "text-blue-500 bg-blue-500/10";
            case "snippet":
                return "text-purple-500 bg-purple-500/10";
            case "folder":
                return "text-amber-500 bg-amber-500/10";
        }
    };

    const getItemHref = (item: FavItem) => {
        // Update these paths if your actual detail routes differ.
        switch (item.type) {
            case "notebook":
                return `/notebooks/${item.id}`;
            case "snippet":
                return `/snippets/${item.id}`;
            case "folder":
                return `/folders/${item.id}`;
        }
    };

    return (
        <div className="w-full space-y-6 p-4 sm:p-6">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Library</span>
                        <span>/</span>
                        <span className="text-foreground">Favorites</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-500/10">
                            <Star className="size-5 fill-yellow-500 text-yellow-500" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Favorites
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                All your favorite notebooks, snippets and
                                folders in one place.
                            </p>
                        </div>
                    </div>
                </div>

                <Button
                    variant="outline"
                    onClick={() => fetchFavItems(true)}
                    disabled={loading || refreshing}
                >
                    <RefreshCw
                        className={`mr-2 size-4 ${
                            refreshing ? "animate-spin" : ""
                        }`}
                    />
                    Refresh
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    {
                        label: "Total Favorites",
                        value: stats.total,
                        icon: Star,
                        color: "text-yellow-500 bg-yellow-500/10",
                    },
                    {
                        label: "Notebooks",
                        value: stats.notebooks,
                        icon: FileText,
                        color: "text-blue-500 bg-blue-500/10",
                    },
                    {
                        label: "Snippets",
                        value: stats.snippets,
                        icon: Code2,
                        color: "text-purple-500 bg-purple-500/10",
                    },
                    {
                        label: "Folders",
                        value: stats.folders,
                        icon: Folder,
                        color: "text-amber-500 bg-amber-500/10",
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Card key={stat.label}>
                            <CardContent className="flex items-center gap-3 p-4">
                                <div
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${stat.color}`}
                                >
                                    <Icon className="size-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-2xl font-semibold">
                                        {stat.value}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {stat.label}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Search and view controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search your favorites..."
                        className="pl-9 pr-9"
                    />

                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            aria-label="Clear search"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant={view === "grid" ? "secondary" : "outline"}
                        size="icon"
                        onClick={() => setView("grid")}
                        aria-label="Grid view"
                    >
                        <Grid2X2 className="size-4" />
                    </Button>

                    <Button
                        variant={view === "list" ? "secondary" : "outline"}
                        size="icon"
                        onClick={() => setView("list")}
                        aria-label="List view"
                    >
                        <List className="size-4" />
                    </Button>
                </div>
            </div>

            {/* Tabs and items */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
                    <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
                    <TabsTrigger value="notebook">
                        Notebooks ({stats.notebooks})
                    </TabsTrigger>
                    <TabsTrigger value="snippet">
                        Snippets ({stats.snippets})
                    </TabsTrigger>
                    <TabsTrigger value="folder">
                        Folders ({stats.folders})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-5">
                    {loading ? (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <Card key={index} className="animate-pulse">
                                    <CardContent className="space-y-4 p-5">
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 rounded-lg bg-muted" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 w-2/3 rounded bg-muted" />
                                                <div className="h-3 w-1/3 rounded bg-muted" />
                                            </div>
                                        </div>
                                        <div className="h-3 w-full rounded bg-muted" />
                                        <div className="h-3 w-2/3 rounded bg-muted" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
                            <AlertCircle className="mb-3 size-10 text-destructive" />
                            <h3 className="font-semibold">
                                Unable to load favorites
                            </h3>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                {error}
                            </p>
                            <Button
                                className="mt-4"
                                variant="outline"
                                onClick={() => fetchFavItems()}
                            >
                                <RefreshCw className="mr-2 size-4" />
                                Try again
                            </Button>
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-16 text-center">
                            <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
                                {search ? (
                                    <Search className="size-6 text-muted-foreground" />
                                ) : (
                                    <Star className="size-6 text-muted-foreground" />
                                )}
                            </div>

                            <h3 className="font-semibold">
                                {search
                                    ? "No matching favorites"
                                    : activeTab === "all"
                                      ? "No favorites yet"
                                      : `No favorite ${activeTab}s`}
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                {search
                                    ? "Try searching with a different keyword."
                                    : "Items you mark as favorite will appear here."}
                            </p>

                            {search && (
                                <Button
                                    variant="outline"
                                    className="mt-4"
                                    onClick={() => setSearch("")}
                                >
                                    Clear search
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div
                            className={
                                view === "grid"
                                    ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                                    : "flex flex-col gap-3"
                            }
                        >
                            {filteredItems.map((item) => {
                                const Icon = getItemIcon(item.type);

                                return (
                                    <Card
                                        key={`${item.type}-${item.id}`}
                                        className="group transition-colors hover:border-primary/40"
                                    >
                                        <CardContent className="p-5">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div
                                                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${getItemColor(item.type)}`}
                                                    >
                                                        <Icon className="size-5" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <h3 className="truncate font-semibold">
                                                            {item.title}
                                                        </h3>
                                                        <p className="text-xs capitalize text-muted-foreground">
                                                            {item.type}
                                                        </p>
                                                    </div>
                                                </div>

                                                <Star className="size-4 shrink-0 fill-yellow-500 text-yellow-500" />
                                            </div>

                                            <p
                                                className={`mt-4 text-sm text-muted-foreground ${
                                                    view === "list"
                                                        ? "line-clamp-1"
                                                        : "line-clamp-2"
                                                }`}
                                            >
                                                {item.description ||
                                                    "No description available"}
                                            </p>

                                            <div className="mt-5 flex items-center justify-between border-t pt-3">
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <Calendar className="size-3.5" />
                                                    {formatDate(item.updatedAt)}
                                                </div>

                                                <Link href={getItemHref(item)}>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-8 text-xs"
                                                    >
                                                        Open
                                                        <span className="ml-1">
                                                            →
                                                        </span>
                                                    </Button>
                                                </Link>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}

                    {!loading && !error && filteredItems.length > 0 && (
                        <p className="mt-5 text-center text-xs text-muted-foreground">
                            Showing {filteredItems.length} of {stats.total}{" "}
                            favorite items
                        </p>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
