import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
  border?: boolean;
}

export default function Card({
  children,
  title,
  subtitle,
  className = '',
  border = true,
}: CardProps): JSX.Element {
  return (
    <div
      className={`bg-gray-800 rounded-lg p-6 ${border ? 'border border-gray-700' : ''} ${className}`}
    >
      {title && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}
