import { ownPath } from './ownPath';

// Where to go after login and the server from the star. The history does not survive a visit to another site, this does
interface KeptReturn {
    next: string;
    favorite?: number;
}

const KEY = 'login-return';

// The storage throws when the browser blocks it: the login works without it
export function keepReturn(next: string | null, favorite?: number) {
    try {
        sessionStorage.setItem(KEY, JSON.stringify({ next: ownPath(next), favorite }));
    } catch { /* goes to the home page then */ }
}

export function readReturn(): KeptReturn | null {
    try {
        const { next, favorite } = JSON.parse(sessionStorage.getItem(KEY)!);
        return { next: ownPath(next), favorite };
    } catch {
        return null;
    }
}

export function forgetReturn() {
    try {
        sessionStorage.removeItem(KEY);
    } catch { /* nothing was kept */ }
}
