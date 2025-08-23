import request from './request.ts';

class VnpayApi {
    async startDeposit(payload: any) {
        const {data} = await request.post("/vnpay-service/vnpay/start-deposit", payload);
        return data;
    }
}

export default new VnpayApi();