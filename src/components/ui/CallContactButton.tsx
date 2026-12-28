import { Check, Copy, Phone } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export type CallRoleLabel = 'Call Owner' | 'Call Tenant' | 'Call Visitor';

export interface CallContactButtonProps {
  phone?: string | null;
  roleLabel: CallRoleLabel;
  lockedMessage?: string;
  compact?: boolean;
  className?: string;
}

export function CallContactButton({
  phone,
  roleLabel,
  lockedMessage = 'Phone number unlocks once your visit booking is confirmed.',
  compact = false,
  className = '',
}: CallContactButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  if (!phone) {
    if (!lockedMessage) return null;
    return <p className={`text-[12.5px] text-[#606866] ${className}`.trim()}>{lockedMessage}</p>;
  }

  const sanitized = phone.replace(/[^\d+]/g, '');
  if (!sanitized) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sanitized);
      setCopied(true);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS dev origins
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`.trim()}>
      <a
        href={`tel:${sanitized}`}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand text-white font-semibold hover:bg-brand-hover transition-colors ${
          compact ? 'h-8 px-3 text-[12px]' : 'h-9 px-3.5 text-[13px]'
        }`}
      >
        <Phone size={compact ? 13 : 14} aria-hidden="true" />
        <span>{roleLabel}</span>
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#c6cfcb] text-[#1c2423] font-medium hover:border-brand transition-colors ${
          compact ? 'h-8 px-2.5 text-[12px]' : 'h-9 px-3 text-[12.5px]'
        }`}
      >
        {copied ? (
          <>
            <Check size={13} className="text-brand" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy size={13} className="text-[#606866]" aria-hidden="true" />
            <span>{phone}</span>
          </>
        )}
      </button>
    </div>
  );
}
