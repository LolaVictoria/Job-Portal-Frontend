
import { useMemo, useState, type KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'

type TagInputProps = {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  maxItems: number
  placeholder: string
  hint?: string
  suggestions?: string[]
}

export default function TagInput({
  label,
  value,
  onChange,
  maxItems,
  placeholder,
  hint,
  suggestions = [],
}: TagInputProps) {
  const [input, setInput] = useState('')
  const [focused, setFocused] = useState(false)

  const filteredSuggestions = useMemo(() => {
    const search = input.trim().toLowerCase()

    if (!search) return []

    return suggestions
      .filter(
        item =>
          item.toLowerCase().includes(search) &&
          !value.some(tag => tag.toLowerCase() === item.toLowerCase()),
      )
      .slice(0, 6)
  }, [input, suggestions, value])

  function addTag(rawValue: string) {
    const tag = rawValue.trim().replace(/,$/, '').trim()

    if (!tag) return

    if (value.some(item => item.toLowerCase() === tag.toLowerCase())) {
      setInput('')
      return
    }

    if (value.length >= maxItems) return

    onChange([...value, tag])
    setInput('')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTag(input)
    }

    if (event.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  const atLimit = value.length >= maxItems

  return (
    <div className="min-w-0 space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-medium text-[#52635b]">
          {label}
        </label>

        <span className="text-xs text-[#87938d]">
          {value.length}/{maxItems}
        </span>
      </div>

      <div
        className={[
          'relative min-h-[46px] rounded-xl border bg-white px-3.5 py-2.5 transition',
          focused
            ? 'border-[#8bbca8] ring-[3px] ring-[#edf6f0]'
            : 'border-gray-200',
        ].join(' ')}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false)
          }
        }}
      >
        <div className="flex min-h-[22px] flex-wrap items-center gap-2">
          {value.map(tag => (
            <span
              key={tag}
              className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-[#edf5f0] px-2.5 py-1.5 text-xs font-medium text-[#377e68]"
            >
              <span className="break-all">{tag}</span>

              <button
                type="button"
                onClick={() => onChange(value.filter(item => item !== tag))}
                aria-label={`Remove ${tag}`}
                className="shrink-0 text-[#6d9182] transition hover:text-red-600"
              >
                <X size={14} />
              </button>
            </span>
          ))}

          <input
            value={input}
            onChange={event => setInput(event.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={handleKeyDown}
            disabled={atLimit}
            placeholder={atLimit ? 'Selection limit reached' : placeholder}
            className="min-w-[130px] flex-1 bg-transparent py-1 text-sm text-[#34443e] outline-none placeholder:text-[#aab4ae] disabled:cursor-not-allowed"
          />

          {input.trim() && !atLimit && (
            <button
              type="button"
              onClick={() => addTag(input)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#167a67] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#105f51]"
            >
              <Plus size={13} />
              Add
            </button>
          )}
        </div>

        {focused && filteredSuggestions.length > 0 && !atLimit && (
          <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-lg border border-[#e2e8e3] bg-white p-1.5 shadow-lg">
            {filteredSuggestions.map(option => (
              <button
                key={option}
                type="button"
                onMouseDown={event => event.preventDefault()}
                onClick={() => addTag(option)}
                className="block w-full rounded-md px-3 py-2.5 text-left text-sm text-[#52635b] transition hover:bg-[#edf5f0] hover:text-[#167a67]"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs leading-relaxed text-[#87938d]">
        {hint || `Add up to ${maxItems} entries. Press Enter to add a tag.`}
      </p>
    </div>
  )
}
