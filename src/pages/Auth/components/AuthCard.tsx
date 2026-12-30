import type { ReactNode } from 'react';
import { usePageMeta } from '../../../hooks/usePageMeta';
import styles from '../Auth.module.scss';

interface Props {
    title: string;
    children: ReactNode;
    footer?: ReactNode;
}

// Every page of login and account is one of these cards, and none of them belongs in search
export function AuthCard({ title, children, footer }: Props) {
    usePageMeta({ title, noindex: true });

    return (
        <main className={styles.card}>
            <h1>{title}</h1>
            {children}
            {footer && <p className={styles.footer}>{footer}</p>}
        </main>
    );
}
