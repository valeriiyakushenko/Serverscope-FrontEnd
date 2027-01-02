import { useLayoutEffect } from 'react';

// A chart or a table that takes longer shows its own "Loading" and does not keep the rest of the page closed
export const BLOCK_LIMIT_MS = 3000;

const loading = new Set<object>();

// After all effects of the same render: a part that has just appeared may be loading too
const removeIfLoaded = () => queueMicrotask(() => {
    if (!loading.size) document.getElementById('server-text')?.remove();
});

// The page comes from the server with a text over the app (styles/server-text.scss).
// The text stays until everything that calls this hook is loaded, so "Loading" is not seen between them
export function useServerText(isLoading: boolean, limitMs?: number) {
    useLayoutEffect(() => {
        if (!isLoading) {
            removeIfLoaded();
            return;
        }
        const part = {};
        const finish = () => {
            loading.delete(part);
            removeIfLoaded();
        };
        loading.add(part);
        const timer = limitMs === undefined ? undefined : setTimeout(finish, limitMs);
        return () => {
            clearTimeout(timer);
            finish();
        };
    }, [isLoading, limitMs]);
}
