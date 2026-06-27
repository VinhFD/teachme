interface CourseCoverProps {
  title: string;
  coverImageUrl?: string | null;
  categoryIcon?: string;
  className?: string;
  variant?: 'card' | 'hero';
}

export function CourseCover({
  title,
  coverImageUrl,
  categoryIcon,
  className = '',
  variant = 'card',
}: CourseCoverProps) {
  const height = variant === 'hero' ? 'h-64' : 'h-48';
  const rounded = variant === 'card' ? 'rounded-t-lg' : 'rounded-lg';

  if (coverImageUrl) {
    return (
      <div className={`${height} bg-gray-200 overflow-hidden ${rounded} ${className}`}>
        <img src={coverImageUrl} alt={title} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`${height} bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-100 flex items-center justify-center overflow-hidden ${rounded} ${className}`}
      aria-label={title}
    >
      <span className="text-6xl select-none" role="img" aria-hidden>
        {categoryIcon || '📚'}
      </span>
    </div>
  );
}
