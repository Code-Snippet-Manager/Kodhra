"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  BookOpenCheck,
  ChevronDownIcon,
  CloudDownload,
  Code2,
  FileText,
  Folder,
  FolderPlus,
  LayoutDashboard,
  Pin,
  Recycle,
  Search,
  Settings,
  SquareCode,
  Star,
  Telescope,
  UserLock,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { clsx } from "cn";
import CreateNewFolder from "@/components/folder/create-new-folder";
export const SIDEBAR_ITEMS = [
  {
    category: "Main Pages",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        shortcut: "alt+d",
      },
      {
        label: "Snippets",
        href: "/card",
        icon: Code2,
        shortcut: "alt+s",
      },
      {
        label: "Folders",
        href: "/folder",
        icon: Folder,
        shortcut: "alt+f",
      },
      {
        label: "Notebooks",
        href: "/notebook",
        icon: BookOpen,
        shortcut: "alt+n",
      },
      {
        label: "Draft",
        href: "/draft",
        icon: FileText,
        shortcut: "alt+r",
      },
      {
        label: "Recycle Bin",
        href: "/recyclebin",
        icon: Recycle,
        shortcut: "alt+b",
      },
    ],
  },
  {
    category: "Filters & Views",
    items: [
      {
        label: "Pinned",
        href: "/pin",
        icon: Pin,
        shortcut: "alt+p",
      },
      {
        label: "Favorites",
        href: "/fav",
        icon: Star,
        shortcut: "alt+v",
      },
    ],
  },
  {
    category: "Creation Shortcuts",
    items: [
      {
        label: "New Snippet",
        href: "/card/create",
        icon: SquareCode,
        shortcut: "ctrl+alt+s",
      },
      {
        label: "New Folder",
        action: "create-folder",
        icon: FolderPlus,
        shortcut: "ctrl+alt+f",
      },
      {
        label: "Create Notebook",
        href: "/notebook/create",
        icon: BookOpenCheck,
        shortcut: "ctrl+alt+n",
      },
    ],
  },
  {
    category: "Search & Explore",
    items: [
      {
        label: "Universal Search",
        href: "/search",
        icon: Search,
        shortcut: "alt+u",
      },
      {
        label: "Explore Snippets",
        href: "/explore",
        icon: Telescope,
        shortcut: "alt+e",
      },
    ],
  },
  {
    category: "Settings & Tools",
    items: [
      {
        label: "Import / Export",
        href: "/import-export",
        icon: CloudDownload,
        shortcut: "alt+i",
      },
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        shortcut: "alt+g",
      },
      {
        label: "Account",
        href: "/profile",
        icon: UserLock,
        shortcut: "alt+o",
      },
    ],
  },
];

export default function Sidebar() {
  const router = useRouter();
  const path = usePathname();

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    "Main Pages": true,
    "Filters & Views": true,
    "Creation Shortcuts": true,
    "Search & Explore": true,
    "Settings & Tools": true,
  });
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (e.altKey && !e.ctrlKey && !e.shiftKey) {
        const routes: Record<string, string> = {
          d: "/dashboard",
          s: "/card",
          f: "/folder",
          n: "/notebook",
          r: "/draft",
          b: "/recyclebin",
          p: "/pin",
          v: "/fav",
          u: "/search",
          e: "/explore",
          i: "/import-export",
          g: "/settings",
          o: "/profile",
        };
        if (routes[key]) {
          e.preventDefault();
          router.push(routes[key]);
        }
      }
      if (e.ctrlKey && e.altKey && !e.shiftKey) {
        const routes: Record<string, string> = {
          s: "/card/create",
          n: "/notebook/create",
        };
        if (key === "f") {
          e.preventDefault();
          return;
        }
        if (routes[key]) {
          e.preventDefault();
          router.push(routes[key]);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);
  const toggleSection = (category: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  return (
    <div className="w-62.5 border-r overflow-y-auto h-screen scrollbar-thumb-sidebar scrollbar-gutter-stable scrollbar-thin">
      {/* Sidebar Logo */}
      <div className="flex items-center gap-2 top-0 sticky bg-transparent backdrop-blur-2xl px-2 z-10 h-13.75">
        <Image
          src="/icons/kodhra.webp"
          width={30}
          height={30}
          alt="Logo of Kodhra"
          className="w-7.5 h-7.5 dark:invert-100"
        />
        <div className="leading-none">
          <span className="text-sm font-bold block">Kodhra</span>
          <span className="text-xs">Code Snippet Manager</span>
        </div>
      </div>
      {/* Sidebar Navigation */}
      <nav className="px-2">
        {SIDEBAR_ITEMS.map((section) => {
          const sectionOpen = !!openSections[section.category];
          return (
            <div key={section.category}>
              {/* Section Trigger */}
              <button
                type="button"
                onClick={() => toggleSection(section.category)}
                aria-expanded={sectionOpen}
                className="flex w-full items-center text-zinc-500 text-xs mt-2 py-1 group cursor-pointer hover:border-dashed hover:border-zinc-300 dark:hover:border-zinc-700 border border-transparent transition-all"
              >
                {section.category}
                <ChevronDownIcon
                  size={16}
                  className={clsx(
                    "ml-auto transform transition-transform duration-300 ease-in-out",
                    {
                      "rotate-180": sectionOpen,
                      "rotate-0": !sectionOpen,
                    },
                  )}
                />
              </button>
              {/* Animated Section Content */}
              <AnimatePresence initial={false}>
                {sectionOpen && (
                  <motion.ul
                    key={section.category}
                    initial={{
                      height: 0,
                      opacity: 0,
                    }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                    }}
                    transition={{
                      height: {
                        duration: 0.3,
                        ease: "easeInOut",
                      },
                      opacity: {
                        duration: 0.2,
                      },
                    }}
                    className="flex flex-col gap-1 overflow-hidden"
                  >
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <motion.li
                          key={item.label}
                          initial={{
                            opacity: 0,
                            y: -5,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          transition={{
                            duration: 0.2,
                          }}
                          className="relative flex items-center group"
                        >
                          {item.label === "New Folder" ? (
                            <CreateNewFolder />
                          ) : (
                            <Link
                              href={item.href || "#"}
                              className={clsx(
                                "text-sm flex gap-2 items-center px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-zinc-900 rounded flex-1 transition",
                                {
                                  "bg-gray-50 dark:bg-zinc-900":
                                    path === item.href,
                                },
                              )}
                            >
                              <Icon size={18} />
                              {item.label}
                            </Link>
                          )}
                          {/* Keyboard Shortcut */}
                          <span className="absolute right-2 text-xs text-zinc-400 font-light opacity-0 group-hover:opacity-100 pointer-events-none">
                            {item.shortcut}
                          </span>
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>
      <div className="my-4" />
    </div>
  );
}
