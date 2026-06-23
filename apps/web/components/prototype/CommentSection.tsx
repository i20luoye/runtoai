"use client";

import React, { useState } from "react";
import { Star, Send, CheckCircle2 } from "lucide-react";
import { RatingStars } from "./RatingStars";
import { cn } from "@/lib/utils";

interface Comment {
  user: string;
  avatar: string;
  rating: number;
  date: string;
  content: string;
  replies?: { user: string; content: string; date: string }[];
}

interface CommentSectionProps {
  initialComments: Comment[];
}

export function CommentSection({ initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [username, setUsername] = useState("");
  const [userRating, setUserRating] = useState(5);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !username.trim()) return;

    const added: Comment = {
      user: username.trim(),
      avatar: username.trim().substring(0, 1).toUpperCase(),
      rating: userRating,
      date: new Date().toISOString().split("T")[0],
      content: newComment.trim(),
    };

    setComments([added, ...comments]);
    setNewComment("");
    setUsername("");
    setUserRating(5);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h3 className="text-lg font-semibold text-slate-900">用户评论 ({comments.length})</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">综合得分</span>
          <RatingStars
            initialRating={
              comments.length > 0
                ? comments.reduce((acc, c) => acc + c.rating, 0) / comments.length
                : 5
            }
          />
        </div>
      </div>

      {/* Form to submit review */}
      <form onSubmit={handleSubmit} className="rounded-xl border border-indigo-50/70 bg-indigo-50/10 p-5 space-y-4">
        <h4 className="text-sm font-semibold text-slate-800">发表您的评价</h4>
        
        {successMsg && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-100 animate-fadeIn">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            评价发表成功！您的评论已实时追加到列表中。
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">您的昵称</label>
            <input
              type="text"
              required
              placeholder="例如：AI探索家"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">评分星级</label>
            <div className="h-[38px] flex items-center">
              <RatingStars
                initialRating={userRating}
                interactive={true}
                onChange={setUserRating}
                size="lg"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">点评内容</label>
          <textarea
            required
            rows={3}
            placeholder="写下你对该工具的使用心得、优缺点评价或替代建议..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-indigo-500 focus:outline-none"
          ></textarea>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none"
        >
          提交评价
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Review List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">暂无评论，快来抢沙发吧！</div>
        ) : (
          comments.map((comment, index) => (
            <div key={index} className="flex gap-4 rounded-xl border border-slate-50 bg-white p-5 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-bold">
                {comment.avatar}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-800 text-sm">{comment.user}</span>
                    <div className="mt-0.5">
                      <RatingStars initialRating={comment.rating} size="sm" />
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">{comment.date}</span>
                </div>
                
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {comment.content}
                </p>

                {comment.replies && comment.replies.map((reply, rIdx) => (
                  <div key={rIdx} className="mt-3 rounded-lg bg-slate-50 p-3 text-xs border-l-2 border-indigo-500 text-slate-600">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-700">{reply.user} (官方回复)</span>
                      <span className="text-[10px] text-slate-400">{reply.date}</span>
                    </div>
                    <p>{reply.content}</p>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
