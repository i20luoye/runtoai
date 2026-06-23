"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, Search, Pencil, Trash2, Star } from "lucide-react"
import { AdminShell, StatusBadge } from "@/components/prototype/admin-shell"
import { AdminTable, Th, Td } from "@/components/prototype/admin-ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { tools, categories, getCategoryName } from "@/lib/prototype-data"

export default function AdminToolsPage() {
  const [q, setQ] = useState("")
  const [cat, setCat] = useState("all")

  const rows = useMemo(() => {
    return tools.filter((t) => {
      const matchQ = !q || t.name.toLowerCase().includes(q.toLowerCase()) || t.tagline.includes(q)
      const matchCat = cat === "all" || t.category === cat
      return matchQ && matchCat
    })
  }, [q, cat])

  return (
    <AdminShell
      title="工具管理"
      description={`共 ${tools.length} 个工具`}
      actions={
        <Button asChild size="sm">
          <Link href="/prototype/admin/tools/new">
            <Plus className="size-4" /> 新增工具
          </Link>
        </Button>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索工具名称 / 简介"
            className="pl-9"
          />
        </div>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="全部分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部分类</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4">
        <AdminTable
          head={
            <>
              <Th>工具</Th>
              <Th className="hidden md:table-cell">分类</Th>
              <Th className="hidden sm:table-cell">价格</Th>
              <Th className="hidden lg:table-cell">浏览</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </>
          }
        >
          {rows.map((t) => (
            <tr key={t.slug} className="hover:bg-muted/40">
              <Td>
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-foreground">
                    {t.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate font-medium text-foreground">{t.name}</p>
                      {t.featured ? <Star className="size-3.5 fill-warning text-warning" /> : null}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{t.tagline}</p>
                  </div>
                </div>
              </Td>
              <Td className="hidden md:table-cell text-muted-foreground">{getCategoryName(t.category)}</Td>
              <Td className="hidden sm:table-cell text-muted-foreground">{t.pricing}</Td>
              <Td className="hidden lg:table-cell text-muted-foreground">{t.views.toLocaleString()}</Td>
              <Td>
                <StatusBadge status="已发布" />
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-1">
                  <Button asChild size="icon" variant="ghost" className="size-8">
                    <Link href={`/prototype/admin/tools/new?edit=${t.slug}`} aria-label="编辑">
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <Button size="icon" variant="ghost" className="size-8 text-destructive hover:text-destructive" aria-label="删除">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </AdminTable>
        {rows.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">没有匹配的工具</p>
        ) : null}
      </div>
    </AdminShell>
  )
}
