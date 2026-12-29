import { ElementType, FocusEvent, KeyboardEvent } from 'react';

interface EditableTextProps {
  as?: ElementType;
  value: string;
  onChange: (nextValue: string) => void;
  editing: boolean;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  ariaLabel?: string;
}

export function EditableText({
  as: Tag = 'span',
  value,
  onChange,
  editing,
  className = '',
  multiline = false,
  placeholder = 'Click to edit text...',
  ariaLabel,
}: EditableTextProps) {
  const multilineClass = multiline ? 'whitespace-pre-line' : '';

  if (!editing) {
    return <Tag className={`${className} ${multilineClass}`}>{value}</Tag>;
  }

  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    const raw = (e.currentTarget.innerText ?? '').replace(/\u00a0/g, ' ');
    const cleaned = multiline ? raw.replace(/\r\n/g, '\n').trim() : raw.replace(/\s+/g, ' ').trim();
    if (cleaned !== value) {
      onChange(cleaned || value);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
    if (e.key === 'Escape') {
      e.currentTarget.innerText = value;
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={ariaLabel || placeholder}
      aria-multiline={multiline || undefined}
      data-placeholder={placeholder}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`${className} ${multilineClass} outline-dashed outline-1 outline-[#1D4ED8]/70 hover:outline-[#1D4ED8] focus:outline-solid focus:outline-2 focus:outline-[#1D4ED8] rounded-sm px-1 -mx-1 cursor-text transition-colors`}
    >
      {value}
    </Tag>
  );
}
