import request from './request.ts';

class AuthApi {
  async create(payload: any) {
    return await request.post('/parking-lot-service/parking-lot/create', payload);
  }

  async getUnverifiedParkingLots(page: number, size: number) {
    const { data } = await request.get(
      '/parking-lot-service/parking-lot/get-unverified-parking-lots',
      {
        params: {
          page: page,
          size: size,
        },
      },
    );
    return data;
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

  async savePaths(payload: any) {
    await request.post('/parking-lot-service/parking-lot-path/save-paths', payload);
  }

  async saveSlots(payload: any) {
    await request.post('/parking-lot-service/parking-slot/save-slots', payload);
  }

  async getNearestParkingSlot(parkingLotId: number, startNode: string) {
    const { data } = await request.get('/parking-lot-service/parking-slot/get-nearest-slot', {
      params: {
        parkingLotId,
        startNode,
      },
    });
    return data;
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

  async updateSlotStatus(status: string) {
    await request.post('/parking-lot-service/parking-slot/update-slot-status', {
      macAddress: '94:51:DC:33:90:14',
      status: status,
    });
  }
}

export default new AuthApi();
