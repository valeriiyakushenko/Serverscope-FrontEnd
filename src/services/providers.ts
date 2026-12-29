import discord from '../img/svg/discord.svg';
import google from '../img/svg/google.svg';
import steam from '../img/svg/steam.svg';
import type { LoginMethod, Provider } from './accountApi';

// In the order of the buttons
export const PROVIDERS: { id: Provider; name: string; icon: string }[] = [
    { id: 'steam', name: 'Steam', icon: steam },
    { id: 'google', name: 'Google', icon: google },
    { id: 'discord', name: 'Discord', icon: discord },
];

// The id may come from the address, so it may be anything
export const nameOf = (id: string | null | undefined) => PROVIDERS.find((provider) => provider.id === id)?.name;

const list = new Intl.ListFormat('en-GB');
export const namesOf = (logins: LoginMethod[]) => list.format(logins.map(({ provider }) => nameOf(provider) ?? provider));
