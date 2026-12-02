"use client";
import Editor from "@monaco-editor/react";
import { EditorOptions } from "@tiptap/core";
import { clsx } from "cn";
import React from "react";
interface CodeEditorProps {
  value: string;
  language: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  className?: React.ComponentProps<"div">["className"];
  dynamicHeight?: boolean;
  props?: EditorOptions;
}
export default function CodeEditor({
  value,
  language,
  onChange,
  readOnly = false,
  className,
  dynamicHeight = true,
  props,
}: CodeEditorProps) {
  const lineCount = value.split("\n").length;
  const editorHeight = Math.min(Math.max(lineCount * 21 + 32, 100), 500);
  return (
    <div className={clsx("rounded-lg border overflow-hidden", className)}>
      <Editor
        language={language}
        theme="vs-dark"
        value={value}
        onChange={(value) => onChange?.(value ?? "")}
        height={dynamicHeight ? `${editorHeight}px` : "300px"}
        options={{
          ...props,
          fontSize: 14,
          lineHeight: 21,
          minimap: { enabled: false },
          wordWrap: "on",
          automaticLayout: true,
          tabSize: 2,
          scrollBeyondLastLine: false,
          padding: {
            top: 16,
            bottom: 16,
          },
          formatOnPaste: true,
          formatOnType: true,
          quickSuggestions: true,
          suggestOnTriggerCharacters: true,
          acceptSuggestionOnEnter: "on",
          tabCompletion: "on",
          autoClosingBrackets: "always",
          autoClosingQuotes: "always",
          mouseWheelZoom: true,
          readOnly,
          domReadOnly: readOnly,
          contextmenu: !readOnly,
        }}
      />
    </div>
  );
}
