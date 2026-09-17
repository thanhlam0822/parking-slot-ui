import request from './request.ts';

class AuthApi {
  async register(payload: object) {
    return await request.post('/auth/register', payload);
  }

  async registerOwner(payload: object) {
    await request.post('/auth/register-owner', payload);
  }

  async login(email: string, password: string) {
    const { data } = await request.post('/auth/login', {
      email,
      password,
    });
    return data;
  }

  async getTotalOwnerRegister() {
    const { data } = await request.get('/auth/get-total-owner-register');
    return data;
  }
}

export default new AuthApi();
