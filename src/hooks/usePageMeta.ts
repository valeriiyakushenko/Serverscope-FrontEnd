import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'https://serverscope.org';

const metaTag = (name: string) => document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);

// The texts of index.html, for a page with nothing of its own to say.
// Not read from the document: it may have come with the texts of a game or a server
const DEFAULT_TITLE = 'Serverscope: Steam Game Server Stats and Rankings';
const DEFAULT_DESCRIPTION = 'Steam game server statistics: online history, daily rating and forecasts for 16 games';

// The tags the document came with. They are right for its own address while the data is loading and when the API fails
const SERVED = {
    pathname: window.location.pathname,
    title: document.title,
    description: metaTag('description')?.content ?? DEFAULT_DESCRIPTION,
    noindex: metaTag('robots') !== null,
};

interface PageMeta {
    title?: string;
    description?: string;
    noindex?: boolean;
}

// Changes the tags of the document instead of adding new ones: browsers and bots take the first of them.
// noindex removes the page from search, so it is only for private pages and a 404, never for loading or a failed request
export function usePageMeta({ title, description, noindex = false }: PageMeta) {
    const { pathname } = useLocation();
    const served = pathname === SERVED.pathname ? SERVED : null;

    const pageTitle = title ? `${title} | Serverscope` : served?.title ?? DEFAULT_TITLE;
    useEffect(() => {
        document.title = pageTitle;
    }, [pageTitle]);

    const pageDescription = description ?? served?.description ?? DEFAULT_DESCRIPTION;
    useEffect(() => {
        metaTag('description')?.setAttribute('content', pageDescription);
    }, [pageDescription]);

    // Without the query: filters, sorting and pages of a list are the same page for search
    useEffect(() => {
        let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!link) {
            link = document.createElement('link');
            link.rel = 'canonical';
            document.head.append(link);
        }
        link.href = SITE + (pathname.replace(/\/+$/, '') || '/');
    }, [pathname]);

    // The server also closes quiet servers from search, and the app does not know about it
    const isClosed = noindex || !!served?.noindex;
    useEffect(() => {
        const meta = metaTag('robots');
        if (!isClosed) {
            meta?.remove();
        } else if (!meta) {
            const added = document.createElement('meta');
            added.name = 'robots';
            added.content = 'noindex';
            document.head.append(added);
        }
    }, [isClosed]);
}
