"use client";

import React from "react";
import DOMPurify from "dompurify";
import { showToast } from "@/shared/Toast/toast";


type Props = {
  html: string | undefined | null;
  className?: string;
  placeholder?: string; // shown when html is empty
  copyLabel?: string; // button label override
};

export default function RichTextViewer({
  html,
  className,
  placeholder = "—",
  copyLabel = "Copy",
}: Props) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const clean = React.useMemo(() => {
    const raw = typeof html === "string" ? html : "";
    return DOMPurify.sanitize(raw, {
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
  }, [html]);

  const isEmpty = !clean || clean.replace(/<[^>]+>/g, "").trim() === "";

  /** Extract plain text from HTML string */
  const getPlainText = React.useCallback((htmlString: string) => {
    const div = document.createElement("div");
    div.innerHTML = htmlString;
    return div.innerText || "";
  }, []);

  /** Try modern copy with text/html + text/plain */
  const copyWithClipboardAPI = React.useCallback(
    async (htmlString: string) => {
      const plain = getPlainText(htmlString);
      // Some browsers require ClipboardItem to exist
      if (typeof window.ClipboardItem === "undefined") {
        throw new Error("ClipboardItem not supported");
      }
      const item = new ClipboardItem({
        "text/html": new Blob([htmlString], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      });
      await navigator.clipboard.write([item]);
    },
    [getPlainText]
  );

  /** Fallback: copy by selecting a hidden contenteditable */
  const copyWithExecCommand = React.useCallback((htmlString: string) => {
    const stealth = document.createElement("div");
    stealth.setAttribute("contenteditable", "true");
    stealth.style.position = "fixed";
    stealth.style.left = "-99999px";
    stealth.style.top = "0";
    stealth.innerHTML = htmlString;
    document.body.appendChild(stealth);

    const range = document.createRange();
    range.selectNodeContents(stealth);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);

    const ok = document.execCommand("copy"); // legacy but widely supported
    sel?.removeAllRanges();
    document.body.removeChild(stealth);

    if (!ok) throw new Error("execCommand copy failed");
  }, []);

  /** If there is a user selection inside the viewer, copy only that (with formatting) */
  const getSelectedHtmlInside = React.useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;

    const range = sel.getRangeAt(0);
    const container = containerRef.current;
    if (!container) return null;

    // Ensure the selection is inside our viewer container
    if (!container.contains(range.commonAncestorContainer)) return null;

    const frag = range.cloneContents();
    const div = document.createElement("div");
    div.appendChild(frag);
    return div.innerHTML;
  }, []);

  const copyRich = React.useCallback(async () => {
    try {
      // 1) Selection inside viewer? copy only that
      const selectedHtml = getSelectedHtmlInside();
      const htmlToCopy =
        selectedHtml && selectedHtml.trim()
          ? selectedHtml
          : isEmpty
          ? `<p>${placeholder}</p>`
          : clean;

      // 2) Try modern path
      if (navigator.clipboard && "write" in navigator.clipboard) {
        await copyWithClipboardAPI(htmlToCopy);
        showToast("success", "Content copied with formatting!");
        return;
      }

      // 3) Fallback (execCommand)
      await copyWithExecCommand(htmlToCopy);
      showToast("success", "Content copied with formatting!");
    } catch {
      // Last fallback: plain text
      try {
        const plain = getPlainText(isEmpty ? placeholder : clean);
        await navigator.clipboard.writeText(plain);
        showToast("success", "Content copied (plain text).");
      } catch {
        showToast("error", "Copy failed. Try again.");
      }
    }
  }, [
    clean,
    isEmpty,
    placeholder,
    getPlainText,
    copyWithClipboardAPI,
    copyWithExecCommand,
    getSelectedHtmlInside,
  ]);

  return (
    <div className={["tiptap", className].join(" ")} ref={containerRef}>
      {/* Copy button (top-right) */}
      <div className="flex justify-end mb-1">
        <button
          type="button"
          onClick={copyRich}
          className="px-2 py-1 text-xs border border-slate-300 rounded bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          title="Copy with formatting"
        >
          {copyLabel}
        </button>
      </div>

      {/* The content */}
      <div
        className="ProseMirror border border-slate-200 rounded-md p-3 bg-white text-sm"
        style={{ color: "#000" }}
        // render sanitized html (or placeholder)
        dangerouslySetInnerHTML={{
          __html: isEmpty ? `<p>${placeholder}</p>` : clean,
        }}
      />

      {/* Minimal styling to match editor */}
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

        .tiptap .ProseMirror a {
          color: #0ea5e9;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
