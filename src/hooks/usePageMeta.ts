import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'https://serverscope.org';

const metaTag = (name: string) => document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);

// index.html describes the home page: bots without JavaScript read it, and a page with nothing of its own to say keeps it
const DEFAULT_TITLE = document.title;
const DEFAULT_DESCRIPTION = metaTag('description')?.content ?? '';

interface PageMeta {
    title?: string;
    description?: string;
    noindex?: boolean;
}

// Changes the tags of index.html instead of adding new ones: browsers and bots take the first <title>.
// noindex removes the page from search, so it is only for private pages and a 404, never for loading or a failed request
export function usePageMeta({ title, description = DEFAULT_DESCRIPTION, noindex = false }: PageMeta) {
    const { pathname } = useLocation();

    useEffect(() => {
        document.title = title ? `${title} | Serverscope` : DEFAULT_TITLE;
    }, [title]);

    useEffect(() => {
        metaTag('description')?.setAttribute('content', description);
    }, [description]);

    // Without the query: filters, sorting and pages of a list are the same page for search
    useEffect(() => {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = SITE + (pathname.replace(/\/+$/, '') || '/');
        document.head.append(link);
        return () => link.remove();
    }, [pathname]);

    useEffect(() => {
        if (!noindex) return;
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex';
        document.head.append(meta);
        return () => meta.remove();
    }, [noindex]);
}
