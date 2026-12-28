import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { setMe, useResetMutation } from '../../services/accountApi';
import type { AppDispatch } from '../../store';
import { AccountForm } from './components/AccountForm';
import { AuthCard } from './components/AuthCard';
import { NEW_PASSWORD } from './components/fields';
import styles from './Auth.module.scss';

export function ResetPassword() {
    const code = useLocation().hash.slice(1);
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const [reset] = useResetMutation();
    const [expired, setExpired] = useState(''); // equal to the code also when the address has no code

    if (code === expired) {
        return (
            <AuthCard title="This link has expired" footer={<Link to="/login">Back to log in</Link>}>
                <p className={styles.text}>A link to set a password works once, for 1 hour.</p>
                <Link to="/forgot-password" className={styles.linkButton}>Send a new one</Link>
            </AuthCard>
        );
    }

    const handleSubmit = async ({ password }: Record<string, string>) => {
        const { error } = await reset({ token: code, password });
        if (error) {
            if ('status' in error && error.status === 410) setExpired(code);
            throw error;
        }
        // it closes all sessions, this one too
        await dispatch(setMe(null));
        navigate('/login', { replace: true, state: { notice: 'Password changed. Log in with the new one.' } });
    };

    return (
        <AuthCard title="Set a new password">
            <AccountForm fields={[NEW_PASSWORD]} button="Save password" onSubmit={handleSubmit} />
        </AuthCard>
    );
}
