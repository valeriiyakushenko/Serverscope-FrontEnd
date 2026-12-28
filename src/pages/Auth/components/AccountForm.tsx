import { useId, useState, type SubmitEvent } from 'react';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { Button } from '../../../components/ui/Button/Button';
import { errorText } from '../../../services/errorText';
import { EMAIL, WRONG_EMAIL, hintOf, mistakeIn, type FormField } from './fields';
import styles from '../Auth.module.scss';

type Values = Record<string, string>;

interface Props {
    fields: FormField[];
    button: string;
    variant?: 'primary' | 'secondary';
    // rejects with the error of the API
    onSubmit: (values: Values) => Promise<unknown>;
    // texts for the answers of the API, by status: which field and what is wrong with it
    answers?: Record<number, Values>;
    limitText?: string;
}

export function AccountForm({ fields, button, variant, onSubmit, answers, limitText = 'Too many attempts. Try again in a minute.' }: Props) {
    const id = useId();
    const [isSending, setSending] = useState(false);
    const [errors, setErrors] = useState<Values>({});

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const inputOf = (field: FormField) => form.elements.namedItem(field.name) as HTMLInputElement;

        const show = (texts: Values) => {
            setErrors(texts);
            const wrong = fields.find((field) => texts[field.name]);
            if (wrong) inputOf(wrong).focus();
        };

        const mistakes: Values = {};
        for (const field of fields) {
            const mistake = mistakeIn(field, inputOf(field));
            if (mistake) mistakes[field.name] = mistake;
        }
        show(mistakes);
        if (Object.keys(mistakes).length) return;

        setSending(true);
        try {
            await onSubmit(Object.fromEntries(fields.map((field) => [field.name, inputOf(field).value])));
            form.reset();
        } catch (e) {
            const error = e as FetchBaseQueryError;
            show(answers?.[error.status as number]
                // the API is stricter about addresses than the browser
                ?? (error.status === 400 && fields.includes(EMAIL) ? { email: WRONG_EMAIL } : undefined)
                ?? { form: errorText(error, 'Something went wrong. Please try again later.', limitText) });
        } finally {
            setSending(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {fields.map((field) => {
                const error = errors[field.name];
                const note = error ?? hintOf(field);
                return (
                    <div key={field.name} className={styles.field}>
                        <label htmlFor={`${id}-${field.name}`}>{field.label}</label>
                        <input
                            id={`${id}-${field.name}`}
                            name={field.name}
                            type={field.type}
                            autoComplete={field.autoComplete}
                            aria-invalid={Boolean(error)}
                            aria-describedby={note && `${id}-${field.name}-note`}
                        />
                        {note && (
                            <p id={`${id}-${field.name}-note`} className={error ? styles.error : styles.hint} role={error ? 'alert' : undefined}>
                                {note}
                            </p>
                        )}
                    </div>
                );
            })}
            {errors.form && <p className={styles.error} role="alert">{errors.form}</p>}
            <Button type="submit" variant={variant} loading={isSending} className={styles.submit}>{button}</Button>
        </form>
    );
}
