import React, { ReactNode } from 'react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  children: ReactNode;
  onClose?: () => void;
}

export default function Alert({
  type,
  title,
  children,
  onClose,
}: AlertProps): JSX.Element {
  const colors: Record<string, { bg: string; border: string; text: string; icon: string }> = {
    success: {
      bg: 'bg-green-900',
      border: 'border-green-700',
      text: 'text-green-100',
      icon: '✓',
    },
    error: {
      bg: 'bg-red-900',
      border: 'border-red-700',
      text: 'text-red-100',
      icon: '✕',
    },
    warning: {
      bg: 'bg-yellow-900',
      border: 'border-yellow-700',
      text: 'text-yellow-100',
      icon: '!',
    },
    info: {
      bg: 'bg-blue-900',
      border: 'border-blue-700',
      text: 'text-blue-100',
      icon: 'ℹ',
    },
  };

  const color = colors[type];

  return (
    <div className={`${color.bg} border ${color.border} ${color.text} p-4 rounded-lg flex items-start gap-3`}>
      <span className="text-xl font-bold flex-shrink-0">{color.icon}</span>
      <div className="flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <p>{children}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-lg flex-shrink-0 hover:opacity-70"
        >
          ✕
        </button>
      )}
    </div>
  );
}
