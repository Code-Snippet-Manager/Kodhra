"use client";

import FolderCard from "@/components/folder/folder-card";
import NotebookCard, { NotebookType } from "@/components/notebook/notebook-card";
import SnippetCard from "@/components/snippets/snippet-card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { fetchData } from "@/lib/fetch";
import { Folder } from "@/types/folder";
import { Snippets } from "@/types/snippet";
import { format } from "date-fns";
import { CalendarRange, Code2, Folder as FolderIcon, LoaderCircle, NotebookPen, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DateRange } from "react-day-picker";

type SearchType = "all" | "snippet" | "folder" | "notebook";
type SearchMode = "universal" | "explore";

export default function SearchPage({ mode = "universal" }: { mode?: SearchMode }) {
  const [query, setQuery] = useState("");
  const [date, setDate] = useState<DateRange | undefined>();
  const [language, setLanguage] = useState("all");
  const [folderId, setFolderId] = useState("all");
  const [type, setType] = useState<SearchType>(mode === "explore" ? "snippet" : "all");
  const [snippets, setSnippets] = useState<Snippets[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [notebooks, setNotebooks] = useState<NotebookType[]>([]);
  const [folderOptions, setFolderOptions] = useState<{ _id: string; name: string }[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const requestId = useRef(0);

  const loadResults = useCallback(
    async (filters: {
      query: string;
      type: SearchType;
      language: string;
      folderId: string;
      date?: DateRange;
    }, signal?: AbortSignal) => {
      const currentRequest = ++requestId.current;
      const params = new URLSearchParams({
        query: filters.query.trim(),
        type: mode === "explore" ? "snippet" : filters.type,
      });
      if (filters.language !== "all") params.set("language", filters.language);
      if (filters.folderId !== "all") params.set("folderId", filters.folderId);
      if (filters.date?.from) {
        params.set("startDate", filters.date.from.toISOString());
      }
      if (filters.date?.to) {
        const endOfSelectedDay = new Date(filters.date.to);
        endOfSelectedDay.setHours(23, 59, 59, 999);
        params.set("endDate", endOfSelectedDay.toISOString());
      }

      setLoading(true);
      setError("");
      try {
        const { data } = await fetchData({
          url: `discover/search?${params.toString()}`,
          method: "GET",
          cache: "no-store",
          signal,
        });
        if (currentRequest !== requestId.current) return;
        if (!data || typeof data !== "object") {
          throw new Error("Invalid search response from server.");
        }
        const results = data as {
          snippets?: Snippets[];
          folders?: Folder[];
          notebooks?: Omit<NotebookType, "isDeleted" | "isFav" | "isPinned" | "__v">[];
          languages?: string[];
          folderOptions?: { _id: string; name: string }[];
        };
        setSnippets(Array.isArray(results.snippets) ? results.snippets : []);
        setFolders(Array.isArray(results.folders) ? results.folders : []);
        setNotebooks(
          Array.isArray(results.notebooks)
            ? results.notebooks.map((notebook) => ({
                ...notebook,
                isDeleted: false,
                isFav: false,
                isPinned: false,
                __v: 0,
              }))
            : [],
        );
        setLanguages(Array.isArray(results.languages) ? results.languages : []);
        setFolderOptions(Array.isArray(results.folderOptions) ? results.folderOptions : []);
        setHasSearched(true);
      } catch (searchError) {
        if (searchError instanceof Error && searchError.name === "AbortError") return;
        if (currentRequest !== requestId.current) return;
        setError(
          searchError instanceof Error
            ? searchError.message
            : "Unable to search public content.",
        );
      } finally {
        if (currentRequest === requestId.current) setLoading(false);
      }
    },
    [mode],
  );

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadResults({
      query: "",
      type: mode === "explore" ? "snippet" : "all",
      language: "all",
      folderId: "all",
    }, controller.signal);
    return () => controller.abort();
  }, [loadResults, mode]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadResults({ query, type, language, folderId, date });
  };

  const selectType = (nextType: SearchType) => {
    setType(nextType);
    void loadResults({ query, type: nextType, language, folderId, date });
  };

  const totalResults =
    (type === "all" || type === "snippet" ? snippets.length : 0) +
    (type === "all" || type === "folder" ? folders.length : 0) +
    (type === "all" || type === "notebook" ? notebooks.length : 0);
  const dateLabel = !date?.from
    ? "Select date range"
    : date.to
      ? `${format(date.from, "PP")} - ${format(date.to, "PP")}`
      : format(date.from, "PPP");

  return (
    <main className="space-y-5 p-3">
      <div>
        <h1 className="text-sm text-muted-foreground">
          {mode === "explore" ? "Explore Public Snippets" : "Universal Search"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "explore"
            ? "Discover snippets that their authors have made public."
            : "Search publicly shared snippets, folders, and notebooks."}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <FieldSet className="flex flex-row flex-wrap items-end gap-3">
          <Field className="min-w-56 flex-1">
            <Label htmlFor="public-search-query">Search</Label>
            <Input
              id="public-search-query"
              maxLength={100}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles, descriptions, code, and notebook content..."
            />
          </Field>
          <Field className="w-full sm:w-52">
            <Label>Language</Label>
            <Select value={language} onValueChange={(value) => setLanguage(value as string)}>
              <SelectTrigger>
                <SelectValue placeholder="All languages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All languages</SelectItem>
                {languages.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {mode !== "explore" && (
            <Field className="w-full sm:w-52">
              <Label>Public folder</Label>
              <Select value={folderId} onValueChange={(value) => setFolderId(value as string)}>
                <SelectTrigger>
                  <SelectValue placeholder="All public folders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All public folders</SelectItem>
                  {folderOptions.map((folder) => (
                    <SelectItem key={folder._id} value={folder._id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
          <Field className="w-full sm:w-60">
            <Label>Date range</Label>
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  />
                }
              >
                <CalendarRange className="mr-2 size-4 text-muted-foreground" />
                <span className={!date?.from ? "text-muted-foreground" : ""}>
                  {dateLabel}
                </span>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  captionLayout="dropdown"
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                />
                {date && (
                  <div className="border-t p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => setDate(undefined)}
                    >
                      <X className="mr-2 size-4" />
                      Clear dates
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
          </Field>
          <Button type="submit" className="w-fit" disabled={loading}>
            {loading ? <LoaderCircle className="animate-spin" /> : <Search />}
            Search
          </Button>
        </FieldSet>
      </form>

      {mode !== "explore" && (
        <div className="flex flex-wrap gap-2">
          {([
            ["all", "All"],
            ["snippet", "Snippets"],
            ["folder", "Folders"],
            ["notebook", "Notebooks"],
          ] as const).map(([value, label]) => (
            <Button
              key={value}
              type="button"
              variant={type === value ? "default" : "outline"}
              size="sm"
              onClick={() => selectType(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      )}

      <Separator />

      {error && (
        <Card className="border-destructive/40">
          <CardContent className="p-4 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}

      {loading && !hasSearched && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Loading public content...
        </div>
      )}

      {!loading && !error && hasSearched && totalResults === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <Search className="size-8 text-muted-foreground" />
          <p className="font-medium">No public content found</p>
          <p className="text-sm text-muted-foreground">
            Try another search term or adjust your filters.
          </p>
        </div>
      )}

      {(type === "all" || type === "snippet") && snippets.length > 0 && (
        <section className="space-y-3">
          {type === "all" && (
            <h2 className="flex items-center gap-2 font-semibold">
              <Code2 className="size-4" /> Snippets ({snippets.length})
            </h2>
          )}
          <div className="columns-1 gap-3 md:columns-2">
            {snippets.map((snippet) => (
              <SnippetCard
                key={snippet._id}
                item={snippet}
                setSnippets={setSnippets}
                readOnly
              />
            ))}
          </div>
        </section>
      )}

      {(type === "all" || type === "folder") && folders.length > 0 && (
        <section className="space-y-3">
          {type === "all" && (
            <h2 className="flex items-center gap-2 font-semibold">
              <FolderIcon className="size-4" /> Folders ({folders.length})
            </h2>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {folders.map((folder) => (
              <FolderCard
                key={folder._id}
                folder={folder}
                checkboxEnabled={false}
                readOnly
              />
            ))}
          </div>
        </section>
      )}

      {(type === "all" || type === "notebook") && notebooks.length > 0 && (
        <section className="space-y-3">
          {type === "all" && (
            <h2 className="flex items-center gap-2 font-semibold">
              <NotebookPen className="size-4" /> Notebooks ({notebooks.length})
            </h2>
          )}
          <div className="columns-1 gap-3 md:columns-2 xl:columns-3">
            {notebooks.map((notebook) => (
              <NotebookCard
                key={notebook._id}
                notebook={notebook}
                readOnly
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
