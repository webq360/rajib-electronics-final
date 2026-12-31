"use client";

import React, { useRef, useState } from "react";
import { Copy, Check, Trash2, Plus, Sparkles, Code2, Terminal, Undo2, Redo2 } from "lucide-react";
import toast from "react-hot-toast";

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  onSave?: () => void;
  saving?: boolean;
  minHeight?: string;
  placeholder?: string;
  title?: string;
  type?: "head" | "body";
}

const HEAD_TEMPLATES: { label: string; snippet: string }[] = [
  {
    label: "Google Site Verification",
    snippet: '<meta name="google-site-verification" content="YOUR_GOOGLE_VERIFICATION_CODE" />',
  },
  {
    label: "Facebook Domain Verification",
    snippet: '<meta name="facebook-domain-verification" content="YOUR_FB_DOMAIN_VERIFICATION_CODE" />',
  },
  {
    label: "Google Tag Manager (GTM Head)",
    snippet: `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXX');</script>
<!-- End Google Tag Manager -->`,
  },
  {
    label: "Facebook Pixel Code",
    snippet: `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f.fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', 'YOUR_PIXEL_ID');
fbq('track', 'PageView');
</script>
<!-- End Meta Pixel Code -->`,
  },
  {
    label: "Custom Script Tag",
    snippet: `<script>
  // Write your custom JavaScript here
  console.log("Custom head script loaded");
</script>`,
  },
  {
    label: "Custom Style Tag",
    snippet: `<style>
  /* Custom Head CSS */
</style>`,
  },
  {
    label: "Custom Font / Link Tag",
    snippet: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" />',
  },
];

const BODY_TEMPLATES: { label: string; snippet: string }[] = [
  {
    label: "Google Tag Manager (noscript)",
    snippet: `<!-- Google Tag Manager (noscript) -->
<noscript>
  <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX"
  height="0" width="0" style="display:none;visibility:hidden"></iframe>
</noscript>
<!-- End Google Tag Manager (noscript) -->`,
  },
  {
    label: "Tawk.to Live Chat Widget",
    snippet: `<!-- Start of Tawk.to Script -->
<script type="text/javascript">
var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
(function(){
var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
s1.async=true;
s1.src='https://embed.tawk.to/YOUR_PROPERTY_ID/default';
s1.charset='UTF-8';
s1.setAttribute('crossorigin','*');
s0.parentNode.insertBefore(s1,s0);
})();
</script>
<!-- End of Tawk.to Script -->`,
  },
  {
    label: "Facebook Messenger Customer Chat",
    snippet: `<!-- Messenger Chat Plugin -->
<div id="fb-root"></div>
<div id="fb-customer-chat" class="fb-customerchat"></div>
<script>
  var chatbox = document.getElementById('fb-customer-chat');
  chatbox.setAttribute("page_id", "YOUR_PAGE_ID");
  chatbox.setAttribute("attribution", "biz_inbox");
</script>
<script>
  window.fbAsyncInit = function() {
    FB.init({
      xfbml            : true,
      version          : 'v18.0'
    });
  };
  (function(d, s, id) {
    var js, fjs = d.getElementsByTagName(s)[0];
    if (d.getElementById(id)) return;
    js = d.createElement(s); js.id = id;
    js.src = 'https://connect.facebook.net/en_US/sdk/xfbml.customerchat.js';
    fjs.parentNode.insertBefore(js, fjs);
  }(document, 'script', 'facebook-jssdk'));
</script>`,
  },
  {
    label: "Custom Body Script Tag",
    snippet: `<script>
  // Write custom body scripts here
  console.log("Body script active");
</script>`,
  },
  {
    label: "Custom HTML Notice / Widget",
    snippet: `<!-- Custom HTML Banner / Notice -->
<div class="custom-site-notice" style="display:none;">
  <p>Special Promotion Today!</p>
</div>`,
  },
];

export default function CodeEditor({
  value,
  onChange,
  onSave,
  saving = false,
  minHeight = "320px",
  placeholder,
  title,
  type = "head",
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [showTemplates, setShowTemplates] = useState(false);

  // Undo / Redo history state
  const [history, setHistory] = useState<string[]>([value]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const templates = type === "body" ? BODY_TEMPLATES : HEAD_TEMPLATES;
  const editorTitle = title || (type === "body" ? "body-code.html" : "header-code.html");
  const defaultPlaceholder = placeholder || (type === "body" 
    ? "<!-- Enter custom tags, noscript, live chat, or scripts to inject into <body> -->" 
    : "<!-- Enter custom header tags, verification meta, or scripts here -->");

  const lines = value ? value.split("\n") : [""];
  const lineCount = Math.max(lines.length, 1);

  // Push new state to history stack
  const updateValueWithHistory = (newVal: string) => {
    if (newVal === value) return;
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newVal);
    if (newHistory.length > 100) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    onChange(newVal);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const targetIdx = historyIndex - 1;
      const targetVal = history[targetIdx];
      setHistoryIndex(targetIdx);
      onChange(targetVal);
      toast.success("Undo", { duration: 1000, id: `editor-undo-${editorTitle}` });
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const targetIdx = historyIndex + 1;
      const targetVal = history[targetIdx];
      setHistoryIndex(targetIdx);
      onChange(targetVal);
      toast.success("Redo", { duration: 1000, id: `editor-redo-${editorTitle}` });
    }
  };

  // Sync scrolling between textarea and line-number gutter
  const handleScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Track cursor line and column
  const updateCursorPosition = () => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const val = textareaRef.current.value;
    const textBefore = val.substring(0, start);
    const lineList = textBefore.split("\n");
    const currentLine = lineList.length;
    const currentCol = lineList[lineList.length - 1].length + 1;
    setCursorPos({ line: currentLine, col: currentCol });
  };

  // Keyboard shortcuts (Tab, Shift+Tab, Enter indentation, Ctrl+S, Undo/Redo)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Ctrl+S or Cmd+S -> Save
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (onSave) onSave();
      return;
    }

    // Ctrl+Z / Cmd+Z (Undo) vs Ctrl+Shift+Z / Cmd+Shift+Z / Ctrl+Y (Redo)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) {
        handleRedo();
      } else {
        handleUndo();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      handleRedo();
      return;
    }

    // Tab key -> Insert 2 spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentValue = textarea.value;

      if (e.shiftKey) {
        // Shift+Tab: Remove 2 spaces if present at beginning of current line
        const beforeCursor = currentValue.substring(0, start);
        const lastNewline = beforeCursor.lastIndexOf("\n");
        const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
        const linePrefix = currentValue.substring(lineStart, lineStart + 2);

        if (linePrefix === "  ") {
          const newValue = currentValue.substring(0, lineStart) + currentValue.substring(lineStart + 2);
          updateValueWithHistory(newValue);
          setTimeout(() => {
            textarea.selectionStart = Math.max(lineStart, start - 2);
            textarea.selectionEnd = Math.max(lineStart, end - 2);
            updateCursorPosition();
          }, 0);
        }
      } else {
        // Tab: Insert 2 spaces
        const newValue = currentValue.substring(0, start) + "  " + currentValue.substring(end);
        updateValueWithHistory(newValue);
        setTimeout(() => {
          textarea.selectionStart = start + 2;
          textarea.selectionEnd = start + 2;
          updateCursorPosition();
        }, 0);
      }
      return;
    }

    // Enter key -> Preserve indentation of current line
    if (e.key === "Enter") {
      const start = textarea.selectionStart;
      const currentValue = textarea.value;
      const beforeCursor = currentValue.substring(0, start);
      const lastNewline = beforeCursor.lastIndexOf("\n");
      const currentLineText = currentValue.substring(lastNewline === -1 ? 0 : lastNewline + 1, start);
      const matchIndent = currentLineText.match(/^(\s+)/);

      if (matchIndent && matchIndent[1]) {
        e.preventDefault();
        const indent = matchIndent[1];
        const afterCursor = currentValue.substring(start);
        const newValue = beforeCursor + "\n" + indent + afterCursor;
        updateValueWithHistory(newValue);
        setTimeout(() => {
          textarea.selectionStart = start + 1 + indent.length;
          textarea.selectionEnd = start + 1 + indent.length;
          updateCursorPosition();
        }, 0);
      }
    }
  };

  const handleCopy = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success("Code copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    if (!value) return;
    if (window.confirm("Are you sure you want to clear all code in this editor?")) {
      updateValueWithHistory("");
      toast.success("Cleared");
    }
  };

  const insertSnippet = (snippet: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      updateValueWithHistory(value ? `${value}\n\n${snippet}` : snippet);
      setShowTemplates(false);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = value.substring(0, start);
    const after = value.substring(end);

    const needsNewline = before.length > 0 && !before.endsWith("\n");
    const prefix = needsNewline ? "\n\n" : "";
    const newValue = before + prefix + snippet + after;

    updateValueWithHistory(newValue);
    setShowTemplates(false);
    toast.success("Snippet inserted");

    setTimeout(() => {
      textarea.focus();
      const newPos = start + prefix.length + snippet.length;
      textarea.selectionStart = newPos;
      textarea.selectionEnd = newPos;
      updateCursorPosition();
    }, 0);
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <div className="rounded-2xl border border-gray-800 bg-[#1e1e1e] text-gray-200 overflow-hidden shadow-xl font-mono">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#181818] border-b border-gray-800 text-xs select-none">
        {/* Left: Window dots + File Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <div className="flex items-center gap-1.5 text-gray-400 text-[11px] font-medium bg-gray-900/60 px-2.5 py-1 rounded-md border border-gray-800">
            <Code2 className="w-3.5 h-3.5 text-[#167389]" />
            <span>{editorTitle}</span>
          </div>
        </div>

        {/* Right: Actions (Undo, Redo, Snippets, Copy, Clear, Save) */}
        <div className="flex items-center gap-1.5 sm:gap-2 relative">
          {/* Undo Button */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="flex items-center gap-1 px-2 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 disabled:opacity-30 disabled:hover:bg-gray-800 rounded-lg text-xs font-sans transition border border-gray-700"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          {/* Redo Button */}
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className="flex items-center gap-1 px-2 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 disabled:opacity-30 disabled:hover:bg-gray-800 rounded-lg text-xs font-sans transition border border-gray-700"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Redo</span>
          </button>

          {/* Quick Snippets Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTemplates(!showTemplates)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-xs font-sans transition border border-gray-700"
              title="Insert snippet"
            >
              <Plus className="w-3.5 h-3.5 text-pink-400" />
              <span>Insert Snippet</span>
            </button>

            {showTemplates && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[#252526] border border-gray-700 rounded-xl shadow-2xl z-30 py-1 font-sans text-xs overflow-hidden">
                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-700/60">
                  Ready-to-use {type === "body" ? "Body" : "Head"} Snippets
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {templates.map((tmpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => insertSnippet(tmpl.snippet)}
                      className="w-full text-left px-3 py-2 text-gray-200 hover:bg-[#167389] hover:text-white transition flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 opacity-70 shrink-0" />
                      <span className="truncate">{tmpl.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 disabled:opacity-40 rounded-lg text-xs font-sans transition border border-gray-700"
            title="Copy code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
          </button>

          {/* Clear Button */}
          <button
            type="button"
            onClick={handleClear}
            disabled={!value}
            className="p-1.5 bg-gray-800 hover:bg-red-900/40 text-gray-400 hover:text-red-400 disabled:opacity-40 rounded-lg transition border border-gray-700"
            title="Clear all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Quick Save Button */}
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="px-3 py-1.5 bg-[#167389] hover:bg-[#125f73] text-white rounded-lg text-xs font-sans font-medium transition shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              {saving ? "Saving..." : "Save (Ctrl+S)"}
            </button>
          )}
        </div>
      </div>

      {/* Editor Body: Line Numbers + Textarea */}
      <div className="relative flex text-xs sm:text-sm" style={{ minHeight }}>
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none py-3 px-3 sm:px-4 bg-[#1e1e1e] border-r border-gray-800 text-gray-600 text-right font-mono overflow-hidden sticky left-0 z-10"
          style={{ minWidth: lineCount > 999 ? "54px" : lineCount > 99 ? "44px" : "36px", lineHeight: "1.6rem" }}
        >
          {Array.from({ length: lineCount }).map((_, i) => {
            const isCurrentLine = cursorPos.line === i + 1;
            return (
              <div
                key={i}
                className={`transition-colors ${isCurrentLine ? "text-amber-400 font-bold" : "text-gray-600"}`}
                style={{ height: "1.6rem" }}
              >
                {i + 1}
              </div>
            );
          })}
        </div>

        {/* Code Input Area */}
        <div className="relative flex-1 bg-[#1e1e1e]">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              updateValueWithHistory(e.target.value);
              updateCursorPosition();
            }}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            onKeyUp={updateCursorPosition}
            onClick={updateCursorPosition}
            onFocus={updateCursorPosition}
            placeholder={defaultPlaceholder}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            rows={lineCount}
            className="w-full h-full p-3 font-mono text-xs sm:text-sm text-gray-100 bg-transparent resize-y focus:outline-none leading-[1.6rem] whitespace-pre"
            style={{
              minHeight,
              lineHeight: "1.6rem",
              tabSize: 2,
            }}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#181818] border-t border-gray-800 text-[11px] text-gray-500 font-sans select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Terminal className="w-3 h-3 text-[#167389]" />
            <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
          </span>
          <span>•</span>
          <span>{lineCount} {lineCount === 1 ? "line" : "lines"}</span>
          <span>•</span>
          <span>{value.length} chars</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-gray-400 font-mono">{type === "body" ? "HTML / Body Snippet" : "HTML / Head Snippet"}</span>
          <span>•</span>
          <span className="text-emerald-500 font-medium">UTF-8</span>
        </div>
      </div>
    </div>
  );
}
