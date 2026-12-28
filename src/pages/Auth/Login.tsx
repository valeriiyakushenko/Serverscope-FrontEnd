import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { setMe, useGetMeQuery, useLoginMutation, useResendMutation } from '../../services/accountApi';
import type { AppDispatch } from '../../store';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { EMAIL, PASSWORD } from './components/fields';
import { SendAgain } from './components/SendAgain';
import { ownPath } from './ownPath';
import styles from './Auth.module.scss';

export function Login() {
    const { search, state } = useLocation();
    const [params] = useSearchParams();
    const dispatch = useDispatch<AppDispatch>();
    const { data: me } = useGetMeQuery();
    const [login] = useLoginMutation();
    const [resend] = useResendMutation();
    const [unconfirmed, setUnconfirmed] = useState('');

    if (me) return <Navigate to={ownPath(params.get('next'))} replace state={state} />;

    const handleSubmit = async ({ email, password }: Record<string, string>) => {
        const { data, error } = await login({ email, password });
        setUnconfirmed(error && 'status' in error && error.status === 403 ? email : '');
        if (error) throw error;
        await dispatch(setMe(data));
    };

    return (
        <AuthCard title="Log in" footer={<>No account? <Link to={{ pathname: '/signup', search }} state={state}>Sign up</Link></>}>
            {state?.notice && <p className={styles.notice} role="status">{state.notice}</p>}
            <AccountForm
                fields={[EMAIL, PASSWORD]}
                button="Log in"
                onSubmit={handleSubmit}
                answers={{
                    401: { password: 'Wrong email or password' },
                    403: { email: 'Confirm your email first: open the link in our letter' },
                }}
            />
            {unconfirmed && <SendAgain key={unconfirmed} send={() => resend(unconfirmed).unwrap()} />}
            <p className={styles.footer}><Link to="/forgot-password">Forgot password?</Link></p>
        </AuthCard>
    );
}
