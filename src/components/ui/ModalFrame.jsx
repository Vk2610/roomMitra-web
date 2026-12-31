import React, { useLayoutEffect, useRef } from 'react';

export function ModalFrame({ label, className, onClick, children }) {
  const frame = useRef(null);
  useLayoutEffect(() => {
    const previous = document.activeElement;
    frame.current.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  function handleKeys(event) {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      frame.current.click();
    }
    if (event.key !== 'Tab') return;
    const controls = Array.from(
      frame.current.querySelectorAll(
        'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]',
      ),
    ).filter((el) => !el.disabled && el.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (
      !first ||
      event.target === frame.current ||
      event.target === (event.shiftKey ? first : last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      ref={frame}
      tabIndex={-1}
      onKeyDown={handleKeys}
      onClick={onClick}
      className={`dialog-layer ${className}`}
    >
      {children}
    </div>
  );
}
