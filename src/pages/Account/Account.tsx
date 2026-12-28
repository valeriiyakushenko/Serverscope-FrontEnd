import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { setMe, useChangePasswordMutation, useDeleteAccountMutation, useGetMeQuery } from '../../services/accountApi';
import { errorText } from '../../services/errorText';
import type { AppDispatch } from '../../store';
import { AccountForm } from '../Auth/components/AccountForm';
import { AuthCard } from '../Auth/components/AuthCard';
import { NEW_PASSWORD, PASSWORD, type FormField } from '../Auth/components/fields';
import styles from '../Auth/Auth.module.scss';
import own from './Account.module.scss';

const CURRENT_PASSWORD: FormField = { ...PASSWORD, name: 'currentPassword', label: 'Current password' };

export function Account() {
    const dispatch = useDispatch<AppDispatch>();
    const { data: me, error } = useGetMeQuery();
    const [changePassword] = useChangePasswordMutation();
    const [deleteAccount] = useDeleteAccountMutation();
    const [isChanged, setChanged] = useState(false);
    const [isDeleted, setDeleted] = useState(false);

    if (isDeleted) {
        return (
            <AuthCard title="Account deleted">
                <p className={styles.text}>Your account and its data are gone.</p>
                <Link to="/" className={styles.linkButton}>Back to home</Link>
            </AuthCard>
        );
    }
    if (me === null) return <Navigate to="/login?next=/account" replace />;
    if (!me) {
        return (
            <AuthCard title="Account">
                {error
                    ? <p className={styles.error} role="alert">{errorText(error, 'Could not load your account. Please try again later.')}</p>
                    : <p className={styles.text}>Loading...</p>}
            </AuthCard>
        );
    }

    // 401: the session has ended meanwhile, so the page asks to log in
    const orLogOut = async <T extends { error?: unknown }>(answer: Promise<T>) => {
        const { error } = await answer;
        if ((error as { status?: unknown } | undefined)?.status === 401) await dispatch(setMe(null));
        if (error) throw error;
    };

    return (
        <AuthCard title="Account">
            <p className={own.email}>{me.email}</p>

            <section className={own.section}>
                <h2>Change password</h2>
                <AccountForm
                    fields={[CURRENT_PASSWORD, NEW_PASSWORD]}
                    button="Save password"
                    answers={{ 403: { currentPassword: 'Wrong password' } }}
                    onSubmit={async ({ currentPassword, password }) => {
                        setChanged(false);
                        await orLogOut(changePassword({ currentPassword, password }));
                        setChanged(true);
                    }}
                />
                <p className={own.done} role="status">{isChanged && 'Password changed. Other devices are logged out.'}</p>
            </section>

            <section className={own.section}>
                <h2>Delete account</h2>
                <p className={styles.text}>Deletes your account and its data at once. This cannot be undone.</p>
                <AccountForm
                    fields={[PASSWORD]}
                    button="Delete account"
                    variant="secondary"
                    answers={{ 403: { password: 'Wrong password' } }}
                    onSubmit={async ({ password }) => {
                        await orLogOut(deleteAccount(password));
                        setDeleted(true);
                        await dispatch(setMe(null));
                    }}
                />
            </section>
        </AuthCard>
    );
}
