import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForgotMutation } from '../../services/accountApi';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { EMAIL, LETTER_LIMIT } from './components/fields';
import { LetterSent } from './components/LetterSent';
import styles from './Auth.module.scss';

export function ForgotPassword() {
    const [forgot] = useForgotMutation();
    const [sentTo, setSentTo] = useState('');

    if (sentTo) {
        return (
            <LetterSent send={() => forgot(sentTo).unwrap()}>
                If there is an account with <b>{sentTo}</b>, we sent it a letter. The link in it works for 1 hour.
            </LetterSent>
        );
    }

    return (
        <AuthCard title="Forgot password" footer={<Link to="/login">Back to log in</Link>}>
            <p className={styles.text}>We will send you a link to set a new one.</p>
            <AccountForm
                fields={[EMAIL]}
                button="Send the link"
                limitText={LETTER_LIMIT}
                onSubmit={async ({ email }) => {
                    await forgot(email).unwrap();
                    setSentTo(email);
                }}
            />
        </AuthCard>
    );
}
