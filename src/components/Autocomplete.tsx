import { useId, useMemo, useState } from 'react';
import '../assets/Autocomplete.css';

export interface AutocompleteProps {
  label: string;
  options: string[];
  placeholder?: string;
  onChange?: (value: string) => void;
}

export function Autocomplete({
  label,
  options,
  placeholder,
  onChange,
}: AutocompleteProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listboxId = useId();

  const matches = useMemo(
    () =>
      options.filter((option) =>
        option.toLowerCase().includes(query.toLowerCase()),
      ),
    [options, query],
  );

  const selectOption = (option: string) => {
    setQuery(option);
    setIsOpen(false);
    setActiveIndex(-1);
    onChange?.(option);
  };

  return (
    <div className="autocomplete">
      <label className="autocomplete__label" htmlFor={listboxId}>
        {label}
      </label>
      <input
        id={listboxId}
        className="autocomplete__input"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={`${listboxId}-listbox`}
        aria-expanded={isOpen}
        aria-activedescendant={
          activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        placeholder={placeholder}
        value={query}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
          setIsOpen(true);
          setActiveIndex(-1);
          onChange?.(event.currentTarget.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setIsOpen(true);
            setActiveIndex((index) =>
              Math.min(index + 1, matches.length - 1),
            );
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((index) => Math.max(index - 1, 0));
          } else if (event.key === 'Enter' && activeIndex >= 0) {
            event.preventDefault();
            selectOption(matches[activeIndex]);
          } else if (event.key === 'Escape') {
            setIsOpen(false);
            setActiveIndex(-1);
          }
        }}
      />
      {isOpen && matches.length > 0 && (
        <ul
          id={`${listboxId}-listbox`}
          className="autocomplete__list"
          role="listbox"
        >
          {matches.map((option, index) => (
            <li
              id={`${listboxId}-option-${index}`}
              key={option}
              role="option"
              aria-selected={activeIndex === index}
              className={
                activeIndex === index
                  ? 'autocomplete__option autocomplete__option--active'
                  : 'autocomplete__option'
              }
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectOption(option)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
