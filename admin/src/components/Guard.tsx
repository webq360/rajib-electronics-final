"use client";
import { Suspense, useState, useEffect } from "react";
import { isAuthed } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";

// Only these routes are accessible without authentication
const PUBLIC_ROUTES = ["/login", "/forgot-password", "/reset-password"];

function GuardContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  const authed = typeof window !== "undefined" && isAuthed();

  useEffect(() => {
    setIsMounted(true);
    if (!isPublicRoute && !isAuthed()) {
      router.replace("/login");
    } else if (isPublicRoute && isAuthed() && pathname === "/login") {
      router.replace("/dashboard");
    }
  }, [router, pathname, isPublicRoute]);

  // For protected routes: wait until mounted and authenticated before rendering children
  if (!isPublicRoute) {
    if (!isMounted || !authed) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#167389]" />
        </div>
      );
    }
  }

  return <>{children}</>;
}

export default function Guard({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#167389]" />
        </div>
      }
    >
      <GuardContent>{children}</GuardContent>
    </Suspense>
  );
}
