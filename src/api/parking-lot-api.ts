import request from './request.ts'

class AuthApi {
    async create(payload: any) {
        return await request.post('/parking-lot-service/parking-lot/create', payload);
    }
}

export default new AuthApi();