import type { ReactNode } from 'react';
import styles from '../Auth.module.scss';

interface Props {
    title: string;
    children: ReactNode;
    footer?: ReactNode;
}

export function AuthCard({ title, children, footer }: Props) {
    return (
        <main className={styles.card}>
            <h1>{title}</h1>
            {children}
            {footer && <p className={styles.footer}>{footer}</p>}
        </main>
    );
}
