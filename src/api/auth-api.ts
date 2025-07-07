import request from './request.ts'

class AuthApi {
    async register(payload: object) {
        return await request.post('/auth/register', payload)
    }

    async login(email: string, password: string) {
        const {data} = await request.get("/auth/login", {
            params: {
                email: email,
                password: password
            }
        })
        return data;
    }

    async isAuthenticated() {
        const {data} = await request.get("/auth/is-authenticated")
        return data;
    }
}

export default new AuthApi();