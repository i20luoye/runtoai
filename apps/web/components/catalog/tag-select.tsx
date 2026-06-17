import type { Tag } from "@/lib/api";

type TagSelectProps = {
  tags: Tag[];
  value: string[];
  onChange: (value: string[]) => void;
};

export function TagSelect({ tags, value, onChange }: TagSelectProps) {
  return (
    <div className="grid max-h-56 gap-2 overflow-auto rounded-lg border border-border bg-card p-3 sm:grid-cols-2">
      {tags.map((tag) => (
        <label
          key={tag.id}
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-secondary"
        >
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={value.includes(tag.id)}
            onChange={(event) => {
              onChange(
                event.target.checked
                  ? [...value, tag.id]
                  : value.filter((id) => id !== tag.id),
              );
            }}
          />
          <span>{tag.name}</span>
        </label>
      ))}
    </div>
  );
}
