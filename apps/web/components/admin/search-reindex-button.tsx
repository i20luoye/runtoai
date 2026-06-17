"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { reindexAdminTools } from "@/lib/api";

export function SearchReindexButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleReindex() {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const result = await reindexAdminTools();
      setMessage(`已重建 ${result.syncedCount} 个工具索引`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "重建索引失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button type="button" onClick={handleReindex} disabled={loading}>
        <RefreshCw
          className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"}
          aria-hidden="true"
        />
        重建工具索引
      </Button>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
