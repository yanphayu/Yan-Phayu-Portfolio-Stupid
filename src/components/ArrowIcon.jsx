export default function ArrowIcon({ dir = 'upRight', size = 12 }) {
  return (
    <svg
      className="ui-arrow"
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      {dir === 'upRight' && (
        <path
          d="M4 10L10 4M5.5 4H10V8.5"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {dir === 'left' && (
        <path
          d="M11 7H3M6.5 3.5L3 7L6.5 10.5"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {dir === 'right' && (
        <path
          d="M3 7H11M7.5 3.5L11 7L7.5 10.5"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
