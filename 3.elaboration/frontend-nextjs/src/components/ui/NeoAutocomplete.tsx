"use client";

interface NeoAutocompleteProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
}

export const NeoAutocomplete = ({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
}: NeoAutocompleteProps) => {
  const normalizedOptions = Array.from(new Set(options)).filter(Boolean);

  return (
    <div className="w-full max-w-full space-y-1">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </label>
      <input
        id={id}
        list={`${id}-list`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="neo-inset block min-h-11 w-full max-w-full rounded-2xl border-0 px-4 py-3 text-sm text-slate-900 outline-none"
        placeholder={placeholder}
      />
      <datalist id={`${id}-list`}>
        {normalizedOptions.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </div>
  );
};
