'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { toast } from 'sonner'
import type { Comment } from '@/lib/prototype-data'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { RatingStars } from './rating-stars'

export function CommentSection({ comments }: { comments: Comment[] }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!rating) {
      toast.error('请先选择评分')
      return
    }
    if (!text.trim()) {
      toast.error('请输入评价内容')
      return
    }
    toast.success('评价已提交，将在审核后展示')
    setRating(0)
    setText('')
  }

  return (
    <div>
      <form
        onSubmit={submit}
        className="rounded-xl border border-border bg-card p-4"
      >
        <p className="text-sm font-medium text-foreground">发表你的评价</p>
        <div className="mt-3 flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i + 1)}
              onMouseEnter={() => setHover(i + 1)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${i + 1} 星`}
            >
              <Star
                className={cn(
                  'size-6 transition-colors',
                  (hover || rating) > i
                    ? 'fill-warning text-warning'
                    : 'text-muted-foreground/40',
                )}
              />
            </button>
          ))}
          <span className="ml-2 text-sm text-muted-foreground">
            {rating ? `${rating} 分` : '点击星星评分'}
          </span>
        </div>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="分享你的使用体验，帮助其他用户更好地选择…"
          className="mt-3 min-h-24 resize-none"
        />
        <div className="mt-3 flex justify-end">
          <Button type="submit">提交评价</Button>
        </div>
      </form>

      <ul className="mt-4 space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <span
                className="flex size-9 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: c.avatarColor }}
                aria-hidden="true"
              >
                {c.user.slice(0, 1)}
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">{c.user}</p>
                <RatingStars rating={c.rating} size={12} />
              </div>
              <span className="ml-auto text-xs text-muted-foreground">
                {c.date}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {c.content}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
