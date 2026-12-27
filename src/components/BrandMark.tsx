interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const dim = size === 'sm' ? 'w-7 h-5' : size === 'lg' ? 'w-12 h-8' : 'w-9 h-6';
  return (
    <svg
      viewBox="0 0 44 28"
      fill="none"
      aria-hidden="true"
      className={`${dim} shrink-0`}
    >
      <circle cx="15" cy="14" r="11" fill="#006A4E" />
      <circle
        cx="29"
        cy="14"
        r="11"
        fill="#D93848"
        fillOpacity="0.92"
      />
      <path
        d="M22 5.45C24.42 7.47 26 10.55 26 14C26 17.45 24.42 20.53 22 22.55C19.58 20.53 18 17.45 18 14C18 10.55 19.58 7.47 22 5.45Z"
        fill="#004D39"
        fillOpacity="0.35"
      />
    </svg>
  );
}
