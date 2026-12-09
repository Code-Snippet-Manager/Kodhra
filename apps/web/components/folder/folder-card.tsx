
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

import { folderMenu } from "@/lib/context-menus/folder-menu";
import { Folder } from "@/types/folder";

import { clsx } from "cn";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import type { ElementType, CSSProperties } from "react";

type CustomFolderMenuItem = {
  label: string;
  value: string;
  icon: ElementType;
  variant?: "default" | "destructive";
  disabled?: boolean;
  onClick?: (folder: Folder) => void;
};

type MenuItem = {
  label: string;
  value: string;
  icon: ElementType;
  variant?: "default" | "destructive";
  disabled?: boolean;
};

type MenuGroup = {
  label: string;
  items: MenuItem[];
};

export default function FolderCard({
  folder,
  selected,
  onSelect,
  onAction,
  checkboxEnabled = true,
  customMenu,
  readOnly = false,
}: {
  folder: Folder;
  selected?: boolean;
  onSelect?: (id: string, checked: boolean) => void;
  onAction?: (action: string, folder: Folder) => void;
  checkboxEnabled?: boolean;
  customMenu?: CustomFolderMenuItem[];
  readOnly?: boolean;
}) {
  const router = useRouter();

  // Use custom menu if provided; otherwise use default folder menu.
  const menuGroups: MenuGroup[] =
    customMenu && customMenu.length > 0
      ? [
          {
            label: "Custom Actions",
            items: customMenu.map((item) => ({
              label: item.label,
              value: item.value,
              icon: item.icon,
              variant: item.variant ?? "default",
              disabled: item.disabled,
            })),
          },
        ]
      : (folderMenu as MenuGroup[]);

  const handleMenuAction = (value: string) => {
    const customAction = customMenu?.find((item) => item.value === value);

    if (customAction) {
      if (customAction.disabled) return;

      customAction.onClick?.(folder);
      return;
    }

    onAction?.(value, folder);
  };

  const folderStyle = {
    "--folder-back":
      (folder.cards?.length ?? 0) > 0
        ? folder.color
        : `color-mix(in srgb, ${folder.color ?? "#EDAF00"} 85%, black)`,
    "--folder-color": folder.color ?? "#FFCE00",
  } as CSSProperties;

  return (
    <motion.div
      tabIndex={-1}
      key={folder._id}
      whileTap={{ scale: 0.98 }}
      draggable
    >
      <ContextMenu>
        <ContextMenuTrigger>
          <Card
            onClick={readOnly ? undefined : () => router.push(`/folder/${folder._id}`)}
            tabIndex={0}
            className={clsx(
              "p-4 mb-4 border-transparent cursor-pointer",
              selected && "border-primary border bg-accent/30",
            )}
          >
            <CardContent className="relative flex flex-col items-center justify-center gap-2 group">
              {(folder.cards?.length ?? 0) > 0 ? (
                <svg
                  className="w-40 h-40 filter drop-shadow-lg"
                  style={folderStyle}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="201 395 1799 1410"
                  fill="none"
                >
                  <path
                    fill="var(--folder-back, #EDAF00)"
                    d="M205.898 1698.159c-2.714-7.933-4.194-16.437-4.194-25.292V472.901c0-43.027 34.873-77.901 77.901-77.901h525.452c25.499 0 50.116 9.387 69.15 26.356l141.766 126.485c19.034 16.969 43.637 26.356 69.15 26.356h591.503c43.027 0 77.901 34.873 77.901 77.901v101.569L205.898 1698.159z"
                  />
                  <path
                    fill="#E8E8E8"
                    d="M333 1275V703.023c0-17.255 13.985-31.241 31.241-31.241h1246.04c17.255 0 31.241 13.985 31.241 31.241v493.047L333 1275z"
                  />
                  <path
                    fill="#FFFFFF"
                    d="M361 1311V739.023c0-17.255 13.985-31.241 31.241-31.241h1246.04c17.255 0 31.241 13.985 31.241 31.241v493.047L361 1311z"
                  />
                  <path
                    fill="var(--folder-color, #FFCE00)"
                    d="M1995.405 852.428l-248.311 893.404c-9.719 34.969-41.561 59.168-77.856 59.168H282.56c-53.33 0-92.034-50.749-77.929-102.179l207.051-754.959c9.28-33.839 40.038-57.297 75.126-57.297h665.039c18.541 0 36.744-4.963 52.719-14.374l183.59-108.15c15.975-9.411 34.178-14.374 52.719-14.374h479.475c40.959 0 78.289 49.121 64.492 98.761z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-40 h-40 filter drop-shadow-lg"
                  style={folderStyle}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="201 395 1799 1410"
                  fill="none"
                >
                  <path
                    fill="var(--folder-back, #EDAF00)"
                    d="M205.898,1698.159c-2.714-7.933-4.194-16.437-4.194-25.292V472.901c0-43.027,34.873-77.901,77.901-77.901h525.452c25.499,0,50.116,9.387,69.15,26.356l141.766,126.485c19.034,16.969,43.637,26.356,69.15,26.356h591.503c43.027,0,77.901,34.873,77.901,77.901v101.569L205.898,1698.159z"
                  />
                  <path
                    fill="var(--folder-color, #FFCE00)"
                    d="M1995.405,852.428l-248.311,893.404c-9.719,34.969-41.561,59.168-77.856,59.168H282.56c-53.33,0-92.034-50.749-77.929-102.179l207.051-754.959c9.28-33.839 40.038-57.297 75.126-57.297h665.039c18.541 0 36.744-4.963 52.719-14.374l183.59-108.15c15.975-9.411 34.178-14.374 52.719-14.374h479.475c40.959 0 78.289 49.121 64.492 98.761z"
                  />
                </svg>
              )}

              <h2 className="text-lg font-semibold truncate w-full text-center">
                {folder.name}
              </h2>

              <p className="text-sm absolute bottom-15 text-shadow-2xs">
                {(folder.cards?.length ?? 0) > 0 ? folder.cards?.length : ""}
              </p>

              {checkboxEnabled && !readOnly && (
                <Checkbox
                  onClick={(e) => e.stopPropagation()}
                  className={clsx(
                    "rounded-full absolute top-2 right-2 opacity-0 group-hover:opacity-100",
                    selected && "opacity-100",
                  )}
                  checked={selected}
                  onCheckedChange={(checked) =>
                    onSelect?.(folder._id, checked === true)
                  }
                />
              )}
            </CardContent>
          </Card>
        </ContextMenuTrigger>

        {!readOnly && <ContextMenuContent className="w-52">
          {menuGroups.map((group) => (
            <ContextMenuGroup key={group.label}>
              <ContextMenuLabel>{group.label}</ContextMenuLabel>

              {group.items.map((menu) => {
                const Icon = menu.icon;

                return (
                  <ContextMenuItem
                    key={menu.value}
                    variant={menu.variant ?? "default"}
                    disabled={menu.disabled}
                    onClick={() => handleMenuAction(menu.value)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {menu.label}
                  </ContextMenuItem>
                );
              })}
            </ContextMenuGroup>
          ))}
        </ContextMenuContent>}
      </ContextMenu>
    </motion.div>
  );
}
