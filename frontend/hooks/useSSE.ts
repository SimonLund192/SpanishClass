"use client";

import { useCallback, useRef } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

interface SSECallbacks {
  onToken: (token: string) => void;
  onDone: (correction: Correction | null) => void;
  onError: (message: string) => void;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

export function useSSE() {
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (path: string, body: unknown, callbacks: SSECallbacks) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        callbacks.onError("Failed to connect");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          try {
            const event = JSON.parse(raw) as {
              type: string;
              content?: string;
              correction?: Correction;
            };

            if (event.type === "token" && event.content) {
              callbacks.onToken(event.content);
            } else if (event.type === "done") {
              callbacks.onDone(event.correction ?? null);
            } else if (event.type === "error") {
              callbacks.onError(event.content ?? "Unknown error");
            }
          } catch {
            // Malformed event — skip
          }
        }
      }
    },
    []
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { send, abort };
}
