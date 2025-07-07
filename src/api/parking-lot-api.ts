import request from './request.ts'

class AuthApi {
    async create(payload: any) {
        return await request.post('/parking-lot-service/parking-lot/create', payload);
    }

    async getUnverifiedParkingLots(page: number, size: number) {
        const {data} = await request.get('/parking-lot-service/parking-lot/get-unverified-parking-lots', {
            params: {
                page: page,
                size: size
            }
        });
        return data;
    }
}

export default new AuthApi();