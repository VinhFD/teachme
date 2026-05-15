import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className = '', showText = true, size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-24 w-24',
    md: 'h-32 w-32',
    lg: 'h-40 w-40',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <Link href="/" className={`flex items-center space-x-3 hover:opacity-80 transition-opacity cursor-pointer ${className}`}>
      <div className={`relative ${sizeClasses[size]}`}>
        <Image
          src="/logo.png"
          alt="Teach Me Skills Logo"
          fill
          className="object-contain"
          priority
        />
      </div>
      {showText && (
        <span className={`font-bold text-blue-900 ${textSizeClasses[size]}`}>
          TEACH ME SKILLS
        </span>
      )}
    </Link>
  );
}
