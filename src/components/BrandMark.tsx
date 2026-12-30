export function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="26"
          height="26"
          rx="6"
          fill={inverse ? '#c79bd4' : '#a860b9'}
        />
        <rect x="5.5" y="5.5" width="6.5" height="6.5" rx="1.2" fill={inverse ? '#0a0d12' : '#ffffff'} />
        <rect
          x="14"
          y="5.5"
          width="6.5"
          height="6.5"
          rx="1.2"
          fill={inverse ? '#0a0d12' : '#ffffff'}
          fillOpacity="0.65"
        />
        <rect
          x="5.5"
          y="14"
          width="6.5"
          height="6.5"
          rx="1.2"
          fill={inverse ? '#0a0d12' : '#ffffff'}
          fillOpacity="0.65"
        />
        <rect x="14" y="14" width="6.5" height="6.5" rx="1.2" fill={inverse ? '#0a0d12' : '#ffffff'} />
      </svg>
      <span className="inline-flex items-baseline gap-2">
        <span
          className={`text-[15px] font-bold tracking-[0.06em] uppercase ${
            inverse ? 'text-[#e9d5f0]' : 'text-[#a860b9]'
          }`}
        >
          FileSure
        </span>
        <span
          className={`hidden text-xs font-medium sm:inline ${
            inverse ? 'text-[#9aa7b6]' : 'text-[#5c616c]'
          }`}
        >
          CIN &amp; LLPIN Utility
        </span>
      </span>
    </span>
  );
}
