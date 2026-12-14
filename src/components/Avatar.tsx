import '../assets/Avatar.css';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: 'small' | 'medium' | 'large';
  status?: 'online' | 'offline';
}

export function Avatar({
  name,
  src,
  size = 'medium',
  status,
}: AvatarProps) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      className={`avatar avatar--${size}`}
      aria-label={status ? `${name}, ${status}` : name}
    >
      {src ? (
        <img className="avatar__image" src={src} alt={name} />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
      {status && (
        <span className={`avatar__status avatar__status--${status}`} />
      )}
    </span>
  );
}
