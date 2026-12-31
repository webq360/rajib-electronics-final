"use client";

import { useEffect, useState } from "react";

interface Logo {
  _id: string;
  logoUrl: string;
  isActive: boolean;
}

interface SocialLink {
  _id: string;
  platform: string;
  value: string;
  label: string;
  resolvedLink?: string;
}

interface ContactInfo {
  emails: string[];
  phones: string[];
  location?: string;
  address?: string;
}

interface SiteSettings {
  siteName: string;
  hotline: string;
  logos: Logo[];
  socialLinks: SocialLink[];
  contactInfo: ContactInfo;
  headerCode?: string;
  customHeadCode?: string;
  bodyCode?: string;
  customBodyCode?: string;
  isOnlinePaymentEnabled?: boolean;
}

// Stable derived values cached at module level — never recreated
let cache: SiteSettings | null = null;
let activeLogo: Logo | undefined = undefined;
let socialLinks: SocialLink[] = [];
let emails: string[] = [];
let phones: string[] = [];
let hotline: string = "";
let location: string = "Ishwardi, Pabna, Rajshahi, Bangladesh";
let headerCode: string = "";
let bodyCode: string = "";
let isOnlinePaymentEnabled: boolean = true;
let siteName: string = process.env.NEXT_PUBLIC_BRAND || "Rajib Electronics";
let fetchPromise: Promise<void> | null = null;

function applyCache(data: SiteSettings) {
  cache = data;
  siteName = data.siteName ?? (process.env.NEXT_PUBLIC_BRAND || "Rajib Electronics");
  hotline = data.hotline || "";
  activeLogo = data.logos.find((l) => l.isActive);
  socialLinks = data.socialLinks ?? [];
  emails = data.contactInfo?.emails ?? [];
  phones = data.contactInfo?.phones ?? [];
  location = data.contactInfo?.location || data.contactInfo?.address || "Ishwardi, Pabna, Rajshahi, Bangladesh";
  headerCode = data.headerCode || data.customHeadCode || "";
  bodyCode = data.bodyCode || data.customBodyCode || "";
  isOnlinePaymentEnabled = data.isOnlinePaymentEnabled !== false;
}

export function usePublicSettings() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    if (cache) return;
    if (fetchPromise) {
      fetchPromise.then(() => forceUpdate((n) => n + 1));
      return;
    }
    const API = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api/v1";
    if (!API) return;
    fetchPromise = fetch(`${API}/settings`)
      .then((r) => r.json())
      .then((res) => {
        if (!res.data) return;
        applyCache(res.data);
        forceUpdate((n) => n + 1);
      })
      .catch(() => {});
  }, []);

  return { siteName, activeLogo, socialLinks, emails, phones, hotline, location, headerCode, bodyCode, isOnlinePaymentEnabled };
}
