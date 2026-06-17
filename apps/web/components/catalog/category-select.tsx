import type { Category } from "@/lib/api";

type CategorySelectProps = {
  categories: Category[];
  value: string[];
  onChange: (value: string[]) => void;
};

export function CategorySelect({
  categories,
  value,
  onChange,
}: CategorySelectProps) {
  return (
    <div className="grid max-h-56 gap-2 overflow-auto rounded-lg border border-border bg-card p-3 sm:grid-cols-2">
      {categories.map((category) => (
        <label
          key={category.id}
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-secondary"
        >
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={value.includes(category.id)}
            onChange={(event) => {
              onChange(
                event.target.checked
                  ? [...value, category.id]
                  : value.filter((id) => id !== category.id),
              );
            }}
          />
          <span>{category.name}</span>
        </label>
      ))}
    </div>
  );
}
