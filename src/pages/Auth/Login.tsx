import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { setMe, useGetMeQuery, useLoginMutation, useResendMutation } from '../../services/accountApi';
import type { AppDispatch } from '../../store';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { EMAIL, PASSWORD } from './components/fields';
import { SendAgain } from './components/SendAgain';
import { SocialLogin, type Failure } from './components/SocialLogin';
import { forgetReturn, readReturn } from './keptReturn';
import { ownPath } from './ownPath';
import styles from './Auth.module.scss';

export function Login() {
    const { state } = useLocation();
    const [params] = useSearchParams();
    const dispatch = useDispatch<AppDispatch>();
    const { data: me, isLoading } = useGetMeQuery();
    const [login] = useLoginMutation();
    const [resend] = useResendMutation();
    const [unconfirmed, setUnconfirmed] = useState('');

    const [kept] = useState(readReturn);
    useEffect(forgetReturn, []);

    const next = params.get('next');
    const favorite = state?.favorite;
    const failure: Failure | undefined = state?.failure;

    // Back from a service: the API knows only this page. The rest returns to its usual places, so it survives a reload
    const error = params.get('error');
    if (next === null && (kept || error)) {
        return (
            <Navigate
                to={`/login?next=${encodeURIComponent(kept?.next ?? '/')}`}
                replace
                state={{ ...state, favorite: kept?.favorite, failure: error ? { error, provider: params.get('provider') } : undefined }}
            />
        );
    }
    if (me) return <Navigate to={ownPath(next)} replace state={{ favorite }} />;
    // most likely logged in already: no form for a moment
    if (kept && !failure && isLoading) return <AuthCard title="Log in"><p className={styles.text}>Loading...</p></AuthCard>;

    const handleSubmit = async ({ email, password }: Record<string, string>) => {
        const { data, error } = await login({ email, password });
        setUnconfirmed(error && 'status' in error && error.status === 403 ? email : '');
        if (error) throw error;
        await dispatch(setMe(data));
    };

    return (
        <AuthCard title="Log in" footer={<>No account? <Link to={`/signup${next ? `?next=${encodeURIComponent(next)}` : ''}`} state={{ favorite }}>Sign up</Link></>}>
            {state?.notice && <p className={styles.notice} role="status">{state.notice}</p>}
            <SocialLogin failure={failure} />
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
