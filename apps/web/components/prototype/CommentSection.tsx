"use client";

import React, { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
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
      <div className="flex items-center justify-between border-b border-[#2A3035] pb-4">
        <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">用户点评流 ({comments.length})</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-450 font-semibold">综合评分</span>
          <RatingStars
            initialRating={
              comments.length > 0
                ? comments.reduce((acc, c) => acc + c.rating, 0) / comments.length
                : 5
            }
          />
        </div>
      </div>

      {/* Review Submission Form */}
      <form onSubmit={handleSubmit} className="rounded-lg border border-[#2A3035] bg-[#111315]/50 p-5 space-y-4">
        <h4 className="text-xs font-bold text-slate-350">撰写您的可信点评意见</h4>
        
        {successMsg && (
          <div className="flex items-center gap-2 rounded bg-emerald-950/30 border border-emerald-900/50 p-3 text-xs text-emerald-400 animate-fadeIn">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            评价发表成功！您的评论已实时追加展示。
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">昵称/称呼</label>
            <input
              type="text"
              required
              placeholder="例如：自媒体老陈"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded bg-[#1B1F22] border border-[#2A3035] px-3 py-2 text-xs text-[#F5F7FA] focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">打分评星</label>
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
          <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">评论评语</label>
          <textarea
            required
            rows={3}
            placeholder="请客观描述您使用该 AI 工具的痛点、提效数据或缺陷局限..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full rounded bg-[#1B1F22] border border-[#2A3035] px-3 py-2 text-xs text-[#F5F7FA] focus:border-slate-500 focus:outline-none"
          ></textarea>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded bg-[#00F5C8] hover:bg-[#10E6B3] px-4 py-2 text-xs font-black text-[#0B0F10] shadow-sm transition"
        >
          提交点评意见
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Review List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">暂无评论记录</div>
        ) : (
          comments.map((comment, index) => (
            <div key={index} className="flex gap-4 rounded-lg border border-[#2A3035] bg-[#1B1F22] p-4.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-[#F5F7FA] font-bold text-sm">
                {comment.avatar}
              </div>
              <div className="flex-grow space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-white text-xs md:text-sm">{comment.user}</span>
                    <div className="mt-0.5">
                      <RatingStars initialRating={comment.rating} size="sm" />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{comment.date}</span>
                </div>
                
                <p className="text-xs text-slate-350 leading-relaxed whitespace-pre-line font-medium">
                  {comment.content}
                </p>

                {comment.replies && comment.replies.map((reply, rIdx) => (
                  <div key={rIdx} className="mt-3 rounded border border-slate-800 bg-[#111315] p-3 text-[11px] border-l-2 border-l-[#00F5C8] text-slate-400">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">{reply.user} (官方回执)</span>
                      <span className="text-[9px] text-slate-500">{reply.date}</span>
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
