import type { ChangeEvent } from 'react';
import '../assets/Select.css';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps {
  label: string;
  options: SelectOption[];
  value?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
}

export function Select({ label, options, value, onChange }: SelectProps) {
  return (
    <label className="select-field">
      <span className="select-field__label">{label}</span>
      <select
        className="select-field__control"
        value={value}
        onChange={onChange}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
