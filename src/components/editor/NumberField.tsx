import { useEffect, useState } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}

export function NumberField({ label, value, min, max, onCommit }: NumberFieldProps) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  return <label>{label}<input type="number" value={text} min={min} max={max} step="1"
    onChange={event => setText(event.target.value)}
    onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
    onBlur={() => {
      const parsed = Number(text);
      setText(String(value));
      if (text.trim() && Number.isFinite(parsed)) onCommit(Math.min(max, Math.max(min, parsed)));
    }}
  /></label>;
}
