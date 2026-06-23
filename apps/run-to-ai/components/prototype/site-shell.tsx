'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Bell,
  Briefcase,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  LayoutDashboard,
  Newspaper,
  PanelLeft,
  Plus,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react'
import { categories } from '@/lib/prototype-data'
import { Button } from '@/components/ui/button'
import { SearchBar } from './search-bar'
import { cn } from '@/lib/utils'

type NavItem = {
  label: string
  href: string
  icon: typeof Home
  badge?: number
}

const mainNav: NavItem[] = [
  { label: '首页', href: '/prototype', icon: Home },
  { label: '工具库', href: '/prototype/tools', icon: LayoutGrid },
  { label: '排行榜', href: '/prototype/rankings', icon: Trophy },
  { label: '场景推荐', href: '/prototype/geo', icon: Compass },
  { label: 'AI 资讯', href: '/prototype/news', icon: Newspaper },
]

const joinNav: NavItem[] = [
  { label: '提交工具', href: '/prototype/submit', icon: Plus },
  { label: '商务合作', href: '/prototype/business', icon: Briefcase },
]

function isActive(pathname: string, href: string) {
  if (href === '/prototype') return pathname === '/prototype'
  return pathname === href || pathname.startsWith(href + '/')
}

function SidebarLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem
  pathname: string
  onNavigate?: () => void
}) {
  const active = isActive(pathname, item.href)
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
        active
          ? 'bg-secondary text-foreground'
          : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
      )}
    >
      <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge != null && (
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
          {item.badge}
        </span>
      )}
    </Link>
  )
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const [catOpen, setCatOpen] = useState(
    pathname.startsWith('/prototype/categories'),
  )

  return (
    <div className="flex h-full flex-col">
      <Link
        href="/prototype"
        onClick={onNavigate}
        className="flex h-16 items-center gap-3 px-5"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-indigo-500 text-primary-foreground shadow-sm">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-base font-bold leading-none text-foreground">
            RunToAI
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            AI 工具导航
          </span>
        </span>
      </Link>

      <div className="px-3 pb-2">
        <SearchBar compact />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {mainNav.map((item) => (
          <SidebarLink
            key={item.href}
            item={
              item.href === '/prototype/tools'
                ? { ...item, badge: categories.reduce((s, c) => s + c.count, 0) }
                : item
            }
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ))}

        {/* 可展开的分类组 */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setCatOpen((v) => !v)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              pathname.startsWith('/prototype/categories')
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
            )}
            aria-expanded={catOpen}
          >
            <LayoutDashboard className="size-[18px] shrink-0" aria-hidden="true" />
            <span className="flex-1 text-left">工具分类</span>
            <ChevronDown
              className={cn(
                'size-4 shrink-0 transition-transform',
                catOpen && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>
          {catOpen && (
            <div className="mt-1 space-y-0.5 pl-4">
              {categories.map((c) => {
                const href = `/prototype/categories/${c.slug}`
                const active = pathname === href
                return (
                  <Link
                    key={c.slug}
                    href={href}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                      active
                        ? 'bg-primary/10 font-medium text-primary'
                        : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
                    )}
                  >
                    <span className="truncate">{c.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {c.count}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <div className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          参与
        </div>
        {joinNav.map((item) => (
          <SidebarLink
            key={item.href}
            item={item}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <Link
          href="/prototype/admin"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
        >
          <LayoutDashboard className="size-[18px]" aria-hidden="true" />
          进入管理后台
        </Link>
      </div>
    </div>
  )
}

export function SiteShell({
  children,
  title,
}: {
  children: ReactNode
  title?: string
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-secondary/40">
      {/* 桌面侧边栏 */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        <SidebarBody />
      </aside>

      {/* 移动端抽屉 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary"
              aria-label="关闭菜单"
            >
              <X className="size-5" />
            </button>
            <SidebarBody onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* 内嵌顶栏 */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="打开菜单"
          >
            <PanelLeft className="size-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-foreground">
              {title ?? 'RunToAI'}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
              aria-label="收藏夹"
            >
              <Heart className="size-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-muted-foreground"
              aria-label="通知"
            >
              <Bell className="size-5" />
              <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-destructive" />
            </Button>
            <Button asChild className="hidden sm:inline-flex">
              <Link href="/prototype/submit">
                <Plus className="size-4" aria-hidden="true" />
                提交工具
              </Link>
            </Button>
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-indigo-500 text-sm font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              U
            </span>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <SiteFooterInline />
      </div>
    </div>
  )
}

function SiteFooterInline() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-indigo-500 text-primary-foreground">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            <span className="font-bold text-foreground">RunToAI</span>
            <span className="text-sm text-muted-foreground">· 中文 AI 工具导航</span>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link href="/prototype/tools" className="hover:text-primary">
              工具库
            </Link>
            <Link href="/prototype/rankings" className="hover:text-primary">
              排行榜
            </Link>
            <Link href="/prototype/geo" className="hover:text-primary">
              场景推荐
            </Link>
            <Link href="/prototype/news" className="hover:text-primary">
              资讯
            </Link>
            <Link href="/prototype/business" className="hover:text-primary">
              商务合作
            </Link>
          </nav>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} RunToAI 原型演示 · 数据均为示例
        </p>
      </div>
    </footer>
  )
}

export function PageHeader({
  title,
  description,
  breadcrumb,
}: {
  title: string
  description?: string
  breadcrumb?: { label: string; href?: string }[]
}) {
  return (
    <div className="mx-auto max-w-[1600px] px-4 pt-8 sm:px-6">
      {breadcrumb && breadcrumb.length > 0 && (
        <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          {breadcrumb.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {b.href ? (
                <Link href={b.href} className="hover:text-primary">
                  {b.label}
                </Link>
              ) : (
                <span className="text-foreground">{b.label}</span>
              )}
              {i < breadcrumb.length - 1 && (
                <span aria-hidden="true" className="text-border">
                  /
                </span>
              )}
            </span>
          ))}
        </nav>
      )}
      <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance sm:text-3xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-3xl text-pretty leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}
