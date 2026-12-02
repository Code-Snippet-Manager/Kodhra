import {
    Edit,
    PaintBucket,
    FolderInput,
    Share2,
    Link2,
    Trash2,
} from "lucide-react";
export const folderMenu = [
    {
        label: "Actions",
        items: [
            {
                label: "Rename Folder",
                value: "rename",
                icon: Edit,
            },
            {
                label: "Change Color",
                value: "change-color",
                icon: PaintBucket,
            },
            {
                label: "Move Folder",
                value: "move",
                icon: FolderInput,
            },
            {
                label: "Share Folder",
                value: "share",
                icon: Share2,
            },
            {
                label: "Copy Folder Link",
                value: "copy-link",
                icon: Link2,
            },
        ],
    },
    {
        label: "Danger Zone",
        items: [
            {
                label: "Delete Folder",
                value: "delete",
                icon: Trash2,
                variant: "destructive",
            },
        ],
    },
];
