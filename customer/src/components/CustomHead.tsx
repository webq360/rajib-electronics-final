"use client";

import { useEffect } from "react";

interface CustomHeadProps {
  code?: string;
}

/**
 * Client-side script/tag runner to ensure verification tags & scripts from headerCode are dynamically injected and executed
 */
export default function CustomHead({ code }: CustomHeadProps) {
  useEffect(() => {
    if (!code || typeof document === "undefined") return;

    // Create a temporary container to parse tags
    const temp = document.createElement("div");
    temp.innerHTML = code;

    const injectedElements: HTMLElement[] = [];

    // Process all children
    Array.from(temp.children).forEach((node, index) => {
      const tagName = node.tagName.toLowerCase();

      if (tagName === "script") {
        const scriptEl = document.createElement("script");
        Array.from(node.attributes).forEach((attr) => {
          scriptEl.setAttribute(attr.name, attr.value);
        });
        if (node.textContent) {
          scriptEl.text = node.textContent;
        }
        scriptEl.setAttribute("data-custom-head-script", `script-${index}`);
        document.head.appendChild(scriptEl);
        injectedElements.push(scriptEl);
      } else if (tagName === "meta") {
        const metaEl = document.createElement("meta");
        Array.from(node.attributes).forEach((attr) => {
          metaEl.setAttribute(attr.name, attr.value);
        });
        metaEl.setAttribute("data-custom-head-meta", `meta-${index}`);
        document.head.appendChild(metaEl);
        injectedElements.push(metaEl);
      } else if (tagName === "link") {
        const linkEl = document.createElement("link");
        Array.from(node.attributes).forEach((attr) => {
          linkEl.setAttribute(attr.name, attr.value);
        });
        linkEl.setAttribute("data-custom-head-link", `link-${index}`);
        document.head.appendChild(linkEl);
        injectedElements.push(linkEl);
      } else if (tagName === "style") {
        const styleEl = document.createElement("style");
        Array.from(node.attributes).forEach((attr) => {
          styleEl.setAttribute(attr.name, attr.value);
        });
        styleEl.textContent = node.textContent;
        styleEl.setAttribute("data-custom-head-style", `style-${index}`);
        document.head.appendChild(styleEl);
        injectedElements.push(styleEl);
      }
    });

    return () => {
      injectedElements.forEach((el) => {
        if (el.parentNode) el.parentNode.removeChild(el);
      });
    };
  }, [code]);

  return null;
}
