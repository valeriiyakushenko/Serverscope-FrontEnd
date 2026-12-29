import { useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useGetMeQuery, useRegisterMutation, useResendMutation } from '../../services/accountApi';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { EMAIL, LETTER_LIMIT, NEW_PASSWORD } from './components/fields';
import { LetterSent } from './components/LetterSent';
import { SocialLogin } from './components/SocialLogin';
import { ownPath } from './ownPath';
import styles from './Auth.module.scss';

const FIELDS = [EMAIL, { ...NEW_PASSWORD, label: 'Password' }];

export function Signup() {
    const { search, state } = useLocation();
    const [params] = useSearchParams();
    const { data: me } = useGetMeQuery();
    const [register] = useRegisterMutation();
    const [resend] = useResendMutation();
    const [sentTo, setSentTo] = useState('');

    if (me) return <Navigate to={ownPath(params.get('next'))} replace state={state} />;
    if (sentTo) {
        return (
            <LetterSent send={() => resend(sentTo).unwrap()}>
                We sent a letter to <b>{sentTo}</b>. Open the link in it to finish.
            </LetterSent>
        );
    }

    return (
        <AuthCard title="Sign up" footer={<>Have an account? <Link to={{ pathname: '/login', search }} state={state}>Log in</Link></>}>
            <SocialLogin />
            <AccountForm
                fields={FIELDS}
                button="Sign up"
                limitText={LETTER_LIMIT}
                onSubmit={async ({ email, password }) => {
                    await register({ email, password }).unwrap();
                    setSentTo(email);
                }}
            />
            <p className={styles.text}>What we store and how to delete it: <Link to="/privacy">Privacy</Link></p>
        </AuthCard>
    );
}
