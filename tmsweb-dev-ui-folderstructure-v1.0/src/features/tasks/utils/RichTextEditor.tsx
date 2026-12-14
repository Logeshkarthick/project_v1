"use client";

import React, { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style"; // required for Color & inline font-size
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";

import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";

import DOMPurify from "dompurify";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  Table as TableIcon,
  Rows,
  Columns,
  Trash2,
  Highlighter,
  Droplet,
  MoreHorizontal,
  Check,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

/* ---------- Props ---------- */
type Props = {
  value: string;
  onChange: (cleanHtml: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  onBlur?: () => void;
};

/* ---------- Toolbar Button (now green when active) ---------- */

function ToolbarButton({
  onClick,
  disabled,
  title,
  children,
  active,
}: {
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      className={[
        "px-2.5 py-1.5 border rounded text-sm inline-flex items-center gap-1",
        "border-black bg-white transition-colors",

        //Better highlight (like Word)
        active
          ? "bg-green-100 text-green-700 border-green-500"
          : "text-black hover:bg-slate-100",

        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
      ].join(" ")}
    >
      {/*Fix icon visibility */}
      <span className="inline-flex items-center gap-1 text-current [&_svg]:stroke-current [&_svg]:fill-none">
        {children}
      </span>
    </button>
  );
}

export default function RichTextEditor({
  value,
  onChange,
  onBlur,
  placeholder = "Type here…",
  className,
  disabled = false,
}: Props) {
  /** Font sizes: realistic values */
  const FONT_SIZES = {
    small: "0.875rem", // 14px
    medium: "1rem", // 16px
    large: "1.25rem", // 20px
  } as const;

  /** Pickers state */
  const [textColor, setTextColor] = useState("#000000");
  const [highlightColor, setHighlightColor] = useState("#fffb8f");

  /** Popovers */
  const [sizeOpen, setSizeOpen] = useState(false);
  const sizeRef = useRef<HTMLDivElement | null>(null);

  // 🔹 Start the ⋯ menu CLOSED
  const [moreOpen, setMoreOpen] = useState(false);
  // Inside ⋯ only one group open at a time
  const [alignOpen, setAlignOpen] = useState(false);
  const [insertOpen, setInsertOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  /** Close popovers when clicking outside */
  // useEffect(() => {
  //   const onDoc = (e: MouseEvent) => {
  //     if (sizeRef.current && !sizeRef.current.contains(e.target as Node)) {
  //       setSizeOpen(false);
  //     }
  //     if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
  //       setMoreOpen(false);
  //     }
  //   };
  //   document.addEventListener("mousedown", onDoc);
  //   return () => document.removeEventListener("mousedown", onDoc);
  // }, []);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;

      // Ignore clicks inside toolbar
      if (toolbarRef.current?.contains(target)) return;

      if (sizeRef.current && !sizeRef.current.contains(target)) {
        setSizeOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(target)) {
        setMoreOpen(false);
      }
    };

    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  /** Editor */
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: true, autolink: true, linkOnPaste: true }),
      Underline,
      TextStyle,
      Color,
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose max-w-none min-h-[240px] border border-black rounded-md p-3 bg-white outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const clean = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [
          "p",
          "strong",
          "b",
          "em",
          "i",
          "u",
          "s",
          "span",
          "ul",
          "ol",
          "li",
          "blockquote",
          "pre",
          "code",
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "br",
          "div",
          "table",
          "thead",
          "tbody",
          "tr",
          "th",
          "td",
          "a",
          "hr",
        ],
        ALLOWED_ATTR: [
          "href",
          "target",
          "rel",
          "colspan",
          "rowspan",
          "class",
          "style",
        ],
        ADD_ATTR: ["target", "rel"],
      });
      onChange(clean);
    },
    editable: !disabled,
    autofocus: false,
  });

  useEffect(() => {
    if (!editor || !onBlur) return;

    editor.on("blur", () => {
      onBlur();
    });

    return () => {
      editor.off("blur", onBlur);
    };
  }, [editor, onBlur]);

  /** Ensure toolbar highlights update when moving caret */
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!editor) return;
    const update = () => setTick((t) => t + 1);
    editor.on("selectionUpdate", update);
    editor.on("update", update);
    editor.on("transaction", update);
    return () => {
      editor.off("selectionUpdate", update);
      editor.off("update", update);
      editor.off("transaction", update);
    };
  }, [editor]);

  const isActive = (name: string, attrs?: any) =>
    !!editor?.isActive(name, attrs);

  /** FONT SIZE helpers */
  const getCurrentFontSize = (): string | null => {
    const style: string = editor?.getAttributes("textStyle")?.style || "";
    const found = style
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.toLowerCase().startsWith("font-size"));
    if (!found) return null;
    const [, value] = found.split(":").map((x) => x.trim());
    return value || null;
  };

  const setFontSize = (size: string) => {
    if (!editor) return;
    const cur = getCurrentFontSize();
    if (cur === size) {
      // toggle off this font-size only, keep other style fragments
      const style: string = editor.getAttributes("textStyle")?.style || "";
      const next = style
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((s) => !s.toLowerCase().startsWith("font-size"))
        .join("; ");
      if (next) {
        editor.chain().focus().setMark("textStyle", { style: next }).run();
      } else {
        editor.chain().focus().unsetMark("textStyle").run();
      }
    } else {
      // apply (or replace) font-size
      const style: string = editor.getAttributes("textStyle")?.style || "";
      const withoutSize = style
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((s) => !s.toLowerCase().startsWith("font-size"))
        .join("; ");
      const next = [withoutSize, `font-size: ${size}`]
        .filter(Boolean)
        .join("; ");
      editor.chain().focus().setMark("textStyle", { style: next }).run();
    }
  };

  /** Alignment active */
  const alignActive = (mode: "left" | "center" | "right" | "justify") =>
    !!editor?.isActive({ textAlign: mode });

  if (!editor)
    return <div className="text-xs text-slate-500">Loading editor…</div>;

  /** Current size to show ✓ in the Aa menu */
  const curSize = getCurrentFontSize();

  /** Helpers for ⋯ sections: open one and close others */
  const openAlignOnly = () => {
    setAlignOpen(true);
    setInsertOpen(false);
    setDeleteOpen(false);
  };
  const openInsertOnly = () => {
    setAlignOpen(false);
    setInsertOpen(true);
    setDeleteOpen(false);
  };
  const openDeleteOnly = () => {
    setAlignOpen(false);
    setInsertOpen(false);
    setDeleteOpen(true);
  };

  return (
    <div className={["tiptap", className].join(" ")}>
      {/* ---------- Toolbar ---------- */}
      <div ref={toolbarRef} className="mb-2 flex flex-wrap gap-2 items-center">
        {/* Undo / Redo */}
        <ToolbarButton
          title="Undo"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
        >
          <Undo2 size={16} /> Undo
        </ToolbarButton>
        <ToolbarButton
          title="Redo"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
        >
          <Redo2 size={16} /> Redo
        </ToolbarButton>

        {/* Formatting */}
        <ToolbarButton
          title="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={isActive("bold")}
        >
          {/* <Bold size={16} /> */}
          <Bold size={16} className="stroke-current text-current" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={isActive("italic")}
        >
          <Italic size={16} />
        </ToolbarButton>
        <ToolbarButton
          title="Underline"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={isActive("underline")}
        >
          <UnderlineIcon size={16} />
        </ToolbarButton>
        <ToolbarButton
          title="Strikethrough"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={isActive("strike")}
        >
          <Strikethrough size={16} />
        </ToolbarButton>

        {/* Lists */}
        <ToolbarButton
          title="Bulleted list"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={isActive("bulletList")}
        >
          <List size={16} />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered list"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={isActive("orderedList")}
        >
          <ListOrdered size={16} />
        </ToolbarButton>

        {/* Highlighter (toggles on selection) */}
        <ToolbarButton
          title="Toggle highlight"
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleHighlight({ color: highlightColor })
              .run()
          }
          active={isActive("highlight")}
        >
          <Highlighter size={16} />
        </ToolbarButton>

        {/* Text color picker */}
        <label
          onMouseDown={(e) => e.preventDefault()}
          className="px-2.5 py-1.5 border rounded text-sm inline-flex items-center gap-2 bg-white cursor-pointer border-black"
          title="Choose text color"
        >
          <Droplet size={16} />
          <input
            type="color"
            value={textColor}
            onChange={(e) => {
              const c = e.target.value;
              setTextColor(c);
              editor.chain().focus().setColor(c).run();
            }}
            className="h-5 w-5 p-0 border-0 bg-transparent cursor-pointer"
          />
        </label>

        {/* Font size mini menu (Aa) */}
        <div className="relative" ref={sizeRef}>
          <ToolbarButton
            title="Font size"
            onClick={() => setSizeOpen((s) => !s)}
            active={sizeOpen}
          >
            Aa
          </ToolbarButton>

          {sizeOpen && (
            <div
              className="absolute left-0 mt-2 w-40 rounded-md shadow-lg bg-white text-slate-900 border border-slate-200 z-50"
              onMouseDown={(e) => e.preventDefault()} // keep selection & keep open
            >
              <button
                className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2"
                onClick={() => setFontSize(FONT_SIZES.small)}
              >
                {curSize === FONT_SIZES.small && <Check size={14} />}
                <span style={{ fontSize: FONT_SIZES.small }}>Small</span>
              </button>
              <button
                className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2"
                onClick={() => setFontSize(FONT_SIZES.medium)}
              >
                {curSize === FONT_SIZES.medium && <Check size={14} />}
                <span style={{ fontSize: FONT_SIZES.medium }}>Medium</span>
              </button>
              <button
                className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2"
                onClick={() => setFontSize(FONT_SIZES.large)}
              >
                {curSize === FONT_SIZES.large && <Check size={14} />}
                <span style={{ fontSize: FONT_SIZES.large }}>Large</span>
              </button>
            </div>
          )}
        </div>

        {/* ⋯ More: ONLY Alignment + Insert + Delete (one group open at a time) */}
        <div className="relative" ref={moreRef}>
          <ToolbarButton
            title="More"
            onClick={() => setMoreOpen((s) => !s)}
            active={moreOpen}
          >
            <MoreHorizontal size={16} />
          </ToolbarButton>

          {moreOpen && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-slate-900 text-slate-50 ring-1 ring-black/10 z-50"
              role="menu"
              aria-orientation="vertical"
              onMouseDown={(e) => e.preventDefault()} // keep selection; do not auto-close
            >
              {/* Alignment group */}
              <button
                className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center justify-between"
                onClick={openAlignOnly}
              >
                <span className="inline-flex items-center gap-2">
                  Alignment
                </span>
                {alignOpen ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
              {alignOpen && (
                <div className="pb-1">
                  <button
                    className={`w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2 ${
                      alignActive("left") ? "bg-slate-800" : ""
                    }`}
                    onClick={() =>
                      editor.chain().focus().setTextAlign("left").run()
                    }
                  >
                    {alignActive("left") && <Check size={14} />}
                    <AlignLeft size={16} /> Left
                  </button>
                  <button
                    className={`w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2 ${
                      alignActive("center") ? "bg-slate-800" : ""
                    }`}
                    onClick={() =>
                      editor.chain().focus().setTextAlign("center").run()
                    }
                  >
                    {alignActive("center") && <Check size={14} />}
                    <AlignCenter size={16} /> Center
                  </button>
                  <button
                    className={`w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2 ${
                      alignActive("right") ? "bg-slate-800" : ""
                    }`}
                    onClick={() =>
                      editor.chain().focus().setTextAlign("right").run()
                    }
                  >
                    {alignActive("right") && <Check size={14} />}
                    <AlignRight size={16} /> Right
                  </button>
                  <button
                    className={`w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2 ${
                      alignActive("justify") ? "bg-slate-800" : ""
                    }`}
                    onClick={() =>
                      editor.chain().focus().setTextAlign("justify").run()
                    }
                  >
                    {alignActive("justify") && <Check size={14} />}
                    <AlignJustify size={16} /> Justify
                  </button>
                </div>
              )}

              {/* Insert group */}
              <button
                className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center justify-between"
                onClick={openInsertOnly}
              >
                <span className="inline-flex items-center gap-2">Insert</span>
                {insertOpen ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
              {insertOpen && (
                <div className="pb-1">
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2"
                    onClick={() =>
                      editor
                        .chain()
                        .focus()
                        .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                        .run()
                    }
                  >
                    <TableIcon size={16} /> Table
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2"
                    onClick={() => editor.chain().focus().addRowAfter().run()}
                  >
                    <Rows size={16} /> Row after
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2"
                    onClick={() =>
                      editor.chain().focus().addColumnAfter().run()
                    }
                  >
                    <Columns size={16} /> Column after
                  </button>
                </div>
              )}

              {/* Delete group */}
              <button
                className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center justify-between"
                onClick={openDeleteOnly}
              >
                <span className="inline-flex items-center gap-2">Delete</span>
                {deleteOpen ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
              {deleteOpen && (
                <div className="pb-2">
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2"
                    onClick={() => editor.chain().focus().deleteRow().run()}
                  >
                    <Trash2 size={16} /> Row
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2"
                    onClick={() => editor.chain().focus().deleteColumn().run()}
                  >
                    <Trash2 size={16} /> Column
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center gap-2"
                    onClick={() => editor.chain().focus().deleteTable().run()}
                  >
                    <Trash2 size={16} /> Table
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ---------- Editor content ---------- */}
      <EditorContent editor={editor} />

      {/* ---------- Styling ---------- */}
      <style jsx global>{`
        .tiptap .ProseMirror {
          color: #000;
        }
        .tiptap .ProseMirror ul,
        .tiptap .ProseMirror ol {
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }
        .tiptap .ProseMirror ul {
          list-style: disc;
        }
        .tiptap .ProseMirror ol {
          list-style: decimal;
        }
        .tiptap .ProseMirror li p {
          margin: 0;
        }

        .tiptap .ProseMirror table {
          border-collapse: collapse;
          width: 100%;
        }
        .tiptap .ProseMirror th,
        .tiptap .ProseMirror td {
          border: 1px solid #000;
          padding: 6px 8px;
        }
        .tiptap .ProseMirror th {
          background: #f1f5f9;
          font-weight: 600;
        }

        .tiptap .ProseMirror p.is-editor-empty:first-child::before {
          color: #94a3b8;
          content: "${placeholder}";
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
