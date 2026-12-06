"use client";
import FolderCard from "@/components/folder/folder-card";
import FolderDialogs from "@/components/folder/FolderDialogs";
import SnippetCard from "@/components/snippets/snippet-card";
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
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FabButton } from "@/components/ui/fab";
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
import { authClient } from "@/lib/auth-client";
import { fetchData as apiFetchData } from "@/lib/fetch";
import { Folder } from "@/types/folder";
import { Snippets } from "@/types/snippet";
import {
  ArrowUpRight,
  BookOpen,
  Copy,
  Folder as FolderIcon,
  FolderOpen,
  SquareDashedBottomCode,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FaDiscord,
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
type LanguageCount = {
  language: string;
  count: number;
};
type DailyReportItem = {
  date: string;
  count: number;
};
type Counts = {
  getSnippetCount: number;
  getFolderCount: number;
  getNotebookCount: number;
  getMUPLanguages: LanguageCount[];
};
type ReportRange = "7-days" | "1-month" | "3-months";
const chartConfig = {
  count: {
    label: "Snippets",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;
const colors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];
export default function DashboardClient() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const userId = session?.user?.id;
  const userName = session?.user?.name ?? "Unknown";
  const [counts, setCounts] = useState<Counts | null>(null);
  const [isOverviewLoading, setIsOverviewLoading] = useState(true);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);
  const [dailyReport, setDailyReport] = useState<DailyReportItem[]>([]);
  const [showReportFor, setShowReportFor] = useState<ReportRange>("7-days");
  const [isReportLoading, setIsReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [snippets, setSnippets] = useState<Snippets[]>([]);
  const [openShareDialog, setOpenShareDialog] = useState(false);
  const [snippetId] = useState<string | null>(null);
  const [folderList, setFolderList] = useState<Folder[]>([]);
  const [openRenameFolderDialog, setOpenRenameFolderDialog] = useState(false);
  const [openChangeFolderColorDialog, setOpenChangeFolderColorDialog] =
    useState(false);
  const [openMoveFolderDialog, setOpenMoveFolderDialog] = useState(false);
  const [openFolderDeleteDialog, setOpenFolderDeleteDialog] = useState(false);
  const [openShareFolderDialog, setOpenShareFolderDialog] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);

  const handleFolderAction = (action: string, folder: Folder) => {
    setSelectedFolder(folder);
    switch (action) {
      case "rename":
        setOpenRenameFolderDialog(true);
        break;
      case "change-color":
        setOpenChangeFolderColorDialog(true);
        break;
      case "move":
        setOpenMoveFolderDialog(true);
        break;
      case "share":
        setOpenShareFolderDialog(true);
        break;
      case "copy-link":
        navigator.clipboard
          .writeText(folder._id)
          .then(() => {
            toast.add({
              title: "Link copied successfully",
              description: "The folder link has been copied.",
              type: "success",
            });
          })
          .catch(() => {
            toast.add({
              title: "Copy failed",
              description: "Unable to copy folder link.",
              type: "error",
            });
          });
        break;
      case "delete":
        setOpenFolderDeleteDialog(true);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (isPending || !userId) return;
    const controller = new AbortController();
    const getReport = async () => {
      try {
        const { data } = await apiFetchData({
          url: "get-report",
          setLoading: setIsOverviewLoading,
          signal: controller.signal,
        });
        setCounts(data as Counts);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Overview report error:", error);
        }
      }
    };
    getReport();
    return () => controller.abort();
  }, [isPending, userId]);
  useEffect(() => {
    if (isPending || !userId) return;
    const controller = new AbortController();
    const getDailyWiseReport = async () => {
      try {
        setIsReportLoading(true);
        setReportError(null);
        const endDate = new Date();
        const startDate = new Date();
        switch (showReportFor) {
          case "7-days":
            startDate.setDate(endDate.getDate() - 6);
            break;
          case "1-month":
            startDate.setMonth(endDate.getMonth() - 1);
            break;
          case "3-months":
            startDate.setMonth(endDate.getMonth() - 3);
            break;
        }
        startDate.setHours(0, 0, 0, 0);
        const params = new URLSearchParams({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });
        const { data } = await apiFetchData({
          url: `get-daily-wise-report?${params}`,
          signal: controller.signal,
          setLoading: setIsReportLoading,
        });
        setDailyReport((data as DailyReportItem[]) ?? []);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Daily report error:", error);
          setReportError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsReportLoading(false);
        }
      }
    };
    getDailyWiseReport();
    return () => controller.abort();
  }, [showReportFor, isPending, userId]);
  const fetchDashboardData = async (signal?: AbortSignal) => {
    setIsDashboardLoading(true);
    try {
      const [folderResult, snippetResult] = await Promise.all([
        apiFetchData({
          url: "get-folders",
          signal,
        }),
        apiFetchData({
          url: "get-snippets",
          signal,
        }),
      ]);
      setFolderList(folderResult.data as Folder[]);
      setSnippets(snippetResult.data as Snippets[]);
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Dashboard data error:", error);
      }
    } finally {
      if (!signal?.aborted) {
        setIsDashboardLoading(false);
      }
    }
  };
  useEffect(() => {
    if (isPending || !userId) return;
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboardData(controller.signal);
    return () => controller.abort();
  }, [isPending, userId]);
  if (!isPending && !session) {
    return null;
  }
  if (isPending || isOverviewLoading || isDashboardLoading) {
    return (
      <main className="space-y-5 p-5">
        <div className="space-y-2">
          <Skeleton className="h-9 w-60" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton className="h-28 rounded-xl" key={index} />
          ))}
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </main>
    );
  }
  function getSnippetUrl(snippetId: string): string {
    return `${window.location.origin}/card/${snippetId}`;
  }

  return (
    <main className="pt-5 space-y-5 px-3">
      {/* OVERVIEW */}
      <section className="space-y-5">
        <section className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Hi, {userName}</h1>
            <p className="text-muted-foreground">
              Welcome to your Kodhra dashboard.
            </p>
          </div>
        </section>
        {/* ANALYTICS CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Snippets</p>
                <p className="text-3xl font-bold">
                  {counts?.getSnippetCount ?? 0}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <SquareDashedBottomCode size={28} />
              </div>
            </CardContent>
            <CardFooter>
              <Link
                href="/card"
                className="flex justify-between items-center gap-2 group"
              >
                View Snippets
                <ArrowUpRight size={18} />
              </Link>
            </CardFooter>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Folders</p>
                <p className="text-3xl font-bold">
                  {counts?.getFolderCount ?? 0}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <FolderIcon size={28} />
              </div>
            </CardContent>
            <CardFooter>
              <Link
                href="/folder"
                className="flex justify-between items-center gap-2 group"
              >
                View Folders
                <ArrowUpRight size={18} />
              </Link>
            </CardFooter>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Notebooks</p>
                <p className="text-3xl font-bold">
                  {counts?.getNotebookCount ?? 0}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <BookOpen size={28} />
              </div>
            </CardContent>
            <CardFooter>
              <Link
                href="/notebook"
                className="flex justify-between items-center gap-2 group"
              >
                View Notebooks
                <ArrowUpRight size={18} />
              </Link>
            </CardFooter>
          </Card>
        </section>
      </section>
      {/* CHARTS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* MOST USED LANGUAGES */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Most Used Programming Languages</CardTitle>
            <CardDescription className="text-xs">
              Distribution of your snippets by programming language.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {counts?.getMUPLanguages?.length ? (
              <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square max-h-87.5 w-full"
              >
                <PieChart accessibilityLayer>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={counts.getMUPLanguages}
                    dataKey="count"
                    nameKey="language"
                    outerRadius={110}
                  >
                    {counts.getMUPLanguages.map((entry, index) => (
                      <Cell
                        key={entry.language}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                    <LabelList
                      dataKey="language"
                      position="inside"
                      fill="black"
                      fontSize={11}
                      className="capitalize text-accent-foreground"
                    />
                  </Pie>
                </PieChart>
              </ChartContainer>
            ) : (
              <div className="h-75 flex items-center justify-center text-muted-foreground">
                No language data available.
              </div>
            )}
          </CardContent>
        </Card>
        {/* DAILY ACTIVITY */}
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Daily Snippet Activity</CardTitle>
                <CardDescription className="text-xs">
                  Number of snippets created over time.
                </CardDescription>
              </div>
              <Select
                value={showReportFor}
                onValueChange={(value) =>
                  setShowReportFor(value as ReportRange)
                }
              >
                <SelectTrigger className="w-full sm:w-37.5">
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7-days">Last 7 Days</SelectItem>
                  <SelectItem value="1-month">Last 1 Month</SelectItem>
                  <SelectItem value="3-months">Last 3 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isReportLoading ? (
              <div className="h-75 flex items-center justify-center text-muted-foreground">
                Loading report...
              </div>
            ) : reportError ? (
              <div className="h-75 flex items-center justify-center text-destructive">
                {reportError}
              </div>
            ) : dailyReport.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-75 w-full">
                <BarChart
                  accessibilityLayer
                  data={dailyReport}
                  margin={{
                    top: 20,
                    right: 10,
                    left: -15,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) =>
                      new Date(`${value}T00:00:00`).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                        },
                      )
                    }
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="count"
                    fill="var(--color-count)"
                    radius={[5, 5, 0, 0]}
                  >
                    <LabelList dataKey="count" position="top" />
                  </Bar>
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="h-75 flex items-center justify-center text-muted-foreground">
                No activity data available.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
      {}
      <section>
        <p className="text-xs text-muted-foreground flex gap-2 items-center">
          {" "}
          <FolderOpen size={18} />
          Recent Folders
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
          {folderList.slice(0, 4).map((folder) => (
            <>
              <FolderCard
                key={folder._id}
                folder={folder as Folder}
                checkboxEnabled={false}
                onAction={handleFolderAction}
              />
            </>
          ))}
          {folderList.length === 0 && (
            <p className="text-sm text-muted-foreground col-span-full py-6 text-center">
              No folders available.
            </p>
          )}
        </div>
      </section>
      <section>
        <p className="text-xs text-muted-foreground flex gap-2 items-center">
          {" "}
          <SquareDashedBottomCode size={18} />
          Recent Snippets
        </p>
        <div className="mt-3 columns-1 sm:columns-2 gap-4">
          {snippets.map((item) => (
            <SnippetCard key={item._id} item={item} setSnippets={setSnippets} />
          ))}
        </div>
      </section>
      {}
      <FabButton
        onAction={(action) => {
          switch (action) {
            case "create-snippet":
              router.push("/card/create");
              break;
            case "create-folder":
              window.dispatchEvent(new Event("open-modal"));
              break;
            case "open-playground":
              router.push("/playground");
              break;
            case "import-file":
              break;
            case "paste-code":
              break;
            default:
              console.log("Action:", action);
          }
        }}
      />
      {}
      <Dialog open={openShareDialog} onOpenChange={setOpenShareDialog}>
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
                  await navigator.clipboard.writeText(getSnippetUrl(snippetId));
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
                      await navigator.clipboard.writeText(
                        getSnippetUrl(snippetId),
                      );
                      toast.add({
                        title: "Link copied",
                        description: "You can now share your snippet.",
                        type: "success",
                      });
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
                  if (error instanceof Error && error.name === "AbortError") {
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
      {}
      {selectedFolder && (
        <FolderDialogs
          selectedFolder={selectedFolder as Folder}
          folderList={folderList}
          refreshFolderList={fetchDashboardData}
          openRenameFolderDialog={openRenameFolderDialog}
          setOpenRenameFolderDialog={setOpenRenameFolderDialog}
          openChangeFolderColorDialog={openChangeFolderColorDialog}
          setOpenChangeFolderColorDialog={setOpenChangeFolderColorDialog}
          openMoveFolderDialog={openMoveFolderDialog}
          setOpenMoveFolderDialog={setOpenMoveFolderDialog}
          openFolderDeleteDialog={openFolderDeleteDialog}
          setOpenFolderDeleteDialog={setOpenFolderDeleteDialog}
          openShareFolderDialog={openShareFolderDialog}
          setOpenShareFolderDialog={setOpenShareFolderDialog}
        />
      )}
    </main>
  );
}
