import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import {
    setMe,
    useAddEmailMutation,
    useChangePasswordMutation,
    useDeleteAccountMutation,
    useForgotMutation,
    useGetMeQuery,
} from '../../services/accountApi';
import { errorText } from '../../services/errorText';
import { namesOf } from '../../services/providers';
import type { AppDispatch } from '../../store';
import { AccountForm } from '../Auth/components/AccountForm';
import { AuthCard } from '../Auth/components/AuthCard';
import { CONFIRM_DELETE, EMAIL, LETTER_LIMIT, NEW_PASSWORD, PASSWORD, type FormField } from '../Auth/components/fields';
import { SendAgain } from '../Auth/components/SendAgain';
import styles from '../Auth/Auth.module.scss';
import { LoginMethods } from './LoginMethods';
import own from './Account.module.scss';

const CURRENT_PASSWORD: FormField = { ...PASSWORD, name: 'currentPassword', label: 'Current password' };

export function Account() {
    const dispatch = useDispatch<AppDispatch>();
    // the letter that adds an email is often opened in another tab
    const { data: me, error, refetch } = useGetMeQuery(undefined, { refetchOnFocus: true });
    const [addEmail] = useAddEmailMutation();
    const [forgot] = useForgotMutation();
    const [changePassword] = useChangePasswordMutation();
    const [deleteAccount] = useDeleteAccountMutation();
    const [sentTo, setSentTo] = useState('');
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

    const { email } = me;

    // The page knows less than the API: the session has ended (401), or the account was changed in another tab (409)
    const orUpdate = async <T extends { error?: unknown }>(answer: Promise<T>) => {
        const { error } = await answer;
        const status = (error as { status?: unknown } | undefined)?.status;
        if (status === 401) await dispatch(setMe(null));
        if (status === 409) refetch();
        if (error) throw error;
    };

    return (
        <AuthCard title="Account">
            <p className={own.email}>{email ?? 'No email'}</p>

            {email === null && (
                <section className={own.section}>
                    <h2>Add email</h2>
                    <p className={styles.text}>
                        Without an email you can lose this account: if you lose access to {namesOf(me.logins)}, we cannot restore it.
                    </p>
                    <AccountForm
                        fields={[EMAIL]}
                        button="Send link"
                        limitText={LETTER_LIMIT}
                        onSubmit={async ({ email }) => {
                            setSentTo('');
                            await orUpdate(addEmail(email));
                            setSentTo(email);
                        }}
                    />
                    <p className={own.done} role="status">
                        {sentTo && <>We sent a letter to <b>{sentTo}</b>. Open the link in it to finish.</>}
                    </p>
                </section>
            )}

            <section className={own.section}>
                <h2>Login methods</h2>
                <LoginMethods me={me} orUpdate={orUpdate} />
            </section>

            {me.hasPassword && (
                <section className={own.section}>
                    <h2>Change password</h2>
                    <AccountForm
                        fields={[CURRENT_PASSWORD, NEW_PASSWORD]}
                        button="Save password"
                        answers={{ 403: { currentPassword: 'Wrong password' } }}
                        onSubmit={async ({ currentPassword, password }) => {
                            setChanged(false);
                            await orUpdate(changePassword({ currentPassword, password }));
                            setChanged(true);
                        }}
                    />
                    <p className={own.done} role="status">{isChanged && 'Password changed. Other devices are logged out.'}</p>
                </section>
            )}
            {!me.hasPassword && email !== null && (
                <section className={own.section}>
                    <h2>Set a password</h2>
                    <SendAgain button="Send me a link" send={() => forgot(email).unwrap()} />
                </section>
            )}

            <section className={own.section}>
                <h2>Delete account</h2>
                <p className={styles.text}>Deletes your account and its data at once. This cannot be undone.</p>
                <AccountForm
                    key={String(me.hasPassword)}
                    fields={[me.hasPassword ? PASSWORD : CONFIRM_DELETE]}
                    button="Delete account"
                    variant="secondary"
                    answers={{ 403: { password: 'Wrong password' } }}
                    onSubmit={async ({ password, confirm }) => {
                        await orUpdate(deleteAccount(me.hasPassword ? { password } : { confirm }));
                        setDeleted(true);
                        await dispatch(setMe(null));
                    }}
                />
            </section>
        </AuthCard>
    );
}
