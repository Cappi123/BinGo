export function LoadingSpinner({ size = 32, color = '#ddd', className = '' }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      style={{ width: size, height: size }}
      viewBox="0 0 50 50"
    >
      <path
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        d="M15 25a10 10 0 1 1 20 0"
      />
    </svg>
  );
}