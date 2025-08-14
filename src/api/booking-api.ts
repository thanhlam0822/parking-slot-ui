import request from './request.ts';

class BookingApi {
    async bookParkingLot(payload: any) {
        const {data} = await request.post("/parking-lot-service/booking", payload);
        return data;
    }
}

export default new BookingApi();