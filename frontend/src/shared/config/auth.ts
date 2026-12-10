// NextAuth configuration, shared by the auth route and getServerSession() callers.
// It lives here because Next 15 only allows HTTP handlers to be exported from route files.
import type { NextAuthOptions, User } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { loginService, logoutService, refreshTokenService } from "@/shared/api/auth.service";

/** Payload of POST /api/auth/login and /api/auth/refresh (AuthResponse.java). */
interface TokenPayload {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    /** seconds */
    expiresIn: number;
    /** seconds */
    refreshExpiresIn: number;
}

interface LoginResponse {
    payload?: TokenPayload;
    detail?: string;
}

/** Refresh this long before the access token expires, so a request never goes out with a dead one. */
const REFRESH_MARGIN_MS = 60 * 1000;

/** The tokens as stored in the session cookie. `token` is the access token (the name the app already uses). */
function fromPayload(p: TokenPayload) {
    return {
        token: p.accessToken,
        refreshToken: p.refreshToken,
        accessTokenExpires: Date.now() + p.expiresIn * 1000,
    };
}

/**
 * Gets a new access + refresh token. On failure (refresh token expired, revoked or reused) the
 * tokens are dropped, so the app sees no access token and sends the user to /login.
 */
async function refreshAccessToken(jwt: JWT): Promise<JWT> {
    try {
        const { ok, data } = await refreshTokenService(jwt.refreshToken as string);
        if (!ok || !data?.payload) throw new Error(data?.detail || "refresh failed");
        return { ...jwt, ...fromPayload(data.payload), error: undefined };
    } catch {
        return { ...jwt, token: undefined, refreshToken: undefined, accessTokenExpires: 0, error: "RefreshTokenError" };
    }
}

export const authOption: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            // only used to type the fields; the app has its own /login page
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(newUserInfo): Promise<User> {
                const userData = {
                    email: newUserInfo?.email,
                    password: newUserInfo?.password,
                };
                const login: LoginResponse = await loginService(userData);
                // surface the API's reason ("Wrong Password (4 attempts left)", "Too many failed
                // login attempts...", ...) to signIn()
                if (!login?.payload) throw new Error(login?.detail || "Incorrect email or password");
                // next-auth needs an id; the email identifies the member
                return { id: userData.email as string, ...fromPayload(login.payload) };
            },
        }),
    ],

    session: {
        strategy: "jwt",
        // as long as the refresh token lives (7 days); the access token inside is renewed on the way
        maxAge: 7 * 24 * 60 * 60,
    },
    pages: {
        signIn: "/login",
    },

    callbacks: {
        async jwt({ token, user }) {
            // just logged in
            if (user) return { ...token, ...user };
            // access token still good
            if (token.token && Date.now() < (token.accessTokenExpires ?? 0) - REFRESH_MARGIN_MS) return token;
            // expired or about to: use the refresh token
            if (token.refreshToken) return refreshAccessToken(token);
            return token;
        },
        async session({ session, token }) {
            // The browser only gets the access token. The refresh token stays in the encrypted,
            // httpOnly session cookie and is only used on the server.
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { refreshToken, ...rest } = token;
            session.user = rest;
            return session;
        },
    },

    events: {
        // revoke the refresh tokens on the API too, so a copied cookie stops working
        async signOut({ token }) {
            if (token?.refreshToken) {
                await logoutService(token.refreshToken as string).catch(() => undefined);
            }
        },
    },
};
