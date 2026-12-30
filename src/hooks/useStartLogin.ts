import { useEffect, useState } from 'react';
import { useStartLoginMutation, type Provider } from '../services/accountApi';

// Sends the visitor to Steam, Google or Discord. opening is the service whose page is about to open
export function useStartLogin() {
    const [start] = useStartLoginMutation();
    const [opening, setOpening] = useState<Provider | null>(null);

    // The Back button may show this page as it was left, with the buttons off
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (e.persisted) setOpening(null);
        };
        window.addEventListener('pageshow', onShow);
        return () => window.removeEventListener('pageshow', onShow);
    }, []);

    // Returns the error of the API, if any
    const open = async (provider: Provider, connect = false) => {
        setOpening(provider);
        const { data, error } = await start({ provider, connect });
        if (data) window.location.assign(data.url);
        else setOpening(null);
        return error;
    };

    return { opening, open };
}
