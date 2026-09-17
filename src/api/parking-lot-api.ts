import request from './request.ts';

class ParkingLotApi {
  async create(payload: FormData) {
    return await request.post('/parking-lot-service/parking-lot/create', payload, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async verifyParkingLot(payload: any) {
    await request.post('/parking-lot-service/parking-lot-verification/verify-parking-lot', payload);
  }

  async rejectParkingLot(payload: any) {
    await request.post('/parking-lot-service/parking-lot-verification/reject-parking-lot', payload);
  }

  async getParkingLots(latitude: number, longitude: number) {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot/get-nearest-parking-lots',
      {
        params: {
          latitude: latitude,
          longitude: longitude,
        },
      },
    );
    return data;
  }

  async filterParkingLots(payload: any) {
    const { data } = await request.post(
      '/parking-lot-service/parking-lot/filter-parking-lots',
      payload,
    );
    return data;
  }

  async saveGraph(payload: any) {
    await request.post('/parking-lot-service/parking-lot-graph/save-graph', payload);
  }

  async findGraphByParkingLotId(parkingLotId: number) {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot-graph/find-by-parking-lot-id',
      {
        params: {
          parkingLotId,
        },
      },
    );
    return data;
  }

  async saveSlots(payload: any) {
    await request.post('/parking-lot-service/parking-slot/save-slots', payload);
  }

  async getSlots(parkingLotId: number) {
    const { data } = await request.get('/parking-lot-service/parking-slot/get-all-slots', {
      params: {
        parkingLotId,
      },
    });
    return data;
  }

  async getSlotByStatus(parkingLotId: number, status: string) {
    const { data } = await request.get('/parking-lot-service/parking-slot/get-slot-by-status', {
      params: {
        parkingLotId,
        status,
      },
    });
    return data;
  }

  async getOwnerParkingLots(page: number, size: number) {
    const { data } = await request.get('/parking-lot-service/parking-lot/get-owner-parking-lots', {
      params: {
        page,
        size,
      },
    });
    return data;
  }

  async getParkingLotStats() {
    const { data } = await request.get('/parking-lot-service/parking-lot/parking-lot-stats');
    return data;
  }

  async getWeeklyRevenueForOwner() {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot-revenue/get-weekly-revenue-for-owner',
    );
    return data;
  }

  async getMyActiveParkingLots(page: number, size: number) {
    const { data } = await request.get('/parking-lot-service/parking-lot/my-active-parking-lots', {
      params: {
        page: page,
        size: size,
      },
    });
    return data;
  }

  async getParkingLotsByVerificationStatus(
    page: number,
    size: number,
    status: string,
    keyword: string,
  ) {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot/get-parking-lots-by-verification-status',
      {
        params: {
          page: page,
          size: size,
          status: status || undefined,
          keyword: keyword?.trim() || undefined,
        },
      },
    );
    return data;
  }

  async getVerificationStats() {
    const { data } = await request.get('/parking-lot-service/parking-lot-verification//get-stats');
    return data;
  }

  async getApprovalParkingLotDetail(parkingLotId: number) {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot/get-approval-parking-lot-detail',
      {
        params: {
          parkingLotId: parkingLotId,
        },
      },
    );
    return data;
  }

  async getSystemAdminStat() {
    const { data } = await request.get('/parking-lot-service/parking-lot/system-admin-stat');
    return data;
  }

  async getAllActiveParkingLots() {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot/get-all-active-parking-lots',
    );
    return data;
  }

  async getRevenueByMonth() {
    const { data } = await request.get('/parking-lot-service/parking-lot-revenue/get-revenue-by-month');
    return data;
  }
}
export default new ParkingLotApi();