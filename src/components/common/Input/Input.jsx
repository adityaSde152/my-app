export default function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-gray-500">{label}</span>}
      <input
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900
          placeholder:text-gray-400 transition-colors
          ${error ? 'border-brand-600' : 'border-gray-200 focus:border-brand-400'}
          focus:outline-none focus:ring-2 focus:ring-brand-100 ${className}`}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-brand-700">{error}</span>}
    </label>
  );
}
