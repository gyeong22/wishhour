import type { CSSProperties, ReactNode } from 'react';
import styles from './FormCard.module.css';

type FormCardProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export default function FormCard({ children, className = '', style }: FormCardProps) {
  return <div className={`${styles.card} ${className}`} style={style}>{children}</div>;
}