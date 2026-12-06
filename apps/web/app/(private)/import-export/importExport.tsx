"use client";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Download,
  FileArchive,
  FileCode2,
  FileDown,
  FileJson,
  FolderUp,
  Loader2,
  Trash2,
  Upload,
  X
} from "lucide-react";
import React, { useCallback, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DraggableButton from "@/components/ui/xyz";
import { fetchData } from "@/lib/fetch";

type ImportFile = {
  id: string;
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
};


const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "cpp",
  "c",
  "html",
  "css",
  "jsx",
  "tsx",
  "json",
  "sql",
  "php",
  "go",
  "rust",
  "other",
];

const ACCEPTED_EXTENSIONS = [
  ".json",
  ".zip",
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".py",
  ".java",
  ".cpp",
  ".c",
  ".html",
  ".css",
  ".sql",
  ".php",
  ".go",
  ".rs",
];

export default function ImportExport() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<ImportFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [exportLanguage, setExportLanguage] = useState("all");
  const [exportFormat, setExportFormat] = useState("json");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [includeCode, setIncludeCode] = useState(true);
  const [includeDescription, setIncludeDescription] = useState(true);

  // Replace with your actual API endpoint.
  const IMPORT_API = "/api/snippets/import";
  const EXPORT_API = "/api/snippets/export";

  const validateFile = (file: File) => {
    const extension = "." + file.name.split(".").pop()?.toLowerCase();

    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      return "Unsupported file format.";
    }

    if (file.size > 20 * 1024 * 1024) {
      return "File size must be less than 20MB.";
    }

    return null;
  };

  const addFiles = useCallback((incomingFiles: FileList | File[]) => {
    const newFiles: ImportFile[] = Array.from(incomingFiles).map((file) => {
      const error = validateFile(file);

      return {
        id: crypto.randomUUID(),
        file,
        status: error ? "error" : "pending",
        progress: 0,
        error: error || undefined,
      };
    });

    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const clearFiles = () => setFiles([]);

  const importFiles = async () => {
    const pendingFiles = files.filter((file) => file.status === "pending");

    if (!pendingFiles.length) return;

    setIsImporting(true);

    for (const item of pendingFiles) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === item.id ? { ...f, status: "uploading", progress: 30 } : f,
        ),
      );

      try {
        const formData = new FormData();
        formData.append("file", item.file);

        await fetchData({
          url: IMPORT_API,
          method: "POST",
          body: formData,
        });

        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, status: "success", progress: 100 } : f,
          ),
        );
      } catch (error) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: "error",
                  error:
                    error instanceof Error ? error.message : "Import failed",
                }
              : f,
          ),
        );
      }
    }

    setIsImporting(false);
  };

  const exportSnippets = async () => {
    try {
      const params = new URLSearchParams();

      params.set("language", exportLanguage);
      params.set("format", exportFormat);
      params.set("includeCode", String(includeCode));
      params.set("includeDescription", String(includeDescription));

      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const { data } = await fetchData({
        url: `${EXPORT_API}?${params.toString()}`,
        responseType: "blob",
        setLoading: setIsExporting,
      });
      const blob = data as Blob;
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `kodhra-snippets.${exportFormat}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
    }
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;

  const completedCount = files.filter((f) => f.status === "success").length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 pb-10 p-3">
      <Tabs defaultValue="import" className="space-y-6">
        <TabsList className="grid h-11 w-full max-w-100 grid-cols-2">
          <TabsTrigger value="import" className="gap-2">
            <Upload className="h-4 w-4" />
            Import
          </TabsTrigger>

          <TabsTrigger value="export" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </TabsTrigger>
        </TabsList>

        {/* IMPORT */}
        <TabsContent value="import" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Selected files
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{files.length}</p>
                </div>
                <FileCode2 className="h-8 w-8 text-muted-foreground" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Ready to import
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{pendingCount}</p>
                </div>
                <Upload className="h-8 w-8 text-muted-foreground" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">Imported</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {completedCount}
                  </p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              </CardContent>
            </Card>
          </div>

          {/* Dropzone */}
          <Card>
            <CardHeader>
              <CardTitle>Upload snippets</CardTitle>
              <CardDescription>
                Drag and drop your files here or browse your computer.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex min-h-62.5 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-all ${
                  isDragging
                    ? "border-primary bg-primary/5 scale-[0.99]"
                    : "border-muted-foreground/25 hover:border-primary/60 hover:bg-muted/40"
                }`}
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Upload className="h-7 w-7 text-primary" />
                </div>

                <h3 className="text-base font-semibold">
                  {isDragging
                    ? "Drop your files here"
                    : "Drag & drop your files"}
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Or click to browse files from your computer
                </p>

                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  <FolderUp className="mr-2 h-4 w-4" />
                  Choose files
                </Button>

                <p className="mt-5 text-xs text-muted-foreground">
                  JSON, ZIP, JS, TS, JSX, TSX, PY, HTML, CSS and more
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Maximum file size: 20MB
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={ACCEPTED_EXTENSIONS.join(",")}
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Selected files */}
          {files.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-base">Selected files</CardTitle>
                  <CardDescription>
                    Review your files before importing.
                  </CardDescription>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFiles}
                  disabled={isImporting}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear all
                </Button>
              </CardHeader>

              <CardContent className="space-y-3">
                {files.map((item) => (
                  <div key={item.id} className="rounded-lg border p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        {item.file.name.endsWith(".zip") ? (
                          <FileArchive className="h-5 w-5" />
                        ) : item.file.name.endsWith(".json") ? (
                          <FileJson className="h-5 w-5" />
                        ) : (
                          <FileCode2 className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {item.file.name}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {(item.file.size / 1024).toFixed(1)} KB
                        </p>

                        {item.status === "uploading" && (
                          <Progress
                            value={item.progress}
                            className="mt-3 h-1.5"
                          />
                        )}

                        {item.error && (
                          <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {item.error}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {item.status === "success" && (
                          <Badge className="bg-emerald-600 hover:bg-emerald-600">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Imported
                          </Badge>
                        )}

                        {item.status === "pending" && (
                          <Badge variant="secondary">Ready</Badge>
                        )}

                        {item.status === "error" && (
                          <Badge variant="destructive">Failed</Badge>
                        )}

                        {item.status === "uploading" && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}

                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={isImporting}
                          onClick={() => removeFile(item.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                <Separator />

                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-xs text-muted-foreground">
                    {pendingCount} file(s) ready for import
                  </p>

                  <Button
                    onClick={importFiles}
                    disabled={isImporting || pendingCount === 0}
                  >
                    {isImporting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    {isImporting ? "Importing..." : "Import snippets"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Import instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Supported import formats
              </CardTitle>
            </CardHeader>

            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="flex gap-3">
                <FileJson className="h-6 w-6 shrink-0 text-orange-500" />
                <div>
                  <p className="text-sm font-medium">JSON</p>
                  <p className="text-xs text-muted-foreground">
                    Import structured snippet collections.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <FileArchive className="h-6 w-6 shrink-0 text-blue-500" />
                <div>
                  <p className="text-sm font-medium">ZIP</p>
                  <p className="text-xs text-muted-foreground">
                    Import multiple code files in one archive.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <FileCode2 className="h-6 w-6 shrink-0 text-green-500" />
                <div>
                  <p className="text-sm font-medium">Code files</p>
                  <p className="text-xs text-muted-foreground">
                    Import individual source files.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* EXPORT */}
        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Export snippets</CardTitle>
              <CardDescription>
                Customize your export and download your snippets whenever you
                need them.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Language */}
              <div className="space-y-2">
                <Label>Programming language</Label>

                <Select
                  value={exportLanguage}
                  onValueChange={(e) => setExportLanguage(e as string)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">All languages</SelectItem>
                    {LANGUAGES.map((language) => (
                      <SelectItem key={language} value={language}>
                        {language.charAt(0).toUpperCase() + language.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Date range */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  <Label>Date range</Label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="dateFrom"
                      className="text-xs text-muted-foreground"
                    >
                      From date
                    </Label>
                    <Input
                      id="dateFrom"
                      type="date"
                      value={dateFrom}
                      max={dateTo || undefined}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="dateTo"
                      className="text-xs text-muted-foreground"
                    >
                      To date
                    </Label>
                    <Input
                      id="dateTo"
                      type="date"
                      value={dateTo}
                      min={dateFrom || undefined}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Leave both dates empty to export snippets from all dates.
                </p>
              </div>

              <Separator />

              {/* Export format */}
              <div className="space-y-3">
                <Label>Export format</Label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setExportFormat("json")}
                    className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                      exportFormat === "json"
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <FileJson className="h-7 w-7 text-orange-500" />
                    <div>
                      <p className="text-sm font-medium">JSON</p>
                      <p className="text-xs text-muted-foreground">
                        Structured data backup
                      </p>
                    </div>
                    {exportFormat === "json" && (
                      <CheckCircle2 className="ml-auto h-4 w-4 text-primary" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setExportFormat("zip")}
                    className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                      exportFormat === "zip"
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <FileArchive className="h-7 w-7 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">ZIP</p>
                      <p className="text-xs text-muted-foreground">
                        Download code files together
                      </p>
                    </div>
                    {exportFormat === "zip" && (
                      <CheckCircle2 className="ml-auto h-4 w-4 text-primary" />
                    )}
                  </button>
                </div>
              </div>

              <Separator />

              {/* Fields */}
              <div className="space-y-4">
                <Label>Include in export</Label>

                <div className="flex items-center gap-3">
                  <Checkbox
                    id="includeCode"
                    checked={includeCode}
                    onCheckedChange={(checked) =>
                      setIncludeCode(checked === true)
                    }
                  />
                  <Label htmlFor="includeCode" className="font-normal">
                    Include source code
                  </Label>
                </div>

                <div className="flex items-center gap-3">
                  <Checkbox
                    id="includeDescription"
                    checked={includeDescription}
                    onCheckedChange={(checked) =>
                      setIncludeDescription(checked === true)
                    }
                  />
                  <Label htmlFor="includeDescription" className="font-normal">
                    Include descriptions
                  </Label>
                </div>
              </div>

              <Separator />

              {/* Summary */}
              <div className="rounded-xl bg-muted/50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <FileDown className="h-4 w-4" />
                  <p className="text-sm font-medium">Export configuration</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Language</p>
                    <p className="mt-1 font-medium capitalize">
                      {exportLanguage}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Format</p>
                    <p className="mt-1 font-medium uppercase">{exportFormat}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">From</p>
                    <p className="mt-1 font-medium">{dateFrom || "Any date"}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">To</p>
                    <p className="mt-1 font-medium">{dateTo || "Any date"}</p>
                  </div>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={exportSnippets}
                disabled={isExporting}
              >
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                {isExporting ? "Exporting..." : "Export snippets"}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Your export will contain only snippets matching your filters.
              </p>
            </CardContent>
          </Card>

          {/* Security note */}
          <div className="flex gap-3 rounded-lg border p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Your data, your control</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Exported files are generated from your stored snippets. Keep
                your downloaded backups in a secure location.
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <DraggableButton/>
    </div>
  );
}
