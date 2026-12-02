"use client";
import NotebookCard from "@/components/notebook/notebook-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  NotebookPen,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  __v: number;
}
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};
const cardVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.96,
    transition: {
      duration: 0.2,
    },
  },
};
const fadeVariants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.2,
    },
  },
};
const getPlainText = (html: string) => {
  if (!html) return "";
  if (typeof window === "undefined") {
    return html
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

function NotebookSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="size-10 rounded-xl" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </CardHeader>
      <CardFooter className="justify-between border-t pt-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-16" />
      </CardFooter>
    </Card>
  );
}
function EmptyState({
  search,
  onClear,
}: {
  search: string;
  onClear: () => void;
}) {
  return (
    <motion.div
      variants={fadeVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <Card className="border-dashed shadow-none">
        <CardContent className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 14,
            }}
            className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-muted"
          >
            {search ? (
              <Search className="size-7 text-muted-foreground" />
            ) : (
              <NotebookPen className="size-7 text-muted-foreground" />
            )}
          </motion.div>
          <h3 className="text-lg font-semibold">
            {search ? "No notebooks found" : "Your workspace is empty"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {search
              ? "We couldn't find any notebooks matching your search. Try another keyword."
              : "Create your first notebook and start organizing your thoughts and ideas."}
          </p>
          {search ? (
            <Button variant="outline" className="mt-6" onClick={onClear}>
              Clear Search
            </Button>
          ) : (
            <Button className="mt-6">
              <Link href="/notebook/create">
                <Plus className="mr-2 size-4" />
                Create Notebook
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
export default function Notebook() {
  const [notebooks, setNotebooks] = useState<NotebookType[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const getNotebooks = useCallback(async (signal?: AbortSignal) => {
    try {
      setError("");
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!apiUrl) {
        throw new Error("API URL is not configured.");
      }
      const res = await fetch(`${apiUrl}/api/get-notebook`, {
        credentials: "include",
        cache: "no-store",
        signal,
      });
      if (!res.ok) {
        throw new Error("Unable to fetch your notebooks. Please try again.");
      }
      const response = await res.json();
      const data = Array.isArray(response) ? response : response.data;
      if (!Array.isArray(data)) {
        throw new Error("Invalid notebook response from server.");
      }
      if (!signal?.aborted) {
        setNotebooks(data);
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      if (!signal?.aborted) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching notebooks.",
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getNotebooks(controller.signal);
    return () => {
      controller.abort();
    };
  }, [getNotebooks]);
  const filteredNotebooks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return notebooks;
    return notebooks.filter((notebook) => {
      const title = notebook.title?.toLowerCase() || "";
      const content = getPlainText(notebook.content).toLowerCase();
      return title.includes(query) || content.includes(query);
    });
  }, [notebooks, search]);
  const handleRefresh = () => {
    getNotebooks();
  };

  return (
    <div className="w-full space-y-8 p-3 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Notebooks</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your notes, organize your thoughts and ideas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh notebooks"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <Button>
            <Plus className="mr-2 size-4" />
            <Link href="/notebook/create">New Notebook</Link>
          </Button>
        </div>
      </motion.div>
      {/* Search Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="text-lg font-semibold">All Notebooks</h2>
          <p className="text-sm text-muted-foreground">
            {loading
              ? "Loading your notebooks..."
              : `${filteredNotebooks.length} ${
                  filteredNotebooks.length === 1 ? "notebook" : "notebooks"
                } found`}
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search notebooks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 pl-9"
          />
        </div>
      </motion.div>
      {/* Error State */}
      <AnimatePresence mode="wait">
        {error && !loading && (
          <motion.div
            key="error"
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <Card className="border-destructive/30 shadow-none">
              <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
                  <AlertCircle className="size-6 text-destructive" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold">Unable to load notebooks</h3>
                  <p className="max-w-md text-sm text-muted-foreground">
                    {error}
                  </p>
                </div>
                <Button variant="outline" onClick={handleRefresh}>
                  <RefreshCw className="mr-2 size-4" />
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Loading Skeleton */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <NotebookSkeleton key={index} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      {/* Notebook Grid / Empty State */}
      {!loading && !error && (
        <AnimatePresence mode="wait">
          {filteredNotebooks.length === 0 ? (
            <EmptyState
              key="empty"
              search={search}
              onClear={() => setSearch("")}
            />
          ) : (
            <motion.div
              key="notebook-grid"
              layout
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="columns-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredNotebooks.map((notebook) => {
                  return (
                    <motion.div
                      key={notebook._id}
                      layout
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="h-full"
                    >
                      <NotebookCard
                        notebook={notebook}
                        refreshNotebook={getNotebooks}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
