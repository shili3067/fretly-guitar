import { useState, useCallback } from 'react';
import * as Select from '@radix-ui/react-select';

export function StudioSelect({ id, label, value, options, onChange, displayValue }) {
  const [dialog, setDialog] = useState(null);
  const attach = useCallback(node => { if (node) setDialog(node.closest('dialog')); }, []);
  return <Select.Root value={String(value)} onValueChange={onChange}>
    <Select.Trigger id={id} aria-label={label} className="studio-select" ref={attach}>
      <Select.Value>{displayValue}</Select.Value>
      <Select.Icon asChild><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg></Select.Icon>
    </Select.Trigger>
    <Select.Portal container={dialog}>
      <Select.Content className="studio-options" position="popper" sideOffset={5} collisionPadding={12} align="start">
        <Select.ScrollUpButton className="studio-scroll">⌃</Select.ScrollUpButton>
        <Select.Viewport>
          {options.map(([key, text, disabled]) => <Select.Item key={key} value={String(key)} disabled={disabled} className="studio-option">
            <Select.ItemText>{text}</Select.ItemText>
            <Select.ItemIndicator>✓</Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="studio-scroll">⌄</Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>;
}
