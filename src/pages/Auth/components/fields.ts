export interface FormField {
    name: string;
    label: string;
    type: 'email' | 'password' | 'text';
    autoComplete: 'email' | 'current-password' | 'new-password' | 'off';
}

export const EMAIL: FormField = { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' };
export const PASSWORD: FormField = { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' };
export const NEW_PASSWORD: FormField = { name: 'password', label: 'New password', type: 'password', autoComplete: 'new-password' };
export const CONFIRM_DELETE: FormField = { name: 'confirm', label: 'Type DELETE to confirm', type: 'text', autoComplete: 'off' };

export const TRY_LIMIT = 'Too many attempts. Try again in a minute.';
export const LETTER_LIMIT = 'Too many attempts from your network. Try again in an hour.';

export const WRONG_EMAIL = 'Enter a valid email';
const PASSWORD_RULE = 'Use 8 to 64 characters';
export const hintOf = (field: FormField) => (field.autoComplete === 'new-password' ? PASSWORD_RULE : undefined);

// The same rules as in the API. Own texts, because the browser's ones are in the visitor's language
export function mistakeIn(field: FormField, input: HTMLInputElement): string | undefined {
    if (field.type === 'email') return input.value && input.validity.valid ? undefined : WRONG_EMAIL;
    if (field === CONFIRM_DELETE) return input.value === 'DELETE' ? undefined : 'Type DELETE in capital letters';
    if (field.autoComplete === 'current-password') return input.value ? undefined : 'Enter your password';
    const { length } = [...input.value];
    return length >= 8 && length <= 64 ? undefined : PASSWORD_RULE;
}
