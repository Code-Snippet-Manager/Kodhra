"use client";
import FolderCard from "@/components/folder/folder-card";
import NotebookCard, {
    NotebookType,
} from "@/components/notebook/notebook-card";
import SnippetCard from "@/components/snippets/snippet-card";
import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import NoDataComponent from "@/components/ui/no-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchData } from "@/lib/fetch";
import { Folder } from "@/types/folder";
import { Snippets } from "@/types/snippet";
import {
    BookExclamationPoint,
    FolderX,
    Icon,
    Plus,
    Trash2,
} from "lucide-react";
import React, { useEffect, useState } from "react";

function FavPage() {
    const [loading, setLoading] = useState(true);
    const [folders, setFolders] = useState<Folder[]>([]);
    const [notebooks, setNotebooks] = useState<NotebookType[]>([]);
    const [snippets, setSnippets] = useState<Snippets[]>([]);
    const getData = async () => {
        const res = await fetchData({
            url: "fav-items",
            method: "GET",
            responseType: "json",
            setLoading,
        });
        const { folders, notebooks, snippets } = res.data as {
            folders: Folder[];
            notebooks: NotebookType[];
            snippets: Snippets[];
        };
        setFolders(folders);
        setNotebooks(notebooks);
        setSnippets(snippets);
    };
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        getData();
    }, []);
    return (
        <div className="p-3 max-w-7xl mx-auto">
            <h1 className="text-muted-foreground text-sm">Favorite Items</h1>
            <Tabs>
                <TabsList className={"my-3 w-full"}>
                    <TabsTrigger value={"notebooks"}>Notebooks</TabsTrigger>
                    <TabsTrigger value={"snippets"}>Snippets</TabsTrigger>
                    <TabsTrigger value={"folders"}>Folders</TabsTrigger>
                </TabsList>
                <TabsContent value="notebooks">
                    {notebooks.length > 0 ? (
                        <div className={"columns-3"}>
                            {notebooks.map((item) => {
                                return (
                                    <NotebookCard
                                        notebook={item}
                                        key={item._id}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <NoDataComponent
                            actionUrl="/notebook/create"
                            icon={BookExclamationPoint}
                        />
                    )}
                </TabsContent>
                <TabsContent value={"snippets"}>
                    {snippets.length > 0 ? (
                        <div className="columns-2">
                            {snippets.map((item) => {
                                return (
                                    <SnippetCard
                                        item={item}
                                        key={item._id}
                                        setSnippets={function (
                                            value: React.SetStateAction<
                                                [] | Snippets[]
                                            >,
                                        ): void {
                                            throw new Error(
                                                "Function not implemented.",
                                            );
                                        }}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <NoDataComponent
                            actionUrl="/card/create"
                            icon={BookExclamationPoint}
                        />
                    )}
                </TabsContent>
                <TabsContent value={"folders"}>
                    {folders.length > 0 ? (
                        <div className="columns-3">
                            {folders.map((item) => {
                                return (
                                    <FolderCard folder={item} key={item._id} />
                                );
                            })}
                        </div>
                    ) : (
                        <NoDataComponent actionUrl="#" icon={FolderX} />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}

export default FavPage;
