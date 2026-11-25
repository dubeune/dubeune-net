"use client";

import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { MediaDialog } from "./MediaDialog";

function Btn({
  active,
  onClick,
  children,
  label,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`rounded px-2.5 py-1 text-sm ${active ? "bg-d-accent text-d-accent-fg" : "text-zinc-300 hover:bg-d-text/10"}`}
    >
      {children}
    </button>
  );
}

/** Rich-text article body. Writes its HTML into a hidden input named `name`. */
export function RichEditor({ name, initialHtml }: { name: string; initialHtml: string }) {
  const [html, setHtml] = useState(initialHtml);
  const [picker, setPicker] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      Placeholder.configure({ placeholder: "Start writing your story…" }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "tiptap prose-article min-h-[360px] px-5 py-4",
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });

  if (!editor) {
    return <div className="min-h-[400px] rounded border border-line bg-d-panel2" />;
  }

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", prev ?? "https://");
    if (url === null) return;
    if (url === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="rounded border border-line bg-d-panel2">
      <input type="hidden" name={name} value={html} />
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface p-2">
        <Btn label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <b>B</b>
        </Btn>
        <Btn label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <i>I</i>
        </Btn>
        <Btn label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          H2
        </Btn>
        <Btn label="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          H3
        </Btn>
        <Btn label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          &bull; List
        </Btn>
        <Btn label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1. List
        </Btn>
        <Btn label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          &ldquo; Quote
        </Btn>
        <Btn label="Link" active={editor.isActive("link")} onClick={setLink}>
          Link
        </Btn>
        <Btn label="Insert image" onClick={() => setPicker(true)}>
          Image
        </Btn>
        <Btn label="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          &mdash;
        </Btn>
        <span className="mx-1 h-5 w-px bg-line" />
        <Btn label="Undo" onClick={() => editor.chain().focus().undo().run()}>
          &#8630;
        </Btn>
        <Btn label="Redo" onClick={() => editor.chain().focus().redo().run()}>
          &#8631;
        </Btn>
      </div>
      <EditorContent editor={editor} />
      <MediaDialog
        open={picker}
        onClose={() => setPicker(false)}
        onSelect={(m) => editor.chain().focus().setImage({ src: m.url, alt: m.alt ?? "" }).run()}
      />
    </div>
  );
}
