import { useState } from 'react';

interface CreatorAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CreatorAvatar({ name, avatarUrl, size = 'md' }: CreatorAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'C';

  const sizeClasses =
    size === 'lg'
      ? 'w-20 h-20 text-xl'
      : size === 'sm'
        ? 'w-10 h-10 text-sm'
        : 'w-12 h-12 text-base';

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={`${name} profile portrait`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClasses} rounded-full object-cover border border-[#D5E1EF] bg-[#EEF4FB] shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={`${name} avatar`}
      className={`${sizeClasses} rounded-full bg-[#E8F0FA] border border-[#D5E1EF] text-[#13294B] font-display font-semibold flex items-center justify-center shrink-0 select-none`}
    >
      {initials}
    </div>
  );
}
