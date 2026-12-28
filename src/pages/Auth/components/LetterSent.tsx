import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard } from './AuthCard';
import { SendAgain } from './SendAgain';
import styles from '../Auth.module.scss';

export function LetterSent({ children, send }: { children: ReactNode; send: () => Promise<unknown> }) {
    return (
        <AuthCard title="Check your email" footer={<Link to="/login">Back to log in</Link>}>
            <p className={styles.text}>{children}</p>
            <SendAgain send={send} />
        </AuthCard>
    );
}
