"use client";

import { api, setToken, clearToken } from "./api";

export interface User {
  id: string;
  email: string;
  name: string;
  xp: number;
  streak: number;
}

interface AuthResponse {
  token: string;
  user: User;
}

export async function register(
  email: string,
  name: string,
  password: string
): Promise<User> {
  const res = await api.post<AuthResponse>("/api/auth/register", {
    email,
    name,
    password,
  });
  setToken(res.token);
  storeUser(res.user);
  return res.user;
}

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<AuthResponse>("/api/auth/login", {
    email,
    password,
  });
  setToken(res.token);
  storeUser(res.user);
  return res.user;
}

export function logout(): void {
  clearToken();
  if (typeof window !== "undefined") {
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function storeUser(user: User): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user));
  }
}
