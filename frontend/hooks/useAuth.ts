"use client";

import { useEffect, useState } from "react";
import { getStoredUser, logout, type User } from "@/lib/auth";
import { useRouter } from "next/navigation";

export function useAuth(requireAuth = true) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored && requireAuth) {
      router.replace("/login");
      return;
    }
    setUser(stored);
    setLoading(false);
  }, [requireAuth, router]);

  return { user, loading, logout };
}
