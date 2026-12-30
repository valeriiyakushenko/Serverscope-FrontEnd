import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

type ApiError = FetchBaseQueryError | SerializedError | undefined;

// The API answered that there is no such thing, unlike a limit, a failure or a lost connection
export const isNotFound = (error: ApiError) => !!error && 'status' in error && error.status === 404;

export function errorText(
    error: ApiError,
    fallback: string,
    limitText = 'Too many requests. Please try again in a few seconds.',
): string {
    return error && 'status' in error && error.status === 429 ? limitText : fallback;
}
