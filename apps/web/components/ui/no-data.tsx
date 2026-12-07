"use client";
import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { LucideIcon, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { HTMLAttributes } from "react";

export default function NoDataComponent({
    icon,
    actionUrl,
    className,
}: {
    icon: LucideIcon;
    actionUrl: string;
    className?: HTMLAttributes<HTMLDivElement>["className"];
}) {
    const Icon = icon;
    const router = useRouter();
    return (
        <div className={className}>
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <Icon />
                    </EmptyMedia>
                    <EmptyTitle>No data</EmptyTitle>
                    <EmptyDescription>
                        No data found yet. Start by creating a new one, and it
                        will appear here once you&apos;ve added it.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="">
                    <Button onClick={() => router.push(actionUrl)}>
                        <Plus />
                        Add data
                    </Button>
                </EmptyContent>
            </Empty>
        </div>
    );
}
