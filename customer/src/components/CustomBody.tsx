"use client";

import { useEffect } from "react";

interface CustomBodyProps {
  code?: string;
}

/**
 * Client-side script runner for custom body code (e.g. Chat widgets, tracking pixels, dynamic scripts)
 */
export default function CustomBody({ code }: CustomBodyProps) {
  useEffect(() => {
    if (!code || typeof document === "undefined") return;

    // Parse any script tags from code and execute them dynamically on client
    const temp = document.createElement("div");
    temp.innerHTML = code;

    const scripts = Array.from(temp.querySelectorAll("script"));
    const injectedScripts: HTMLScriptElement[] = [];

    scripts.forEach((oldScript, idx) => {
      const newScript = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      if (oldScript.textContent) {
        newScript.text = oldScript.textContent;
      }
      newScript.setAttribute("data-custom-body-script", `script-${idx}`);
      document.body.appendChild(newScript);
      injectedScripts.push(newScript);
    });

    return () => {
      injectedScripts.forEach((s) => {
        if (s.parentNode) s.parentNode.removeChild(s);
      });
    };
  }, [code]);

  return null;
}
