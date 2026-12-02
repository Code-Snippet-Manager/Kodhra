"use client";
import FolderCard from "@/components/folder/folder-card";
import SnippetCard from "@/components/snippets/snippet-card";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Folder } from "@/types/folder";
import { Snippets } from "@/types/snippet";
import {
  Code2,
  Folder as FolderIcon,
  FolderOpen,
  RefreshCw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function ViewFolder() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const folderName = searchParams.get("folderName");
  const [folders, setFolders] = useState<Folder[]>([]);
  const [snippets, setSnippets] = useState<Snippets[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [] = useState<"grid" | "list">("grid");
  const getSnippetChildren = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/folder-children/${id}`,
        {
          method: "GET",
          credentials: "include",
        },
      );
      if (!res.ok) {
        throw new Error("Unable to load folder contents.");
      }
      const response = await res.json();
      if (response.status !== "success") {
        throw new Error(response.message || "Unable to load folder contents.");
      }
      const data = response.data;
      setFolders(data.folders ?? []);
      setSnippets(data.snippets ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getSnippetChildren();
  }, [getSnippetChildren]);
  const filteredFolders = folders.filter((folder) =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const filteredSnippets = snippets.filter((snippet) => {
    const query = searchQuery.toLowerCase();
    return (
      snippet.title.toLowerCase().includes(query) ||
      snippet.language.toLowerCase().includes(query) ||
      snippet.description?.toLowerCase().includes(query) ||
      snippet.tags?.some((tag) => tag.toLowerCase().includes(query))
    );
  });
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <Skeleton className="h-4 w-48" />
        <div className="space-y-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-5">
        <div className="size-14 rounded-full bg-destructive/10 flex items-center justify-center">
          <FolderOpen className="size-7 text-destructive" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="font-semibold text-lg">Unable to load folder</h2>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
        <Button onClick={getSnippetChildren} variant="outline">
          <RefreshCw className="size-4 mr-2" />
          Try again
        </Button>
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/folder" />}>
              Folders
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              <span className="capitalize">{folderName} </span>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {/* Folder Header */}

      {/* Folders Section */}
      {filteredFolders.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderIcon className="size-4 text-muted-foreground" />
              <h2 className="font-semibold">Folders</h2>
              <Badge variant="secondary">{filteredFolders.length}</Badge>
            </div>
          </div>
          <div className={"columns-4"}>
            {filteredFolders.map((folder) => (
              <FolderCard folder={folder} key={folder._id} />
            ))}
          </div>
        </section>
      )}
      {/* Snippets Section */}
      {filteredSnippets.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="size-4 text-muted-foreground" />
              <h2 className="font-semibold">Snippets</h2>
              <Badge variant="secondary">{filteredSnippets.length}</Badge>
            </div>
          </div>
          <div className={"columns-2"}>
            {filteredSnippets.map((snippet) => (
              <SnippetCard
                key={snippet._id}
                item={snippet as Snippets}
                setSnippets={setSnippets}
              />
            ))}
          </div>
        </section>
      )}
      {/* Empty State */}
      {filteredFolders.length === 0 && filteredSnippets.length === 0 && (
        <div className="border border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center gap-3">
          <div className="size-14 rounded-full bg-muted flex items-center justify-center">
            {searchQuery ? (
              <Search className="size-6 text-muted-foreground" />
            ) : (
              <FolderOpen className="size-6 text-muted-foreground" />
            )}
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold">
              {searchQuery ? "No results found" : "This folder is empty"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {searchQuery
                ? "Try searching with another keyword."
                : "Folders and snippets added here will appear in this section."}
            </p>
          </div>
          {searchQuery && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear search
            </Button>
          )}
        </div>
      )}
      {/* Footer */}
      <div className="pt-4 text-xs text-muted-foreground flex flex-wrap justify-between gap-2">
        <span>{folders.length + snippets.length} total items</span>
        <span>Powered by Kodhra</span>
      </div>
    </div>
  );
}

