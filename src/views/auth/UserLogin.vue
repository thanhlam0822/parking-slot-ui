<template>
  <div class="login-container">
    <v-icon
        class="login-icon"
        icon="mdi-car-back"
        size="100"
    />
  </div>
</template>
<script setup lang="ts">

</script>
<style scoped lang="scss">
  .login-container {
    background: linear-gradient(45deg, rgb(142, 197, 252) 0%, rgb(141, 211, 255) 25%, rgb(161, 216, 255) 50%, rgb(193, 210, 255) 75%, rgb(224, 195, 255) 100%);
    height: 100vh;
    width: 100vw;
    text-align: center;

    .login-icon {
      margin-top: 100px;
    }
  }
</style>