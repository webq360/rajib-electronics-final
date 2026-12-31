import React from "react";

interface SSRHeadTagsProps {
  code?: string;
}

interface ParsedTag {
  type: "meta" | "link" | "style" | "script" | "noscript";
  attrs: Record<string, string>;
  content?: string;
}

function parseAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = attrRegex.exec(attrString)) !== null) {
    const key = match[1];
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = val;
  }
  return attrs;
}

/**
 * Extracts and parses HTML tags from raw string for SSR rendering into <head>
 */
function parseHeadTags(html: string): ParsedTag[] {
  const tags: ParsedTag[] = [];
  if (!html || !html.trim()) return tags;

  // Remove HTML comments
  const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, "");

  // Match meta tags
  const metaRegex = /<meta\s+([^>]+?)\/?>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(cleanHtml)) !== null) {
    tags.push({ type: "meta", attrs: parseAttributes(match[1]) });
  }

  // Match link tags
  const linkRegex = /<link\s+([^>]+?)\/?>/gi;
  while ((match = linkRegex.exec(cleanHtml)) !== null) {
    tags.push({ type: "link", attrs: parseAttributes(match[1]) });
  }

  // Match style tags
  const styleRegex = /<style(?:\s+([^>]*?))?>([\s\S]*?)<\/style>/gi;
  while ((match = styleRegex.exec(cleanHtml)) !== null) {
    tags.push({
      type: "style",
      attrs: match[1] ? parseAttributes(match[1]) : {},
      content: match[2],
    });
  }

  // Match script tags
  const scriptRegex = /<script(?:\s+([^>]*?))?>([\s\S]*?)<\/script>/gi;
  while ((match = scriptRegex.exec(cleanHtml)) !== null) {
    tags.push({
      type: "script",
      attrs: match[1] ? parseAttributes(match[1]) : {},
      content: match[2],
    });
  }

  // Match noscript tags
  const noscriptRegex = /<noscript(?:\s+([^>]*?))?>([\s\S]*?)<\/noscript>/gi;
  while ((match = noscriptRegex.exec(cleanHtml)) !== null) {
    tags.push({
      type: "noscript",
      attrs: match[1] ? parseAttributes(match[1]) : {},
      content: match[2],
    });
  }

  return tags;
}

/**
 * Server-rendered Head tags from custom header code
 */
export default function SSRHeadTags({ code }: SSRHeadTagsProps) {
  if (!code || !code.trim()) return null;

  const tags = parseHeadTags(code);

  return (
    <>
      {tags.map((tag, idx) => {
        if (tag.type === "meta") {
          return <meta key={`meta-${idx}`} {...(tag.attrs as React.MetaHTMLAttributes<HTMLMetaElement>)} />;
        }
        if (tag.type === "link") {
          return <link key={`link-${idx}`} {...(tag.attrs as React.LinkHTMLAttributes<HTMLLinkElement>)} />;
        }
        if (tag.type === "style") {
          return (
            <style
              key={`style-${idx}`}
              {...(tag.attrs as React.StyleHTMLAttributes<HTMLStyleElement>)}
              dangerouslySetInnerHTML={{ __html: tag.content || "" }}
            />
          );
        }
        if (tag.type === "script") {
          return (
            <script
              key={`script-${idx}`}
              {...(tag.attrs as React.ScriptHTMLAttributes<HTMLScriptElement>)}
              dangerouslySetInnerHTML={tag.content ? { __html: tag.content } : undefined}
            />
          );
        }
        if (tag.type === "noscript") {
          return (
            <noscript
              key={`noscript-${idx}`}
              {...(tag.attrs as React.HTMLAttributes<HTMLElement>)}
              dangerouslySetInnerHTML={tag.content ? { __html: tag.content } : undefined}
            />
          );
        }
        return null;
      })}
    </>
  );
}
