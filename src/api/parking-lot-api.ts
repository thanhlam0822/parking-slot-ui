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

    async verifyParkingLot(payload: any) {
        await request.post("/parking-lot-service/parking-lot-verification/verify-parking-lot", payload);
    }

    async rejectParkingLot(payload: any) {
        await request.post("/parking-lot-service/parking-lot-verification/reject-parking-lot", payload);
    }
}

export default new AuthApi();