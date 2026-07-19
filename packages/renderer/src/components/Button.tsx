import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  className,
  ...props
}: ButtonProps): JSX.Element {
  const baseClasses = 'font-semibold rounded-lg transition-colors focus:outline-none';

  const variantClasses: Record<string, string> = {
    primary: 'bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white',
    secondary: 'bg-gray-700 hover:bg-gray-600 disabled:bg-gray-500 text-white',
    danger: 'bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white',
    success: 'bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white',
  };

  const sizeClasses: Record<string, string> = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-6 py-2 text-base',
    lg: 'px-8 py-3 text-lg',
  };

  const finalClassName = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className || ''}`;

  return (
    <button
      disabled={disabled || isLoading}
      className={finalClassName}
      {...props}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
}
