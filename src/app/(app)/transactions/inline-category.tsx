"use client";

import { useState, useTransition } from "react";
import { CategoryDialog } from "@/app/(app)/categories/category-dialog";
import { updateTransactionCategory } from "@/lib/actions/transactions";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { CATEGORY_KINDS } from "@/lib/validation";
import type { Category } from "@/lib/data";

const TRANSFER = "transfer";
const NEW = "__new";

type InlineCategoryProps = {
  id: string;
  categoryId: string | null;
  isTransfer: boolean;
  categories: Category[];
  /** Kind preselected when a new category is created from this row. */
  newKind: Category["kind"];
};

/** Compact category picker inside a list row; saves on change (optimistic). */
export function InlineCategory({
  id,
  categoryId,
  isTransfer,
  categories,
  newKind,
}: InlineCategoryProps) {
  const { t } = useI18n();
  const saved = isTransfer ? TRANSFER : (categoryId ?? "");
  const [value, setValue] = useState(saved);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);

  // Follow server updates (e.g. after editing the transaction elsewhere).
  const [lastSaved, setLastSaved] = useState(saved);
  if (saved !== lastSaved) {
    setLastSaved(saved);
    setValue(saved);
  }

  function save(next: string) {
    setValue(next);
    setFailed(false);
    startTransition(async () => {
      const result = await updateTransactionCategory(id, next);
      if (result.error) {
        setValue(saved);
        setFailed(true);
      }
    });
  }

  return (
    <>
      <select
        aria-label={t.transactions.category}
        value={value}
        disabled={pending}
        onChange={(e) => {
          // "+ New category" opens the dialog; the select keeps its value.
          if (e.target.value === NEW) setCreating(true);
          else save(e.target.value);
        }}
        className={cn(
          "max-w-40 cursor-pointer truncate rounded-md bg-transparent py-0.5 pr-1 text-sm text-muted-foreground outline-none",
          "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
          failed && "text-destructive",
        )}
      >
        <option value="" className="bg-[Canvas] text-[CanvasText]">
          {t.transactions.noCategory}
        </option>
        {CATEGORY_KINDS.map((kind) => (
          <optgroup
            key={kind}
            label={t.categories.kinds[kind]}
            className="bg-[Canvas] text-[CanvasText]"
          >
            {categories
              .filter((c) => c.kind === kind)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </optgroup>
        ))}
        <option value={TRANSFER} className="bg-[Canvas] text-[CanvasText]">
          {t.txTypes.transfer}
        </option>
        <option value={NEW} className="bg-[Canvas] text-[CanvasText]">
          + {t.categories.add}
        </option>
      </select>
      {creating && (
        <CategoryDialog
          open
          onOpenChange={setCreating}
          defaultKind={newKind}
          onCreated={save}
        />
      )}
    </>
  );
}
