import { useState } from 'react';
import { useDispatch } from 'react-redux';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button/Button';
import { useStartLogin } from '../../hooks/useStartLogin';
import { setMe, useDisconnectMutation, type Me, type Provider } from '../../services/accountApi';
import { errorText } from '../../services/errorText';
import { nameOf, PROVIDERS } from '../../services/providers';
import type { AppDispatch } from '../../store';
import { TRY_LIMIT } from '../Auth/components/fields';
import styles from '../Auth/Auth.module.scss';
import own from './Account.module.scss';

interface Props {
    me: Me;
    // rejects with the error of the API
    orUpdate: (answer: Promise<{ error?: unknown }>) => Promise<void>;
}

// How the visit to the service has ended, from the address the API returns to
function returnNote(error: string | null, provider: string | null) {
    const name = nameOf(provider);
    if (error === 'cancelled') return `Connecting ${name ?? 'the account'} was cancelled.`;
    if (error === 'taken') {
        return `This ${name ?? 'other'} account belongs to another Serverscope account. Log in with it and delete that account first.`;
    }
    return error && `Could not connect ${name ?? 'the account'}. Try again later.`;
}

export function LoginMethods({ me, orUpdate }: Props) {
    const dispatch = useDispatch<AppDispatch>();
    const [params] = useSearchParams();
    const { opening, open } = useStartLogin();
    const [disconnect, { isLoading: isDisconnecting, originalArgs }] = useDisconnectMutation();
    // null: nothing was pressed yet, so the address tells what has happened
    const [error, setError] = useState<string | null>(null);

    const handle = async (action: () => Promise<{ error?: unknown }>, fallback: string) => {
        setError('');
        try {
            await orUpdate(action());
        } catch (error) {
            setError(errorText(error as FetchBaseQueryError, fallback, TRY_LIMIT));
        }
    };

    const handleConnect = (provider: Provider, name: string) =>
        handle(async () => ({ error: await open(provider, true) }), `Could not connect ${name}. Try again later.`);

    const handleDisconnect = (provider: Provider, name: string) =>
        handle(async () => {
            const { error } = await disconnect(provider);
            if (!error) await dispatch(setMe({ ...me, logins: me.logins.filter((login) => login.provider !== provider) }));
            return { error };
        }, `Could not disconnect ${name}. Try again later.`);

    const isCancelled = error === null && params.get('error') === 'cancelled';
    const note = error ?? returnNote(params.get('error'), params.get('provider'));

    return (
        <>
            <ul className={own.methods}>
                {PROVIDERS.map(({ id, name, icon }) => {
                    const login = me.logins.find((login) => login.provider === id);
                    const isOnlyWay = login && me.email === null && me.logins.length === 1;
                    const isBusy = opening !== null || isDisconnecting;
                    return (
                        <li key={id}>
                            <img src={icon} alt="" />
                            <div className={own.method}>
                                <p>{name}</p>
                                <p className={own.label}>
                                    {!login && 'Not connected'}
                                    {login && (id === 'steam'
                                        ? <a href={`https://steamcommunity.com/profiles/${login.label}`} target="_blank" rel="noreferrer">{login.label}</a>
                                        : login.label)}
                                </p>
                            </div>
                            {isOnlyWay ? <p className={own.only}>Your only way to log in</p> : (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className={own.action}
                                    aria-label={`${login ? 'Disconnect' : 'Connect'} ${name}`}
                                    loading={opening === id || (isDisconnecting && originalArgs === id)}
                                    disabled={isBusy}
                                    onClick={() => (login ? handleDisconnect(id, name) : handleConnect(id, name))}
                                >
                                    {login ? 'Disconnect' : 'Connect'}
                                </Button>
                            )}
                        </li>
                    );
                })}
            </ul>
            {note && <p className={isCancelled ? styles.text : styles.error} role={isCancelled ? 'status' : 'alert'}>{note}</p>}
        </>
    );
}
