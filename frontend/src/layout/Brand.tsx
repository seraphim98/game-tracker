import classes from './Brand.module.css';

export function Brand() {
  return (
    <div className={`wide ${classes.brand}`}>
      <svg
        aria-hidden
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="6" width="20" height="12" rx="6" />
        <path d="M8 10v4M6 12h4M15 13h.01M18 11h.01" />
      </svg>
      Game Tracker
    </div>
  );
}
