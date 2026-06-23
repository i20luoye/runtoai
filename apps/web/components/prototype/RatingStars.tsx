"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  initialRating?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
}

export function RatingStars({
  initialRating = 4.5,
  interactive = false,
  onChange,
  size = "md",
}: RatingStarsProps) {
  const [rating, setRating] = useState(initialRating);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSize = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }[size];

  const handleRatingClick = (val: number) => {
    if (!interactive) return;
    setRating(val);
    if (onChange) onChange(val);
  };

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((index) => {
          const isFilled = hoverRating !== null ? index <= hoverRating : index <= Math.floor(rating);
          const isHalf = hoverRating === null && !isFilled && index - 0.5 <= rating;

          return (
            <button
              key={index}
              type="button"
              disabled={!interactive}
              onClick={() => handleRatingClick(index)}
              onMouseEnter={() => interactive && setHoverRating(index)}
              onMouseLeave={() => interactive && setHoverRating(null)}
              className={cn(
                "p-0.5 transition-transform",
                interactive ? "cursor-pointer hover:scale-110" : "cursor-default"
              )}
            >
              <Star
                className={cn(
                  starSize,
                  isFilled
                    ? "fill-amber-400 text-amber-400"
                    : isHalf
                    ? "fill-amber-400 text-amber-400 [clip-path:polygon(0_0,_50%_0,_50%_100%,_0%_100%)] absolute"
                    : "text-slate-200"
                )}
              />
              {isHalf && (
                <Star className={cn(starSize, "text-slate-200")} />
              )}
            </button>
          );
        })}
      </div>
      <span className={cn("text-xs font-semibold text-slate-600", size === "lg" && "text-sm")}>
        {rating.toFixed(1)} 分
      </span>
    </div>
  );
}
