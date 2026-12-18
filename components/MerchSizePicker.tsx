import { MERCH_SIZES, type MerchSize } from "@/lib/merch"
import { useDictionary } from "@/lib/i18n"

export function MerchSizePicker({
  size,
  onChange,
}: {
  size: MerchSize
  onChange: (size: MerchSize) => void
}) {
  const copy = useDictionary().merch

  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground">{copy.size}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {MERCH_SIZES.map((option) => {
          const selected = option === size
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option)}
              className={`min-w-10 rounded-md border px-2.5 py-1.5 text-sm transition ${
                selected
                  ? "border-brand bg-brand-muted font-medium text-brand"
                  : "border-border text-ink-muted hover:border-brand/40 hover:text-brand"
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
