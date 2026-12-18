import React from 'react';

interface BrandIconProps {
  className?: string;
}

export const BrandIcon: React.FC<BrandIconProps> = ({ className = 'w-7 h-7' }) => {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="512" height="512" rx="112" fill="#141413" />
      <path
        d="M128 136L208 196L256 172L304 196L384 136L364 314L256 396L148 314L128 136Z"
        fill="#E04F26"
      />
      <path
        d="M256 172L304 196L348 292L256 362L164 292L208 196L256 172Z"
        fill="#F7F7F5"
      />
      <path d="M256 218L298 286H214L256 218Z" fill="#141413" />
      <circle cx="256" cy="272" r="10" fill="#E04F26" />
    </svg>
  );
};
