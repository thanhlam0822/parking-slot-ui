import request from './request.ts'

class AuthApi {
    async create() {
        return await request.post('/parking-lot-service/parking-lot/create')
    }
}

export default new AuthApi();