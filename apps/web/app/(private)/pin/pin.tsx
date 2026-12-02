"use client";
import {
    AlertCircle,
    Bookmark,
    BookOpen,
    Clock3,
    Code2,
    FileText,
    Folder,
    LayoutGrid,
    List,
    MoreHorizontal,
    Pin,
    RefreshCw,
    Search,
    Star,
    X
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";

type Notebook = {
  _id: string;
  title: string;
  content: string;
  version: number;
  userId: string;
  isDeleted: boolean;
  isFav: boolean;
  isPinned: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};

type Snippet = {
  _id: string;
  title?: string;
  name?: string;
  content?: string;
  code?: string;
  language?: string;
  description?: string;
  isPinned?: boolean;
  updatedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
};

type FolderItem = {
  _id: string;
  name: string;
  title?: string;
  description?: string;
  isPinned?: boolean;
  updatedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
};

type PinData = {
  notebooks: Notebook[];
  snippets: Snippet[];
  folders: FolderItem[];
};

type ItemType = "notebook" | "snippet" | "folder";

type PinnedItem = {
  id: string;
  title: string;
  description: string;
  content: string;
  type: ItemType;
  updatedAt?: string;
  isFav?: boolean;
  language?: string;
};

const emptyData: PinData = {
  notebooks: [],
  snippets: [],
  folders: [],
};

const getPlainText = (html: string) => {
  if (!html) return "";

  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|h[1-6]|li|div)>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
};

const formatDate = (date?: string) => {
  if (!date) return "Recently";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Recently";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const getItemIcon = (type: ItemType) => {
  switch (type) {
    case "notebook":
      return BookOpen;
    case "snippet":
      return Code2;
    case "folder":
      return Folder;
  }
};

const getItemColor = (type: ItemType) => {
  switch (type) {
    case "notebook":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "snippet":
      return "bg-violet-500/10 text-violet-600 dark:text-violet-400";
    case "folder":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }
};

export default function PinPage() {
  const [data, setData] = useState<PinData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  const getPinnedItems = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/pin-items`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!res.ok) {
        throw new Error("Unable to load your pinned items.");
      }

      const result = await res.json();

      setData({
        notebooks: result.data?.notebooks ?? [],
        snippets: result.data?.snippets ?? [],
        folders: result.data?.folders ?? [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getPinnedItems();
  }, [getPinnedItems]);

  // Convert all resources into a common format.
  const allItems = useMemo<PinnedItem[]>(() => {
    const notebooks: PinnedItem[] = data.notebooks.map((item) => ({
      id: item._id,
      title: item.title,
      description: getPlainText(item.content).slice(0, 180),
      content: item.content,
      type: "notebook",
      updatedAt: item.updatedAt,
      isFav: item.isFav,
    }));

    const snippets: PinnedItem[] = data.snippets.map((item) => ({
      id: item._id,
      title: item.title || item.name || "Untitled snippet",
      description:
        item.description ||
        String(item.code || item.content || "").slice(0, 180),
      content: String(item.code || item.content || ""),
      type: "snippet",
      updatedAt: item.updatedAt,
      language: item.language,
    }));

    const folders: PinnedItem[] = data.folders.map((item) => ({
      id: item._id,
      title: item.name || item.title || "Untitled folder",
      description: item.description || "Your saved folder",
      content: "",
      type: "folder",
      updatedAt: item.updatedAt,
    }));

    return [...notebooks, ...snippets, ...folders].sort(
      (a, b) =>
        new Date(b.updatedAt || 0).getTime() -
        new Date(a.updatedAt || 0).getTime()
    );
  }, [data]);

  // Search and filter.
  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());

      const matchesTab =
        activeTab === "all" || item.type === activeTab;

      return matchesSearch && matchesTab;
    });
  }, [allItems, search, activeTab]);

  const stats = [
    {
      title: "Total pinned",
      value: allItems.length,
      icon: Bookmark,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Notebooks",
      value: data.notebooks.length,
      icon: BookOpen,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Snippets",
      value: data.snippets.length,
      icon: Code2,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      title: "Folders",
      value: data.folders.length,
      icon: Folder,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  
return (
  <main className="min-h-screen space-y-6 p-3 md:p-6 lg:p-8">
    {/* Page heading */}
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Pinned Items
        </h1>

        <p className="text-sm text-muted-foreground">
          Quickly access your important notebooks, snippets and folders.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline" className="gap-2 px-3 py-2">
          <Pin className="size-3.5" />
          {allItems.length} pinned
        </Badge>

        <Button
          variant="outline"
          size="sm"
          onClick={getPinnedItems}
          disabled={loading}
        >
          <RefreshCw
            className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>
    </div>

    {/* Statistics */}
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card key={stat.title} className="shadow-none">
            <CardContent className="flex items-center gap-3 p-4">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
              >
                <Icon className="size-5" />
              </div>

              <div>
                <p className="text-2xl font-bold tabular-nums">
                  {loading ? (
                    <Skeleton className="h-7 w-10" />
                  ) : (
                    stat.value
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stat.title}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>

    {/* Search and view controls */}
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          placeholder="Search pinned items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 pl-9 pr-9"
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-label="Clear search"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          {filteredItems.length} results
        </span>

        <div className="flex items-center rounded-lg border p-1">
          <Button
            size="icon"
            variant={view === "grid" ? "secondary" : "ghost"}
            className="size-8"
            onClick={() => setView("grid")}
          >
            <LayoutGrid className="size-4" />
          </Button>

          <Button
            size="icon"
            variant={view === "list" ? "secondary" : "ghost"}
            className="size-8"
            onClick={() => setView("list")}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>
    </div>

    {/* Category tabs */}
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="w-full"
    >
      <TabsList className="h-auto w-full justify-start gap-2 overflow-x-auto rounded-none border-b bg-transparent p-0">
        {[
          { value: "all", label: "All items", count: allItems.length },
          { value: "notebook", label: "Notebooks", count: data.notebooks.length },
          { value: "snippet", label: "Snippets", count: data.snippets.length },
          { value: "folder", label: "Folders", count: data.folders.length },
        ].map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="gap-2 rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            {tab.label}
            <Badge variant="secondary" className="px-1.5 text-[10px]">
              {tab.count}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value={activeTab} className="mt-5">
        {error ? (
          <Card className="shadow-none">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertCircle className="size-9 text-destructive" />

              <h3 className="font-semibold">
                Couldn&apos;t load pinned items
              </h3>

              <p className="text-sm text-muted-foreground">
                {error}
              </p>

              <Button onClick={getPinnedItems} variant="outline">
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="shadow-none">
                <CardContent className="space-y-4 p-5">
                  <Skeleton className="h-10 w-10 rounded-xl" />
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-4 w-28" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <Card className="border-dashed shadow-none">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
                <Bookmark className="size-7 text-muted-foreground" />
              </div>

              <h3 className="text-lg font-semibold">
                {search ? "No matching items found" : "Nothing pinned yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                {search
                  ? "Try searching with another keyword."
                  : "Pin your important notebooks, snippets and folders to find them here."}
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
            </CardContent>
          </Card>
        ) : (
          <div
            className={
              view === "grid"
                ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                : "space-y-3"
            }
          >
            {filteredItems.map((item) => {
              const Icon = getItemIcon(item.type);

              return (
                <Card
                  key={`${item.type}-${item.id}`}
                  className="group shadow-none transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <CardContent className="p-5">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${getItemColor(item.type)}`}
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

                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-8 shrink-0"
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              navigator.clipboard.writeText(item.id)
                            }
                          >
                            <FileText className="mr-2 size-4" />
                            Copy item ID
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <p className="line-clamp-3 min-h-15 text-sm leading-relaxed text-muted-foreground">
                      {item.description || "No description available."}
                    </p>

                    {item.type === "snippet" && item.language && (
                      <div className="mt-3">
                        <Badge variant="secondary" className="font-mono text-xs">
                          {item.language}
                        </Badge>
                      </div>
                    )}

                    <Separator className="my-4" />

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock3 className="size-3.5" />
                        Updated {formatDate(item.updatedAt)}
                      </div>

                      <div className="flex items-center gap-2">
                        {item.isFav && (
                          <Star className="size-4 fill-amber-500 text-amber-500" />
                        )}

                        <Badge variant="outline" className="gap-1 text-[10px]">
                          <Pin className="size-3" />
                          Pinned
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </TabsContent>
    </Tabs>
  </main>
);

}
