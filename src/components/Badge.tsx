import '../assets/Badge.css';

export interface BadgeProps {
  children: React.ReactNode;
  tone?: 'neutral' | 'positive' | 'warning' | 'danger';
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
