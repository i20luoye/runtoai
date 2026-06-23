'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  Bell,
  Bot,
  ChevronDown,
  ExternalLink,
  FileInput,
  LayoutDashboard,
  Link2,
  Megaphone,
  Menu,
  Search,
  Settings,
  Sparkles,
  SquarePen,
  Sun,
  Wrench,
  X,
} from 'lucide-react'
import { adminStats } from '@/lib/prototype-data'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type NavItem = {
  label: string
  href: string
  icon: typeof Wrench
  badge?: number
}

type NavGroup = {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: '概览',
    items: [{ label: '仪表盘', href: '/prototype/admin', icon: LayoutDashboard }],
  },
  {
    label: '内容管理',
    items: [
      { label: '工具管理', href: '/prototype/admin/tools', icon: Wrench },
      { label: '新增工具', href: '/prototype/admin/tools/new', icon: SquarePen },
      {
        label: '提交审核',
        href: '/prototype/admin/submissions',
        icon: FileInput,
        badge: adminStats.pending,
      },
    ],
  },
  {
    label: '自动化',
    items: [
      { label: 'AI 自动整理', href: '/prototype/admin/ai-extraction', icon: Bot },
      { label: '爬虫采集', href: '/prototype/admin/crawler', icon: Search },
      {
        label: '链接检测',
        href: '/prototype/admin/link-checks',
        icon: Link2,
        badge: adminStats.brokenLinks,
      },
    ],
  },
  {
    label: '运营',
    items: [{ label: '广告位', href: '/prototype/admin/ads', icon: Megaphone }],
  },
]

function isActive(pathname: string, href: string) {
  if (href === '/prototype/admin') return pathname === href
  return pathname === href || pathname.startsWith(href + '/')
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-indigo-500 text-primary-foreground">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold leading-none text-foreground">
            RunToAI
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">控制台</p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                  >
                    <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          active
                            ? 'bg-primary-foreground/20 text-primary-foreground'
                            : 'bg-primary/10 text-primary',
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <Link
          href="/prototype"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ExternalLink className="size-[18px]" aria-hidden="true" />
          返回前台
        </Link>
      </div>
    </div>
  )
}

export function AdminShell({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-secondary/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        <SidebarBody />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 z-10 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary"
              aria-label="关闭菜单"
            >
              <X className="size-5" />
            </button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* 顶栏 */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="打开菜单"
          >
            <Menu className="size-5" />
          </Button>

          <nav
            className="hidden items-center gap-1.5 text-sm sm:flex"
            aria-label="面包屑"
          >
            <Link
              href="/prototype/admin"
              className="text-muted-foreground hover:text-foreground"
            >
              控制台
            </Link>
            <span className="text-border" aria-hidden="true">
              /
            </span>
            <span className="font-medium text-foreground">{title}</span>
          </nav>

          <div className="relative ml-auto hidden max-w-md flex-1 items-center md:flex lg:ml-6 lg:mr-auto">
            <Search
              className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="搜索工具、提交、链接…"
              aria-label="后台搜索"
              className="h-10 w-full rounded-lg border border-border bg-secondary/60 pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
              aria-label="主题"
            >
              <Sun className="size-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground"
              aria-label="通知"
            >
              <Bell className="size-5" />
              <span className="absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-destructive-foreground">
                {adminStats.pending}
              </span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
              aria-label="设置"
            >
              <Settings className="size-5" />
            </Button>
            <button
              type="button"
              className="ml-1 flex items-center gap-2 rounded-lg p-1 pr-2 text-left hover:bg-secondary"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-indigo-500 text-xs font-semibold text-primary-foreground">
                A
              </span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-sm font-medium text-foreground">
                  管理员
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  Administrator
                </span>
              </span>
              <ChevronDown
                className="hidden size-4 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex shrink-0 items-center gap-2">{actions}</div>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}

const statusStyles: Record<string, string> = {
  已发布: 'bg-success/10 text-success border-success/20',
  正常: 'bg-success/10 text-success border-success/20',
  已通过: 'bg-success/10 text-success border-success/20',
  草稿: 'bg-muted text-muted-foreground border-border',
  待审核: 'bg-warning/10 text-warning border-warning/20',
  超时: 'bg-warning/10 text-warning border-warning/20',
  异常: 'bg-destructive/10 text-destructive border-destructive/20',
  已拒绝: 'bg-destructive/10 text-destructive border-destructive/20',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium',
        statusStyles[status] ?? 'bg-secondary text-secondary-foreground border-border',
      )}
    >
      {status}
    </span>
  )
}
