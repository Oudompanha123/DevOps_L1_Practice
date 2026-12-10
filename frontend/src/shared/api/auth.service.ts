"use server";

export const loginService = async (userInfo) => {
    const res = await fetch(`${process.env.API_URL}auth/login`, {
        method: 'POST',
        headers: {
            'accept': '*/*',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userInfo)
    });
    // not logged: the body holds the access and refresh tokens
    return res.json();
}

/** POST /auth/refresh: trades a refresh token for a new access + refresh token. */
export const refreshTokenService = async (refreshToken: string) => {
    const res = await fetch(`${process.env.API_URL}auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
    });
    return { ok: res.ok, data: await res.json().catch(() => null) };
}

/** POST /auth/logout: revokes every refresh token of the member. */
export const logoutService = async (refreshToken: string) => {
    await fetch(`${process.env.API_URL}auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
    });
}

export const registerService = async (userInfo) => {
    const res1 = await fetch(`${process.env.API_URL}auth/admin-register`, {
        method: 'POST',
        headers: {
            'accept': '*/*',
            'Content-Type': 'application/json'

        },
        body: JSON.stringify(userInfo)
    });
    const data = await res1.json();
    console.log("admin register: ", data);
    return data;

}


export const registerUserService = async (userInfo) => {
    const res2 = await fetch(`${process.env.API_URL}auth/user-register`, {
        method: 'POST',
        headers:  {
            'accept': '*/*',
            'Content-Type': 'application/json'

        },
        body: JSON.stringify(userInfo)
    });
    const data = await res2.json();
    return data;
}