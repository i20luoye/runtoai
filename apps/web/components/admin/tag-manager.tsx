"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Tag, TagMutationPayload } from "@/lib/api";
import { createTag, updateTag } from "@/lib/api";

type FormState = TagMutationPayload & { id?: string };

const emptyForm: FormState = {
  name: "",
  slug: "",
  description: "",
  sortOrder: 0,
};

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20";

export function TagManager({ tags }: { tags: Tag[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return tags;
    return tags.filter((tag) =>
      [tag.name, tag.slug].some((value) =>
        value.toLowerCase().includes(keyword),
      ),
    );
  }, [tags, query]);

  async function submit() {
    setMessage(null);
    setError(null);
    try {
      if (form.id) {
        await updateTag(form.id, form);
        setMessage("标签已更新");
      } else {
        await createTag(form);
        setMessage("标签已创建");
      }
      setForm(emptyForm);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "保存失败");
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_24rem]">
      <section className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            className={inputClass}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索 name / slug"
          />
          <span className="text-sm text-muted-foreground">
            共 {filtered.length} 个标签
          </span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>name</TableHead>
              <TableHead>slug</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((tag) => (
              <TableRow key={tag.id}>
                <TableCell className="font-medium">{tag.name}</TableCell>
                <TableCell className="font-mono text-xs">{tag.slug}</TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setForm(tag)}
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    编辑
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            没有匹配的标签
          </div>
        ) : null}
      </section>

      <section className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">{form.id ? "编辑标签" : "新增标签"}</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForm(emptyForm)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            新建
          </Button>
        </div>
        <div className="grid gap-3">
          <input
            className={inputClass}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="name"
          />
          <input
            className={inputClass}
            value={form.slug}
            onChange={(event) => setForm({ ...form, slug: event.target.value })}
            placeholder="slug"
          />
          <input
            className={inputClass}
            value={form.description ?? ""}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
            placeholder="description"
          />
          <input
            className={inputClass}
            type="number"
            value={form.sortOrder ?? 0}
            onChange={(event) =>
              setForm({ ...form, sortOrder: Number(event.target.value) })
            }
            placeholder="sortOrder"
          />
          {error ? <p className="text-sm text-rose-700">{error}</p> : null}
          {message ? (
            <p className="text-sm text-emerald-700">{message}</p>
          ) : null}
          <Button type="button" onClick={submit}>
            <Save className="h-4 w-4" aria-hidden="true" />
            保存
          </Button>
        </div>
      </section>
    </div>
  );
}
