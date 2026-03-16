import type { ReactNode } from 'react';
import styles from './FormCard.module.css';

type FormCardProps = {
  children: ReactNode;
  className?: string;
};

export default function FormCard({ children, className = '' }: FormCardProps) {
  return <div className={`${styles.card} ${className}`}>{children}</div>;
}