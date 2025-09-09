import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useMapStore = defineStore('useMapStore', () => {
    const mapState = ref();

    function setMap(data: any) {
        mapState.value = data;
    }

    return {mapState, setMap};
}, {
    persist: {
        storage: sessionStorage
    },
});