import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/Button/Button';
import { useConfirmMutation, useGetMeQuery, useResendMutation } from '../../services/accountApi';
import { errorText } from '../../services/errorText';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { EMAIL, LETTER_LIMIT } from './components/fields';
import { LetterSent } from './components/LetterSent';
import styles from './Auth.module.scss';

export function ConfirmEmail() {
    const code = useLocation().hash.slice(1);
    const { data: me, isLoading } = useGetMeQuery();

    if (isLoading) return <AuthCard title="Confirm email"><p className={styles.text}>Loading...</p></AuthCard>;
    return <Confirmation key={code} code={code} isWithoutEmail={me?.email === null} />;
}

// The same link confirms a new account and adds an email to an account that has none
function Confirmation({ code, isWithoutEmail }: { code: string; isWithoutEmail: boolean }) {
    const { refetch } = useGetMeQuery();
    const [isAdding] = useState(isWithoutEmail); // as it was when the link was opened
    const [done, setDone] = useState<'confirmed' | 'added'>();
    const [confirm, { error }] = useConfirmMutation();
    const [resend] = useResendMutation();
    const [sentTo, setSentTo] = useState('');

    const run = useCallback(() => confirm(code).then(async ({ error }) => {
        if (error) return;
        // still without an email: the link was for another account
        const isElsewhere = !isAdding || await refetch().then(({ data, isError }) => !isError && data?.email === null);
        setDone(isElsewhere ? 'confirmed' : 'added');
    }), [code, confirm, isAdding, refetch]);

    useEffect(() => {
        if (code) run();
    }, [code, run]);

    if (done === 'confirmed') return <Navigate to="/login" replace state={{ notice: 'Email confirmed. Now log in.' }} />;
    if (done === 'added') {
        return (
            <AuthCard title="Email added">
                <Link to="/account" className={styles.linkButton}>Go to account</Link>
            </AuthCard>
        );
    }
    if (sentTo) {
        return (
            <LetterSent send={() => resend(sentTo).unwrap()}>
                If <b>{sentTo}</b> is waiting to be confirmed, we sent it a new link. It works for 24 hours.
            </LetterSent>
        );
    }

    const isExpired = !code || (error && 'status' in error && error.status === 410);
    if (isExpired && isAdding) {
        return (
            <AuthCard title="Confirm email">
                <p className={styles.text}>This link does not work: it has expired, or the email already has an account.</p>
                <Link to="/account" className={styles.linkButton}>Go to account</Link>
            </AuthCard>
        );
    }
    if (isExpired) {
        return (
            <AuthCard
                title="This link has expired"
                footer={<>Already confirmed? <Link to="/login">Log in</Link><br />Link over 7 days old? <Link to="/signup">Sign up</Link></>}
            >
                <p className={styles.text}>A link to confirm an email works once, for 24 hours.</p>
                <AccountForm
                    fields={[EMAIL]}
                    button="Send a new one"
                    limitText={LETTER_LIMIT}
                    onSubmit={async ({ email }) => {
                        await resend(email).unwrap();
                        setSentTo(email);
                    }}
                />
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Confirm email">
            {error ? (
                <>
                    <p className={styles.error} role="alert">
                        {errorText(error, 'Could not confirm the email. Please try again later.', 'Too many attempts. Try again in a minute.')}
                    </p>
                    <Button type="button" className={styles.submit} onClick={run}>Try again</Button>
                </>
            ) : <p className={styles.text}>Loading...</p>}
        </AuthCard>
    );
}
