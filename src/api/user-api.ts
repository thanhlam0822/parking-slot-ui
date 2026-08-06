import request from './request.ts';

class UserApi {
  async getMyProfile() {
    const { data } = await request.get('/user-service/user/profile/me');
    return data;
  }
}

export default new UserApi();
