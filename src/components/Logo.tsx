export default function Logo({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M8 56C8 28 24 10 56 8c-2 32-18 48-44 48z" fill="#087A3E" />
      <path d="M8 56C14 36 28 20 56 8c-8 22-22 34-48 48z" fill="#65C91A" opacity=".55" />
      <path d="M20 40l9 9 16-20" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
