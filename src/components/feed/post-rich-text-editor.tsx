"use client";

import * as React from "react";
import CharacterCount from "@tiptap/extension-character-count";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Strikethrough,
  Underline as UnderlineIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type PostRichTextEditorHandle = {
  getPlainBody: () => string;
  getLength: () => number;
  clear: () => void;
  focus: () => void;
};

type PostRichTextEditorProps = {
  maxLength?: number;
  placeholder?: string;
  onLengthChange?: (length: number) => void;
  className?: string;
};

const MAX_BODY = 1000;

export const PostRichTextEditor = React.forwardRef<
  PostRichTextEditorHandle,
  PostRichTextEditorProps
>(function PostRichTextEditor(
  {
    maxLength = MAX_BODY,
    placeholder = "What's on your mind, sister?",
    onLengthChange,
    className,
  },
  ref,
) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
      }),
      Placeholder.configure({ placeholder }),
      CharacterCount.configure({ limit: maxLength }),
    ],
    editorProps: {
      attributes: {
        class:
          "tiptap-post-body min-h-[140px] px-4 py-3 text-sm text-neutral-black outline-none [&_p]:m-0 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:font-medium [&_a]:text-primary-600 [&_a]:underline",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onLengthChange?.(ed.storage.characterCount.characters());
    },
  });

  React.useImperativeHandle(
    ref,
    () => ({
      getPlainBody: () => editor?.getText().trim() ?? "",
      getLength: () =>
        editor?.storage.characterCount.characters() ?? editor?.getText().length ?? 0,
      clear: () => editor?.commands.clearContent(true),
      focus: () => editor?.commands.focus(),
    }),
    [editor],
  );

  React.useEffect(() => {
    if (editor) {
      onLengthChange?.(editor.storage.characterCount.characters());
    }
  }, [editor, onLengthChange]);

  if (!editor) {
    return (
      <div
        className={cn("min-h-[200px] animate-pulse bg-neutral-surface", className)}
      />
    );
  }

  return (
    <div className={cn("overflow-hidden bg-neutral-white", className)}>
      <EditorContent editor={editor} />
      <RichTextToolbar editor={editor} />
    </div>
  );
});

function RichTextToolbar({ editor }: { editor: Editor }) {
  const [, bump] = React.useState(0);

  React.useEffect(() => {
    const refresh = () => bump((n) => n + 1);
    editor.on("selectionUpdate", refresh);
    editor.on("transaction", refresh);
    return () => {
      editor.off("selectionUpdate", refresh);
      editor.off("transaction", refresh);
    };
  }, [editor]);

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL", previous ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }

  const tools = [
    {
      label: "Bold",
      icon: Bold,
      active: editor.isActive("bold"),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      icon: Italic,
      active: editor.isActive("italic"),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Underline",
      icon: UnderlineIcon,
      active: editor.isActive("underline"),
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      label: "Strikethrough",
      icon: Strikethrough,
      active: editor.isActive("strike"),
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      label: "Bulleted list",
      icon: List,
      active: editor.isActive("bulletList"),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Numbered list",
      icon: ListOrdered,
      active: editor.isActive("orderedList"),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Link",
      icon: Link2,
      active: editor.isActive("link"),
      run: setLink,
    },
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-t border-neutral-border px-2 py-1.5">
      {tools.map(({ label, icon: Icon, active, run }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          aria-pressed={active}
          onMouseDown={(e) => e.preventDefault()}
          onClick={run}
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-md transition-colors",
            active
              ? "bg-primary-100 text-primary-700"
              : "text-neutral-secondary hover:bg-neutral-surface hover:text-neutral-black",
          )}
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}