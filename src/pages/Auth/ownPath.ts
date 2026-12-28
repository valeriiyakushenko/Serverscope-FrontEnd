// Where to go after login. Only a page of this site: ?next= may come from anyone's link.
// The parser sees what a browser sees: "/\evil.com" and "/<tab>/evil.com" are other sites, "/a/..//evil.com" becomes one.
// "blob:https://this.site/..." has the origin of this site, but its path is a whole address
export function ownPath(next: string | null): string {
    try {
        const { origin, pathname, search, hash } = new URL(next ?? '/', location.origin);
        return origin === location.origin && /^\/(?!\/)/.test(pathname) ? pathname + search + hash : '/';
    } catch {
        return '/'; // not an address at all
    }
}
