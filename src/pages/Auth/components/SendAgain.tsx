import { useState } from 'react';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { Button } from '../../../components/ui/Button/Button';
import { errorText } from '../../../services/errorText';
import { LETTER_LIMIT } from './fields';
import styles from '../Auth.module.scss';

export function SendAgain({ send, button = 'Send again' }: { send: () => Promise<unknown>; button?: string }) {
    const [isSending, setSending] = useState(false);
    const [note, setNote] = useState('');

    const handleClick = async () => {
        setSending(true);
        try {
            await send();
            // the API does not tell when an address has used up its letters for this hour
            setNote('Sent. If nothing comes, check the spam folder or try again in an hour.');
        } catch (error) {
            setNote(errorText(error as FetchBaseQueryError, 'Could not send the letter. Please try again later.', LETTER_LIMIT));
        }
        setSending(false);
    };

    return (
        <>
            <Button type="button" variant="secondary" loading={isSending} className={styles.submit} onClick={handleClick}>{button}</Button>
            <p className={styles.text} role="status">{note}</p>
        </>
    );
}
