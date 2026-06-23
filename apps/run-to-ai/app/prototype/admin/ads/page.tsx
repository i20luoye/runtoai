"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { AdminShell, StatusBadge } from "@/components/prototype/admin-shell"
import { AdminTable, Th, Td } from "@/components/prototype/admin-ui"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { ads as initial } from "@/lib/prototype-data"

const positions = ["首页顶部", "首页工具区", "工具详情页", "分类页", "资讯页", "侧边推荐位"]

export default function AdsPage() {
  const [ads, setAds] = useState(initial)

  function toggle(id: string) {
    setAds((a) => a.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)))
  }

  function remove(id: string) {
    setAds((a) => a.filter((x) => x.id !== id))
    toast.success("已删除广告位")
  }

  return (
    <AdminShell
      title="广告位管理"
      description="配置各页面的广告投放与排序"
      actions={
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="size-4" /> 新建广告位
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>新建广告位</DialogTitle>
            </DialogHeader>
            <form
              id="ad-form"
              onSubmit={(e) => {
                e.preventDefault()
                toast.success("广告位已创建（演示）")
              }}
              className="grid gap-4"
            >
              <div className="grid gap-2">
                <Label htmlFor="ad-name">名称</Label>
                <Input id="ad-name" placeholder="广告位名称" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ad-pos">展示位置</Label>
                <Select>
                  <SelectTrigger id="ad-pos">
                    <SelectValue placeholder="选择位置" />
                  </SelectTrigger>
                  <SelectContent>
                    {positions.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ad-link">跳转链接</Label>
                <Input id="ad-link" placeholder="https://" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="ad-start">开始日期</Label>
                  <Input id="ad-start" type="date" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="ad-end">结束日期</Label>
                  <Input id="ad-end" type="date" />
                </div>
              </div>
            </form>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">取消</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button type="submit" form="ad-form">
                  创建
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      }
    >
      <Card className="mb-6 border-primary/20 bg-accent/40 p-4">
        <p className="text-sm text-muted-foreground text-pretty">
          关闭的广告位不会在前台展示。拖动排序在正式版本中可调整同一位置下的展示顺序，此原型以「排序」列示意。
        </p>
      </Card>

      <AdminTable
        head={
          <>
            <Th className="w-16">排序</Th>
            <Th>广告位</Th>
            <Th className="hidden md:table-cell">位置</Th>
            <Th className="hidden lg:table-cell">投放周期</Th>
            <Th>状态</Th>
            <Th className="text-right">操作</Th>
          </>
        }
      >
        {[...ads]
          .sort((a, b) => a.order - b.order)
          .map((ad) => (
            <tr key={ad.id} className="hover:bg-muted/40">
              <Td className="text-muted-foreground">{ad.order}</Td>
              <Td>
                <div className="flex items-center gap-1.5">
                  <p className="font-medium text-foreground">{ad.name}</p>
                  <a
                    href={ad.link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground hover:text-primary"
                    aria-label="访问链接"
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </Td>
              <Td className="hidden md:table-cell text-muted-foreground">{ad.position}</Td>
              <Td className="hidden lg:table-cell text-muted-foreground">
                {ad.start} ~ {ad.end}
              </Td>
              <Td>
                <button onClick={() => toggle(ad.id)} aria-label="切换状态">
                  <StatusBadge status={ad.enabled ? "正常" : "草稿"} />
                </button>
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-1">
                  <Button size="icon" variant="ghost" className="size-8" aria-label="编辑">
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 text-destructive hover:text-destructive"
                    aria-label="删除"
                    onClick={() => remove(ad.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
      </AdminTable>
    </AdminShell>
  )
}
