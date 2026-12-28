import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/Button/Button';
import { useConfirmMutation, useResendMutation } from '../../services/accountApi';
import { errorText } from '../../services/errorText';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { EMAIL, LETTER_LIMIT } from './components/fields';
import { LetterSent } from './components/LetterSent';
import styles from './Auth.module.scss';

export function ConfirmEmail() {
    const code = useLocation().hash.slice(1);
    const [confirm, { error, isSuccess }] = useConfirmMutation();
    const [resend] = useResendMutation();
    const [sentTo, setSentTo] = useState('');

    useEffect(() => {
        if (code) confirm(code);
    }, [code, confirm]);

    if (isSuccess) return <Navigate to="/login" replace state={{ notice: 'Email confirmed. Now log in.' }} />;
    if (sentTo) {
        return (
            <LetterSent send={() => resend(sentTo).unwrap()}>
                If <b>{sentTo}</b> is waiting to be confirmed, we sent it a new link. It works for 24 hours.
            </LetterSent>
        );
    }

    if (!code || (error && 'status' in error && error.status === 410)) {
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
                    <Button type="button" className={styles.submit} onClick={() => confirm(code)}>Try again</Button>
                </>
            ) : <p className={styles.text}>Loading...</p>}
        </AuthCard>
    );
}
