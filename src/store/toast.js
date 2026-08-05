import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const show = ref(false);
  const message = ref('');
  const color = ref('success'); // success, error, warning
  const icon = ref('mdi-check-circle');

  const triggerToast = (msg, type = 'success') => {
    message.value = msg;
    color.value = type;

    if (type === 'error') icon.value = 'mdi-alert-circle';
    else if (type === 'warning') icon.value = 'mdi-alert';
    else icon.value = 'mdi-check-circle';

    show.value = true;
  };

  return { show, message, color, icon, triggerToast };
});
