import constants from "../utils/constants.ts";

const USER_TOKEN_KEY = constants.USER_TOKEN_KEY;
const USER_DATA_KEY = constants.USER_DATA_KEY;

export const saveToken = (token: string) => {
    localStorage.setItem(USER_TOKEN_KEY, token);
};

export const getToken = () => {
    return localStorage.getItem(USER_TOKEN_KEY);
};

export const saveUser = (user: any) => {
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
};


export const deleteUser = () => {
    localStorage.removeItem(USER_DATA_KEY);
    localStorage.removeItem(USER_TOKEN_KEY);
};


export const getUser = () => {
    try {
        return JSON.parse(<string>localStorage.getItem(USER_DATA_KEY));
    } catch {
        deleteUser();
        return null;
    }
};

export const setCookie = (name: string, value: any, expireDays: number | null) => {
    let expires = "";
    if (expireDays) {
        const d = new Date();
        d.setTime(d.getTime() + (expireDays * 24 * 60 * 60 * 1000));  // Convert days to milliseconds
        expires = "expires=" + d.toUTCString();
    } else {
        // if expireDays is not specified set max-age 1 year
        expires = "max-age=31536000";
    }

    document.cookie = name + "=" + value + "; " + expires + "; path=/";
}

export const deleteCookie = (name: string) => {
    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}

