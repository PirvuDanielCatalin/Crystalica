// src/components/games/DifficultyPicker.tsx
export interface DifficultyOption<T extends string> {
  value: T;
  label: string;
  detail: string;
}

interface DifficultyPickerProps<T extends string> {
  options: DifficultyOption<T>[];
  value: T;
  onChange: (value: T) => void;
  legend: string;
}

export default function DifficultyPicker<T extends string>({
  options,
  value,
  onChange,
  legend,
}: DifficultyPickerProps<T>) {
  return (
    <fieldset className="difficulty-picker">
      <legend className="difficulty-legend">{legend}</legend>
      <div className="difficulty-options" role="radiogroup" aria-label={legend}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`difficulty-option${selected ? ' is-selected' : ''}`}
              data-value={option.value}
              onClick={() => onChange(option.value)}
            >
              <span className="difficulty-option-label">{option.label}</span>
              <span className="difficulty-option-detail">{option.detail}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
