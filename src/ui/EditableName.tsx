/** A name you double-click to change. Enter or clicking elsewhere keeps it, Escape doesn't. */

import { useState } from 'react';

export function EditableName({ name, label, className, onRename, onClick }: { name: string; label: string; className: string; onRename: (name: string) => void; onClick?: () => void }) {
  const [text, setText] = useState<string | null>(null);
  if (text === null)
    return (
      <button className={className} title="Double-click to rename" onClick={onClick} onDoubleClick={() => setText(name)}>
        {name}
      </button>
    );
  const finish = (save: boolean) => {
    if (save && text.trim() && text.trim() !== name) onRename(text);
    setText(null);
  };
  return (
    <input
      className={`${className} name-input`}
      aria-label={label}
      autoFocus
      value={text}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
        e.stopPropagation(); // keep Space and Delete away from the global shortcuts
      }}
    />
  );
}
