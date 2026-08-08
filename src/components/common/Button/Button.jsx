const VARIANTS = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 shadow-soft',
  ghost: 'bg-white border border-gray-200 text-gray-700 hover:border-brand-400 hover:text-brand-600',
  danger: 'bg-brand-800 text-white hover:bg-brand-900',
};

export default function Button({
  children,
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5
        text-sm font-medium transition-all duration-150
        disabled:opacity-40 disabled:cursor-not-allowed
        ${VARIANTS[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
