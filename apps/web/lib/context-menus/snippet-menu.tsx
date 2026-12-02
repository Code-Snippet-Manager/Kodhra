import {
  ClipboardCopy,
  Copy,
  Edit,
  Flag,
  Move,
  Pin,
  Share,
  Star,
  StickyNote,
  Trash,
  X,
} from "lucide-react";

export const snippetMenu = [
  {
    label: "Actions",
    items: [
      { label: "Edit Snippet", value: "edit", icon: Edit },
      { label: "Duplicate", value: "duplicate", icon: StickyNote },
      { label: "Pin Snippet", value: "pin", icon: Pin },
      { label: "Fav Snippet", value: "fav", icon: Star },
      { label: "Copy Link", value: "copy-link", icon: Copy },
      { label: "Move", value: "move", icon: Move },
      { label: "Share", value: "share", icon: Share },
      {
        label: "Copy Content",
        value: "copy-content",
        icon: ClipboardCopy,
      },
    ],
  },
  {
    label: "Danger Zone",
    items: [
      { label: "Delete", value: "delete", icon: Trash },
      { label: "Report", value: "report", icon: Flag },
      { label: "Cancel", value: "cancel", icon: X },
    ],
  },
];
