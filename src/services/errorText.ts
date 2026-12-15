import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export function errorText(error: FetchBaseQueryError | SerializedError | undefined, fallback: string): string {
    return error && 'status' in error && error.status === 429
        ? 'Too many requests. Please try again in a few seconds.'
        : fallback;
}
