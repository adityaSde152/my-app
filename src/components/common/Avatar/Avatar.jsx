export default function Avatar({ name = '?', online = false, size = 40 }) {
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <div
        className="flex h-full w-full items-center justify-center rounded-full
          bg-brand-100 font-semibold text-brand-700"
      >
        {initial}
      </div>
      {online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full
            border-2 border-white bg-brand-500 animate-pulse-live"
        />
      )}
    </div>
  );
}
