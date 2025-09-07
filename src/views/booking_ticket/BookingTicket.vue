<template>
  <v-card class="wrapper">
    <v-tabs
        v-model="currentTab"
        align-tabs="center"
        color="deep-purple-accent-4"
    >
      <v-tab :value="1">Active</v-tab>
      <v-tab :value="2">Hoàn thành</v-tab>
      <v-tab :value="3">Đã hủy</v-tab>
    </v-tabs>
    <div class="ticket-container">
      <div class="ticket" v-for="booking in bookingPage">
        <div class="item-ticket ticket-left">
          <div class="date-time">
            <div class="date">{{ formatTime(booking.timeStartOrder).format('DD') }}</div>
            <div class="month">Tháng {{ formatTime(booking.timeStartOrder).format('MM') }}</div>
            <div class="year">{{ formatTime(booking.timeStartOrder).year() }}</div>
          </div>
        </div>
        <div class="item-ticket ticket-right">
          <div class="head-line">
            {{ booking.name }}
          </div>
          <div class="ticket-status">
            <div class="tag tag_status_success">Thành công</div>
            <div class="tag tag_ticket_type_e_ticket"
                 @click="navigateToTicketDetail(booking.code)">
              Vé điện tử
            </div>
          </div>
          <div class="ticket-information">
            <div class="info">
              <div class="icon">
                <img src="@/assets/icons/ticket-icon.svg" alt="ticket-icon">
              </div>
              <div class="content">
                Mã Order: {{ booking.code }}
              </div>
            </div>
            <div class="info">
              <div class="icon">
                <img src="@/assets/icons/clock-icon.svg" alt="ticket-icon">
              </div>
              <div class="content">
                <p>
                  Bắt đầu: {{ formatTimeBooking(booking.timeStartOrder) }}
                </p>
                <p>
                  Kết thúc: {{ formatTimeBooking(booking.timeEndOrder) }}
                </p>
              </div>
            </div>
            <div class="info">
              <div class="icon">
                <img src="@/assets/icons/location-icon.svg" alt="ticket-icon">
              </div>
              <div class="content">
                {{ booking.address }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div>
      <v-pagination
          v-model="page"
          :length="totalPagesValue"
          :total-visible="4"
          rounded="circle"
      />
    </div>
  </v-card>
</template>
<script setup lang="ts">
  import {onMounted, ref, watch} from "vue";
  import BookingApi from "@/api/booking-api.ts";
  import dayjs from "dayjs";
  import {useRouter} from "vue-router";
  import pages from "@/router/pages.ts";

  interface BookingInformation {
    code: string;
    name: string;
    timeStartOrder: string;
    timeEndOrder: string;
    address: string;
  }

  const page = ref(1);
  const totalPagesValue = ref(1);
  const currentTab = ref();
  const bookingPage = ref<BookingInformation[]>([]);
  const router = useRouter();

  async function findActiveBooking() {
    const {content, totalPages} = await BookingApi.findActiveBooking(page.value, 10, "SUCCESS");
    bookingPage.value = content;
    totalPagesValue.value = totalPages;
  }

  function formatTime(time: string) {
    return dayjs(time);
  }

  function formatTimeBooking(time: string) {
    const timeFormat = 'HH:mm';
    const dayFormat = 'DD';
    const monthFormat = 'MM';
    const yearFormat = 'YYYY';
    const timeDayjs = dayjs(time);
    const hour = timeDayjs.format(timeFormat);
    const day = timeDayjs.format(dayFormat);
    const month = timeDayjs.format(monthFormat);
    const year = timeDayjs.format(yearFormat);
    return `${hour}, ${day} tháng ${month}, ${year}`;
  }

  function navigateToTicketDetail(code: string) {
    router.push({path: pages.ticketDetail.path, query: {code: code}})
  }

  watch(page, () => {
    findActiveBooking();
  })

  onMounted(findActiveBooking);
</script>
<style scoped lang="scss">
  .ticket-container {
    padding-top: 20px;

    .ticket {
      display: flex;
      flex-direction: row;
      margin-bottom: 1rem;
      gap: 2px;
      width: 100%;
      cursor: pointer;
      padding: 0 10px;

      .item-ticket {
        padding: 1rem;
        position: relative;
        background-color: rgb(81, 81, 88);
      }

      .ticket-right::before {
        top: -0.4em;
        content: "";
        position: absolute;
        display: block;
        width: 0.9em;
        height: 0.9em;
        background: white;
        border-radius: 50%;
        left: -0.5em;
      }

      .ticket-right::after {
        content: "";
        position: absolute;
        display: block;
        width: 0.9em;
        height: 0.9em;
        background: white;
        border-radius: 50%;
        left: -0.5em;
        bottom: -0.4em;
      }

      .ticket-left {
        width: 8em;
        border-top-left-radius: 10px;
        border-bottom-left-radius: 10px;
        -webkit-box-align: stretch;
        align-items: stretch;
        -webkit-box-pack: center;
      }

      .ticket-right {
        width: auto;
        border-top-right-radius: 10px;
        border-bottom-right-radius: 10px;
        -webkit-box-align: stretch;
        align-items: stretch;
        display: flex;
        flex-direction: column;
        color: white;
        gap: 0.5rem;
        flex: 1 1 0 !important;
        -webkit-box-flex: 1 !important;
      }

      .date-time {
        display: flex;
        -webkit-box-pack: center;
        justify-content: center;
        -webkit-box-align: stretch;
        align-items: stretch;
        flex-direction: column;
        gap: 0.5rem;
        height: 100%;
      }
    }
  }

  .date {
    color: white;
    font-size: 2.6rem;
    text-align: center;
  }

  .month, .year {
    color: white;
    font-size: 1.2rem;
    text-align: center;
  }

  .head-line {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    word-break: break-word;
    text-overflow: ellipsis;
    font-weight: bold;
    font-size: 1.2rem;
    line-height: 1rem;
  }

  .ticket-status {
    display: flex;
    flex-flow: wrap;
    gap: 0.4rem;
  }

  .tag {
    font-size: 0.7rem;
    border-radius: 3rem;
    padding: 0.2rem 0.6rem;
    font-weight: 400;
  }

  .tag_status_success {
    background-color: rgb(45, 194, 117);
    color: rgb(0, 0, 0);
    border: 1px solid rgb(45, 194, 117);
  }

  .tag_ticket_type_e_ticket {
    background-color: rgb(56, 56, 61);
    color: rgb(45, 194, 117);
    border: 1px solid rgb(45, 194, 117);
  }

  .ticket-information {
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 0.6rem;
  }

  .info {
    display: flex;
    flex-direction: row;
    gap: 0.5rem;
    -webkit-box-align: center;
    align-items: center;

    .content {
      font-size: 0.7rem;
      font-weight: 500;
      color: rgb(196, 196, 207);
      width: 200px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      line-height: 1.2;
    }

    .icon {
      width: 16px;
      height: 16px;
    }
  }

  @media (max-width: 768px) {
    .date-time {
      .date {
        font-size: 1.5rem;
      }

      .month, .year {
        font-size: 0.7rem;
      }
    }
    .head-line {
      font-size: 0.7rem;
    }
  }
</style>