import request from './request.ts';

class BookingApi {
    async findActiveBooking(page: number, size: number, bookingStatus: string) {
        const {data} = await request.get("/parking-lot-service/booking/find-active-booking", {
            params: {
                page, size, bookingStatus
            }
        });
        return data;
    }

    async getBookingDetail(code: string) {
        const {data} = await request.get("/parking-lot-service/booking/get-booking-detail", {
            params: {
                code
            }
        });
        return data;
    }
}

export default new BookingApi();