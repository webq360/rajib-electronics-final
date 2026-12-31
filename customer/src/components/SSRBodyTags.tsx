import React from "react";

interface SSRBodyTagsProps {
  code?: string;
}

/**
 * Server-rendered body tags from custom body code (GTM noscript, custom widgets, scripts, etc.)
 */
export default function SSRBodyTags({ code }: SSRBodyTagsProps) {
  if (!code || !code.trim()) return null;

  return (
    <div
      id="custom-body-injections"
      dangerouslySetInnerHTML={{ __html: code }}
      style={{ display: "contents" }}
    />
  );
}
