// src/lib/auth.js
import { getServerSession } from 'next-auth';
import { authOptions } from '@/config/auth'; // Ensure this path is correct

/**
 * Get the current session on the server side.
 * Use this in API routes or server components to access user session data.
 * @returns {Promise<import("next-auth").Session | null>} The current session object or null if not authenticated.
 */
export async function getAuthSession() {
  const session = await getServerSession(authOptions);
  return session;
}

/**
 * Protects API routes by ensuring a user is authenticated.
 * If not authenticated, it throws an error.
 * @returns {Promise<import("next-auth").Session>} The current session object.
 * @throws {Error} If the user is not authenticated.
 */
export async function protectApiRoute() {
  const session = await getAuthSession();
  if (!session) {
    throw new Error('Not authenticated. Please log in.');
  }
  return session;
}