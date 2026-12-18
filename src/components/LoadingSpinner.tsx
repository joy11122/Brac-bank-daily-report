type LoadingSpinnerProps = { label?: string; className?: string };

export default function LoadingSpinner({ label = "Loading", className = "" }: LoadingSpinnerProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="status" aria-live="polite">
      <span aria-hidden="true" className="loading-spinner" />
      <span>{label}</span>
    </span>
  );
}
