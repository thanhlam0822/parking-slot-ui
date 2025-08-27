<template>
  <div class="ticket-container">
    <div class="ticket">
      <div class="item-ticket ticket-left">
        <div class="date-time">
          <div class="date">01</div>
          <div class="month">Tháng 06</div>
          <div class="year">2025</div>
        </div>
      </div>
      <div class="item-ticket ticket-right">
        <div class="head-line">
          [Hà Nội] Những Thành Phố Mơ Màng Summer 2025
        </div>
        <div class="ticket-status">
          <div class="tag tag_status_success">Thành công</div>
          <div class="tag tag_ticket_type_e_ticket">Vé điện tử</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">

</script>
<style scoped lang="scss">
.ticket-container {
  background-color: #27272a;
  width: 100vw;
  height: 100vh;

  .ticket {
    display: flex;
    flex-direction: row;
    margin-bottom: 1rem;
    gap: 2px;
    width: 100%;
    cursor: pointer;

    .item-ticket {
      padding: 1rem;
      position: relative;
      background-color: rgb(81, 81, 88);
    }

    .ticket-left {
      width: 8em;
      border-top-left-radius: 4px;
      border-bottom-left-radius: 4px;
      -webkit-box-align: stretch;
      align-items: stretch;
      -webkit-box-pack: center;
    }

    .ticket-right {
      width: auto;
      border-top-right-radius: 4px;
      border-bottom-right-radius: 4px;
      -webkit-box-align: stretch;
      align-items: stretch;
      display: flex;
      flex-direction: column;
      color: white;
      gap: 1rem;
      flex: 1 1 0% !important;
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
  line-height: 1.8rem;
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