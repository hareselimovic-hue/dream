/** Marks anything that stands in for AI output. Remove per item as it goes live. */
export function SampleTag({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span
      data-sample
      className={`inline-block rounded-screen border border-screen/30 bg-night/75 px-2.5 py-1 text-[0.8125rem] leading-snug text-screen ${className}`}
    >
      {children}
    </span>
  );
}
