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
const bookingCode = "416066464";

const bookingDetails = [
  {label: "Ngày tạo đơn", value: "20/03/2025"},
  {label: "Phương thức thanh toán", value: "VNPAY/Mobile Banking app"},
  {label: "Tình trạng đơn hàng", value: "Thành công"},
];

const userDetails = [
  {label: "Tên", value: "Chu Thanh Lâm"},
  {label: "Email", value: "benzamano123@gmail.com"},
];

const priceDetails = [
  {label: "Tổng tạm tính", labelStyle: "font-weight:bold;color:white", value: "755.000 đ"},
  {label: "Đã thanh toán trước", labelStyle: "font-weight:bold;color:white", value: "755.000 đ"},
  {label: "Tổng tiền", labelStyle: "font-weight:bold;color:#2DC275", value: "1.000.000 đ"},
];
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