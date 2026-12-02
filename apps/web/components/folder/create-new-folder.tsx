import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { clsx } from "cn";
import { motion } from "motion/react";
import { FolderPlus, Plus } from "lucide-react";
import { useState } from "react";
const colors = [
    { label: "Red", value: "#EF4444" },
    { label: "Blue", value: "#3B82F6" },
    { label: "Green", value: "#22C55E" },
    { label: "Yellow", value: "#EAB308" },
    { label: "Purple", value: "#A855F7" },
];
export default function CreateNewFolder({
    type,
    refresh,
    render,
}: {
    type?:
        "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
    refresh?: () => void;
    render?: React.ReactElement;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [color, setColor] = useState<string | null>(null);
    const [folderName, setFolderName] = useState("");
    const [folderDescription, setFolderDescription] = useState("");
    const createFolder = async () => {
        if (!folderName.trim()) {
            toast.add({
                title: "Folder name required",
                description: "Please enter a folder name.",
                type: "error",
            });
            return;
        }
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/create-folder`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: folderName,
                        description: folderDescription,
                        color,
                    }),
                    credentials: "include",
                },
            );
            const { message } = await res.json();
            if (!res.ok) {
                toast.add({
                    title: "Error",
                    description: message || "Failed to create folder",
                    type: "error",
                });
                return;
            }

            toast.add({
                title: "Success",
                description: message,
                type: "success",
            });
            setFolderName("");
            setFolderDescription("");
            setColor(null);
            setIsOpen(false);
            if (refresh) {
                refresh();
            }
        } catch (error) {
            console.error(error);
            toast.add({
                title: "Error",
                description: "Failed to create folder",
                type: "error",
            });
        }
    };
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger
                render={
                    render ? (
                        render
                    ) : (
                        <motion.div whileTap={{ scale: 0.95 }}>
                            <Button
                                variant={type || "ghost"}
                                className={clsx(
                                    "text-sm flex gap-2 items-center justify-start px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-zinc-900 rounded flex-1 transition",
                                    type === "default" &&
                                        "hover:bg-gray-50 dark:hover:bg-zinc-900 dark:hover:text-primary",
                                    type === "destructive" &&
                                        "bg-red-500 text-white hover:bg-red-600",
                                    type === "outline" &&
                                        "border border-gray-300 dark:border-zinc-700",
                                )}
                            >
                                <Plus size={16} />
                                <span>New Folder</span>
                            </Button>
                        </motion.div>
                    )
                }
            />
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create a new folder</DialogTitle>
                </DialogHeader>
                <FieldSet>
                    {/* Folder Name */}
                    <FieldGroup className="gap-2">
                        <FieldLabel htmlFor="name" className="gap-x-0">
                            Folder Name
                            <span className="text-red-700">*</span>
                        </FieldLabel>
                        <InputGroup>
                            <InputGroupInput
                                placeholder="E.g. New Folder"
                                name="name"
                                id="name"
                                autoComplete="off"
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                                required
                                autoFocus
                                maxLength={100}
                            />
                            <InputGroupAddon>
                                <FolderPlus size={18} />
                            </InputGroupAddon>
                        </InputGroup>
                        <FieldDescription
                            className={"flex justify-end text-xs"}
                        >
                            <span
                                className={clsx(
                                    folderName.length > 100 &&
                                        "text-destructive",
                                )}
                            >
                                {folderName.length}
                            </span>
                            /100 characters
                        </FieldDescription>
                    </FieldGroup>
                    {/* Description */}
                    <FieldGroup className="gap-2">
                        <FieldLabel htmlFor="description" className="gap-x-1">
                            Description
                            <span className="text-xs font-normal text-gray-500">
                                (optional)
                            </span>
                        </FieldLabel>
                        <Textarea
                            id="description"
                            placeholder="Enter Description"
                            value={folderDescription}
                            onChange={(e) =>
                                setFolderDescription(e.target.value)
                            }
                        />
                    </FieldGroup>
                    {/* Color Selection */}
                    <div className="space-y-2">
                        <label htmlFor="color">Select Color</label>
                        <div className="flex gap-2 items-center justify-between">
                            {colors.map((item) => (
                                <button
                                    type="button"
                                    key={item.label}
                                    title={item.label}
                                    aria-label={`Select ${item.label}`}
                                    onClick={() => setColor(item.value)}
                                    className={clsx(
                                        "size-9 rounded-full border-2 transition-all",
                                        color === item.value
                                            ? "border-foreground scale-110"
                                            : "border-transparent",
                                    )}
                                    style={{
                                        backgroundColor: item.value,
                                    }}
                                />
                            ))}
                            <Input
                                id="color"
                                type="color"
                                value={color || "#000000"}
                                className="w-10 h-10 rounded-full"
                                onChange={(e) => setColor(e.target.value)}
                            />
                        </div>
                    </div>
                    <Button
                        onClick={createFolder}
                        disabled={!folderName.trim()}
                    >
                        Create
                    </Button>
                </FieldSet>
            </DialogContent>
        </Dialog>
    );
}
