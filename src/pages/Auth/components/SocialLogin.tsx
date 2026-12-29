import { useState } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { useStartLogin } from '../../../hooks/useStartLogin';
import type { Provider } from '../../../services/accountApi';
import { errorText } from '../../../services/errorText';
import { nameOf, PROVIDERS } from '../../../services/providers';
import { keepReturn } from '../keptReturn';
import { TRY_LIMIT } from './fields';
import styles from '../Auth.module.scss';

// How the visit to the service has ended, from the address the API returns to
export interface Failure {
    error: string;
    provider: string | null;
}

const failed = (provider: string | null) =>
    `Could not log in${nameOf(provider) ? ` with ${nameOf(provider)}` : ''}. Try again or use another way.`;

// The buttons above the form. failure is shown until the next try
export function SocialLogin({ failure }: { failure?: Failure }) {
    const [params] = useSearchParams();
    const { state } = useLocation();
    const { opening, open } = useStartLogin();
    const [isTried, setTried] = useState(false);
    const [error, setError] = useState('');

    const handleClick = async (provider: Provider) => {
        setTried(true);
        setError('');
        keepReturn(params.get('next'), state?.favorite);
        const error = await open(provider);
        if (error) setError(errorText(error, failed(provider), TRY_LIMIT));
    };

    const returned = isTried ? undefined : failure;
    const isCancelled = returned?.error === 'cancelled';
    const errorNote = error || (returned && !isCancelled && failed(returned.provider));

    return (
        <>
            <div className={styles.social}>
                {PROVIDERS.map(({ id, name, icon }) => (
                    <button
                        key={id}
                        type="button"
                        className={opening === id ? styles.opening : undefined}
                        disabled={opening !== null}
                        onClick={() => handleClick(id)}
                    >
                        <img src={icon} alt="" />
                        {opening === id ? `Opening ${name}...` : `Continue with ${name}`}
                    </button>
                ))}
                {errorNote && <p className={styles.error} role="alert">{errorNote}</p>}
                {isCancelled && <p className={styles.text} role="status">Login with {nameOf(returned?.provider) ?? 'this service'} was cancelled.</p>}
            </div>
            <p className={styles.or}>or</p>
        </>
    );
}
