import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import userIcon from '../../../img/svg/user.svg';
import { setMe, useLogoutMutation, type Me } from '../../../services/accountApi';
import { namesOf } from '../../../services/providers';
import type { AppDispatch } from '../../../store';
import styles from './UserMenu.module.scss';

export function UserMenu({ me }: { me: Me }) {
    const dispatch = useDispatch<AppDispatch>();
    const [logout, { isLoading, isError }] = useLogoutMutation();
    const [isOpen, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const onOutside = (e: Event) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setOpen(false);
            buttonRef.current?.focus();
        };
        document.addEventListener('pointerdown', onOutside);
        document.addEventListener('focusin', onOutside); // Tab past the last item
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onOutside);
            document.removeEventListener('focusin', onOutside);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen]);

    const handleLogout = async () => {
        const { error } = await logout();
        if (!error) dispatch(setMe(null));
    };

    return (
        <div ref={rootRef} className={styles.root}>
            <button
                ref={buttonRef}
                type="button"
                className={styles.avatar}
                aria-label="Account menu"
                aria-expanded={isOpen}
                onClick={() => setOpen(!isOpen)}
            >
                <img src={userIcon} alt="" />
            </button>
            {isOpen && (
                <ul className={styles.menu}>
                    <li className={styles.email}>{me.email ?? `Logged in with ${namesOf(me.logins)}`}</li>
                    <li><Link to="/favorites" onClick={() => setOpen(false)}>Favorites</Link></li>
                    <li><Link to="/account" onClick={() => setOpen(false)}>Account</Link></li>
                    <li>
                        <button type="button" disabled={isLoading} onClick={handleLogout}>
                            {isError ? 'Could not log out. Try again' : 'Log out'}
                        </button>
                    </li>
                </ul>
            )}
        </div>
    );
}
