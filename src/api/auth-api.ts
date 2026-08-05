import request from './request.ts';

class AuthApi {
  async register(payload: object) {
    return await request.post('/auth/register', payload);
  }

  async registerOwner(payload: object) {
    await request.post('/auth/register-owner', payload);
  }

  async login(email: string, password: string) {
    const { data } = await request.get('/auth/login', {
      params: {
        email,
        password,
      },
    });
    return data;
  }
}

export default new AuthApi();