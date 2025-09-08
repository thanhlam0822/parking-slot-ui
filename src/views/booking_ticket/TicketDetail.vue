<template>
  <div class="wrapper">
    <v-card class="info-card">
      <div class="info-container">

        <div class="booking-info">
          <img src="@/assets/icons/icon1.svg" alt="icon"/>
          <span class="text">Đơn hàng: {{ bookingCode }}</span>
        </div>

        <div class="custom-table">
          <table>
            <tbody>
            <tr v-for="(item, idx) in bookingDetails" :key="idx" class="row">
              <th class="label">
                <span>{{ item.label }}</span>
              </th>
              <td class="content">
                <span>{{ item.value }}</span>
              </td>
            </tr>
            </tbody>
          </table>
        </div>

        <div class="booking-info">
          <img src="@/assets/icons/icon2.svg" alt="icon"/>
          <span class="text">Thông tin người mua</span>
        </div>

        <div class="custom-table">
          <table>
            <tbody>
            <tr v-for="(item, idx) in userDetails" :key="idx" class="row">
              <th class="label">
                <span>{{ item.label }}</span>
              </th>
              <td class="content">
                <span>{{ item.value }}</span>
              </td>
            </tr>
            </tbody>
          </table>
        </div>

        <div class="booking-info">
          <img src="@/assets/icons/icon3.svg" alt="icon"/>
          <span class="text">Thông tin đơn hàng</span>
        </div>

        <div class="custom-table">
          <table>
            <tbody>
            <tr v-for="(item, idx) in priceDetails" :key="idx" class="row">
              <th class="label">
                <span :style="item.labelStyle">{{ item.label }}</span>
              </th>
              <td class="content">
                <span :style="item.labelStyle">{{ item.value }}</span>
              </td>
            </tr>
            </tbody>
          </table>
        </div>

      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue";
import {useRoute} from "vue-router";
import BookingApi from "@/api/booking-api.ts";
import dayjs from "dayjs";
import Constants from "@/utils/constants.ts";

interface ApiResponse {
  booking: {
    code: string;
    time: string;
    status: string;
  };
  userDto: {
    id: number;
    name: string;
    email: string;
  };
  authDto: {
    email: string;
  };
  deposit: number,
  tempTotalPrice: number,
  realTotalPrice: number
}

const bookingCode = ref();
const route = useRoute();
const mapStatus = new Map(
    [
      ["SUCCESS", "Thành công"]
    ]
)
const bookingDetails = ref([
  {label: "Ngày tạo đơn", value: ""},
  {label: "Phương thức thanh toán", value: ""},
  {label: "Tình trạng đơn hàng", value: ""},
]);

const userDetails = ref([
  {label: "Tên", value: ""},
  {label: "Email", value: ""},
]);

const priceDetails = ref([
  {label: "Tổng tạm tính", labelStyle: "font-weight:bold;color:white", value: ""},
  {label: "Đã thanh toán trước", labelStyle: "font-weight:bold;color:white", value: ""},
  {label: "Tổng tiền", labelStyle: "font-weight:bold;color:#2DC275", value: "1.000.000 đ"},
]);

const getBookingDetail = async (code: string) => {
  const response: ApiResponse = await BookingApi.getBookingDetail(code);
  const booking = response.booking;
  const userDto = response.userDto;
  const authDto = response.authDto;
  bookingDetails.value[0].value = dayjs(booking.time).format(Constants.DATE_SLASH_FORMAT);
  bookingDetails.value[1].value = "VNPAY/Mobile Banking app";
  bookingDetails.value[2].value = mapStatus.get(booking.status) ?? '';
  userDetails.value[0].value = userDto.name;
  userDetails.value[1].value = authDto.email;
  priceDetails.value[0].value = response.tempTotalPrice.toLocaleString('vi-VN') + " " + "đ";
  priceDetails.value[1].value = response.deposit.toLocaleString('vi-VN') + " " + "đ";
  priceDetails.value[2].value = response.realTotalPrice
      ? response.realTotalPrice.toLocaleString('vi-VN') + " " + "đ"
      : null;
}

onMounted(async () => {
  bookingCode.value = route.query.code;
  await getBookingDetail(bookingCode.value);
})
</script>

<style scoped lang="scss">
.wrapper {
  margin: 1rem;
}

.info-card {
  padding: 1.2rem;
  border-radius: 12px;
  background-color: rgb(81, 81, 88);
}

.info-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
}

.booking-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 8px;
  color: #fff;

  .text {
    font-size: 12px;
    font-weight: 500;
    line-height: 20px;
  }
}

.custom-table {
  padding-bottom: 1.5rem;

  .row {
    border-bottom: 1px solid rgb(81, 81, 88);
  }

  .label {
    padding: 16px 24px;
    background-color: rgb(39, 39, 42);
    color: #fff;
    border-inline-end: 1px solid rgb(81, 81, 88);
    text-align: start;
    width: 50%;

    span {
      font-size: 14px;
      line-height: 1.57;
      font-weight: normal;
    }
  }

  .content {
    padding: 16px 24px;
    background-color: rgb(56, 56, 61);
    color: rgb(196, 196, 207);
    border-inline-end: 1px solid rgb(81, 81, 88);
    align-content: center;

    span {
      font-size: 14px;
      line-height: 1.57;
      word-break: break-word;
      overflow-wrap: break-word;
    }
  }
}
</style>