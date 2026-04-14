interface UserAvatarProps {
  name?: string;
  initials?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  imageUrl?: string;
}

export default function UserAvatar({ name, initials, size = 'md', color = 'rose', imageUrl }: UserAvatarProps) {
  const displayInitials = initials || (name ? name.charAt(0).toUpperCase() : '?');

  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-24 h-24 text-2xl',
  };

  const colorMap = {
    rose: 'bg-gradient-to-br from-rose-400 to-rose-600',
    blue: 'bg-gradient-to-br from-blue-400 to-blue-600',
    amber: 'bg-gradient-to-br from-amber-400 to-amber-600',
    green: 'bg-gradient-to-br from-green-400 to-green-600',
    purple: 'bg-gradient-to-br from-purple-400 to-purple-600',
    pink: 'bg-gradient-to-br from-pink-400 to-pink-600',
  };

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name || 'User'}
        className={`${sizeMap[size]} rounded-full object-cover border-2 border-pink-200`}
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size]} ${colorMap[color as keyof typeof colorMap] || colorMap.rose} rounded-full flex items-center justify-center text-white font-bold`}
    >
      {displayInitials}
    </div>
  );
}
