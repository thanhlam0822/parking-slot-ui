<template>
  <v-container fluid class="pa-0">
    <v-form ref="formRef" v-model="isFormValid" @submit.prevent="handleSubmit">
      <div class="d-flex align-center justify-space-between mb-4">
        <div>
          <h2 class="text-h5 font-weight-bold">Đăng ký bãi đỗ xe mới</h2>
          <span class="text-caption text-grey">
            Nhập đầy đủ thông tin bãi đỗ để gửi yêu cầu phê duyệt
          </span>
        </div>

        <div class="d-flex gap-2">
          <v-btn type="submit" color="primary" prepend-icon="mdi-content-save" elevation="1">
            Gửi đăng ký
          </v-btn>
        </div>
      </div>

      <v-row class="align-stretch">
        <v-col cols="12" md="7" class="d-flex flex-column">
          <v-card
            variant="outlined"
            class="pa-4 bg-white rounded-lg flex-grow-1 d-flex flex-column justify-space-between"
          >
            <div>
              <div class="text-subtitle-1 font-weight-bold mb-3 text-primary">
                <v-icon icon="mdi-information-outline" class="mr-1"></v-icon>
                Thông tin chung
              </div>

              <v-text-field
                v-model="formData.name"
                label="Tên bãi đỗ xe *"
                placeholder="VD: Bãi đỗ xe Cầu Giấy"
                variant="outlined"
                density="compact"
                class="mb-2"
                :rules="rules.name"
              ></v-text-field>

              <v-row density="compact">
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.number="formData.totalSlots"
                    label="Tổng số chỗ đỗ *"
                    type="number"
                    variant="outlined"
                    density="compact"
                    suffix="vị trí"
                    :rules="rules.totalSlots"
                  ></v-text-field>
                </v-col>

                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="formattedPrice"
                    label="Mức giá *"
                    type="text"
                    variant="outlined"
                    density="compact"
                    suffix="VNĐ/giờ"
                    :rules="rules.pricePerHour"
                    @input="handlePriceInput"
                  />
                </v-col>
              </v-row>

              <v-text-field
                v-model="formData.address"
                label="Địa chỉ cụ thể *"
                placeholder="Số nhà, tên đường, phường/xã"
                variant="outlined"
                density="compact"
                class="mb-2"
                :rules="rules.address"
              ></v-text-field>
            </div>

            <div>
              <div class="text-caption font-weight-bold mb-1 text-grey-darken-2">
                Hình ảnh bãi đỗ xe (Tối đa 3 ảnh) *
              </div>
              <input
                ref="fileInputRef"
                type="file"
                accept="image/*"
                multiple
                class="d-none"
                @change="handleImageSelect"
              />

              <div class="d-flex flex-wrap gap-3 align-center">
                <div
                  v-for="(img, idx) in previewUrls"
                  :key="idx"
                  class="position-relative border rounded-lg overflow-hidden mr-2 mb-2"
                  style="width: 90px; height: 90px"
                >
                  <v-img :src="img" cover height="100%" width="100%"></v-img>
                  <v-btn
                    icon="mdi-close"
                    size="x-small"
                    color="error"
                    variant="flat"
                    class="position-absolute"
                    style="top: 2px; right: 2px; width: 20px; height: 20px"
                    @click="removeImage(idx)"
                  ></v-btn>
                </div>

                <v-card
                  v-if="previewUrls.length < 3"
                  variant="flat"
                  class="d-flex flex-column align-center justify-center cursor-pointer rounded-lg mb-2"
                  style="width: 90px; height: 90px; border: 2px dashed #ccc"
                  @click="triggerFileInput"
                >
                  <v-icon icon="mdi-camera-plus-outline" color="primary" size="24"></v-icon>
                  <span class="text-caption text-grey mt-1">Thêm ảnh</span>
                </v-card>
              </div>
              <div v-if="imageError" class="text-caption text-error mt-1">{{ imageError }}</div>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="5" class="d-flex flex-column">
          <v-card
            variant="outlined"
            class="pa-4 bg-white rounded-lg flex-grow-1 d-flex flex-column"
          >
            <div
              class="text-subtitle-1 font-weight-bold mb-2 text-primary d-flex align-center justify-space-between"
            >
              <span>
                <v-icon icon="mdi-map-marker-outline" class="mr-1"></v-icon>
                Vị trí trên bản đồ
              </span>
            </div>

            <v-autocomplete
              v-model="selectedSearchResult"
              v-model:search="searchQuery"
              :items="searchSuggestions"
              :loading="isSearching"
              item-title="display_name"
              item-value="place_id"
              placeholder="Nhập địa chỉ..."
              variant="outlined"
              density="compact"
              append-inner-icon="mdi-magnify"
              class="mb-2"
              hide-details
              no-data-text="Không tìm thấy địa điểm phù hợp"
              return-object
              clearable
              :custom-filter="() => true"
              @update:model-value="onSelectLocation"
            >
              <template #item="{ props, item }">
                <v-list-item v-bind="props" :title="item.raw.display_name">
                  <template #prepend>
                    <v-icon icon="mdi-map-marker-outline" color="primary" class="mr-2"></v-icon>
                  </template>
                </v-list-item>
              </template>
            </v-autocomplete>

            <div
              id="leaflet-map"
              class="map-container flex-grow-1 border rounded-lg mb-3"
              style="min-height: 220px"
            ></div>

            <!-- Thêm rules validate cho Kinh/Vĩ độ -->
            <v-row density="compact">
              <v-col cols="6">
                <v-text-field
                  v-model.number="formData.latitude"
                  label="Vĩ độ (Latitude) *"
                  type="number"
                  step="any"
                  variant="outlined"
                  density="compact"
                  :rules="rules.coordinate"
                  @change="handleManualCoordinateChange"
                ></v-text-field>
              </v-col>
              <v-col cols="6">
                <v-text-field
                  v-model.number="formData.longitude"
                  label="Kinh độ (Longitude) *"
                  type="number"
                  step="any"
                  variant="outlined"
                  density="compact"
                  :rules="rules.coordinate"
                  @change="handleManualCoordinateChange"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>
    </v-form>
  </v-container>
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';
  import L from 'leaflet';
  import 'leaflet/dist/leaflet.css';
  import ParkingLotApi from '@/api/parking-lot-api.ts';
  import { useToastStore } from '@/store/toast.js';
  import router from '@/router';
  import pages from '@/router/pages.ts';

  const toastStore = useToastStore();

  type NullableNumber = number | null | undefined;
  const FALLBACK_LAT = 21.02851;
  const FALLBACK_LNG = 105.8542;

  const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null);
  const fileInputRef = ref<HTMLInputElement | null>(null);
  const isFormValid = ref(false);

  const previewUrls = ref<string[]>([]);
  const imageError = ref('');

  const searchQuery = ref('');
  const selectedSearchResult = ref<any>(null);
  const searchSuggestions = ref<any[]>([]);
  const isSearching = ref(false);
  const formattedPrice = ref('');
  let searchDebounceTimer: any = null;

  const rules = {
    name: [(v: string) => !!v?.trim() || 'Vui lòng nhập tên bãi đỗ xe'],
    totalSlots: [
      (v: NullableNumber) =>
        (v !== null && v !== undefined && String(v) !== '') || 'Vui lòng nhập số chỗ đỗ',
      (v: number) => v > 0 || 'Số chỗ đỗ phải lớn me hơn 0',
    ],
    pricePerHour: [
      () => {
        const val = formData.pricePerHour;
        if (val === null || val === undefined) return 'Vui lòng nhập mức giá';
        if (val < 0) return 'Mức giá không hợp lệ';
        return true;
      },
    ],
    address: [(v: string) => !!v?.trim() || 'Vui lòng nhập địa chỉ cụ thể'],
    coordinate: [
      (v: NullableNumber) =>
        (v !== null && v !== undefined && String(v) !== '') || 'Tọa độ không được để trống',
    ],
  };

  watch(searchQuery, (newQuery) => {
    if (!newQuery || newQuery.trim().length < 2) {
      searchSuggestions.value = [];
      return;
    }

    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      fetchLocationSuggestions(newQuery);
    }, 350);
  });

  const formData = reactive<{
    name: string;
    totalSlots: number | null;
    pricePerHour: number | null;
    address: string;
    images: File[];
    latitude: number;
    longitude: number;
  }>({
    name: '',
    totalSlots: null,
    pricePerHour: null,
    address: '',
    images: [],
    latitude: FALLBACK_LAT,
    longitude: FALLBACK_LNG,
  });

  const triggerFileInput = () => {
    fileInputRef.value?.click();
  };

  const handleImageSelect = (event: Event) => {
    const target = event.target as HTMLInputElement;
    if (!target.files) return;

    const files = Array.from(target.files);
    if (formData.images.length + files.length > 3) {
      imageError.value = 'Chỉ được chọn tối đa 3 ảnh';
      return;
    }

    imageError.value = '';
    files.forEach((file) => {
      formData.images.push(file);
      previewUrls.value.push(URL.createObjectURL(file));
    });

    target.value = '';
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(previewUrls.value[index]);
    formData.images.splice(index, 1);
    previewUrls.value.splice(index, 1);
    if (formData.images.length === 0) {
      imageError.value = 'Vui lòng tải lên ít nhất 1 ảnh';
    } else {
      imageError.value = '';
    }
  };

  let map: L.Map | null = null;
  let marker: L.Marker | null = null;

  onMounted(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    map = L.map('leaflet-map', {
      zoomControl: true,
    }).setView([formData.latitude, formData.longitude], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map);

    marker = L.marker([formData.latitude, formData.longitude], { draggable: true }).addTo(map);

    marker.on('dragend', (event) => {
      const position = event.target.getLatLng();
      updateCoordinates(position.lat, position.lng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      if (marker) {
        marker.setLatLng([lat, lng]);
      }
      updateCoordinates(lat, lng);
    });
    setCurrentLocation();
  });

  onUnmounted(() => {
    if (map) {
      map.remove();
    }
  });

  const updateCoordinates = (lat: number, lng: number) => {
    formData.latitude = Number(lat.toFixed(6));
    formData.longitude = Number(lng.toFixed(6));
  };

  const handleManualCoordinateChange = () => {
    const lat = Number(formData.latitude);
    const lng = Number(formData.longitude);

    if (!isNaN(lat) && !isNaN(lng) && map && marker) {
      marker.setLatLng([lat, lng]);
      map.panTo([lat, lng]);
    }
  };

  const handleSubmit = async () => {
    if (formData.images.length === 0) {
      imageError.value = 'Vui lòng tải lên ít nhất 1 ảnh';
    } else {
      imageError.value = '';
    }

    if (formRef.value) {
      const { valid } = await formRef.value.validate();

      if (valid && formData.images.length > 0) {
        const payload = new FormData();
        payload.append('name', formData.name);
        payload.append('totalSlots', String(formData.totalSlots));
        payload.append('pricePerHour', String(formData.pricePerHour));
        payload.append('address', formData.address);
        payload.append('latitude', String(formData.latitude));
        payload.append('longitude', String(formData.longitude));

        formData.images.forEach((file) => {
          payload.append('images', file);
        });

        try {
          await ParkingLotApi.create(payload);
          toastStore.triggerToast('Đăng ký thành công! Chờ quản trị viên phê duyệt', 'success');
          await router.push(pages.ownerParkingLot.path);
        } catch (error) {
          toastStore.triggerToast(error, 'error');
        }
      }
    }
  };

  const fetchLocationSuggestions = async (query: string) => {
    isSearching.value = true;
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.append('format', 'json');
      url.searchParams.append('q', query);
      url.searchParams.append('countrycodes', 'vn');
      url.searchParams.append('limit', '7');
      url.searchParams.append('addressdetails', '1');

      const res = await fetch(url.toString(), {
        headers: {
          'Accept-Language': 'vi,en;q=0.9',
        },
      });

      const data = await res.json();
      searchSuggestions.value = data || [];
    } catch (error) {
      console.error('Lỗi tìm kiếm vị trí:', error);
    } finally {
      isSearching.value = false;
    }
  };

  const onSelectLocation = (locationItem: any) => {
    if (!locationItem || typeof locationItem !== 'object') return;

    const lat = parseFloat(locationItem.lat);
    const lon = parseFloat(locationItem.lon);
    formData.address = locationItem.display_name;
    if (map && marker) {
      map.flyTo([lat, lon], 16, { duration: 1.2 });
      marker.setLatLng([lat, lon]);
      updateCoordinates(lat, lon);
    }
  };

  const setCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude.toFixed(6));
          const lng = Number(position.coords.longitude.toFixed(6));

          formData.latitude = lat;
          formData.longitude = lng;

          if (map && marker) {
            map.setView([lat, lng], 15);
            marker.setLatLng([lat, lng]);
          }
        },
        (error) => {
          console.warn('Không thể lấy vị trí hiện tại (Dùng vị trí mặc định):', error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        },
      );
    }
  };

  const formatCurrency = (val: number | null | undefined): string => {
    if (val === null || val === undefined || isNaN(val)) return '';
    return new Intl.NumberFormat('vi-VN').format(val);
  };

  const handlePriceInput = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const rawValue = input.value.replace(/\D/g, '');

    if (rawValue === '') {
      formData.pricePerHour = null;
      formattedPrice.value = '';
      return;
    }

    const numericValue = parseInt(rawValue, 10);
    formData.pricePerHour = numericValue;
    formattedPrice.value = formatCurrency(numericValue);
  };
</script>

<style scoped>
  .map-container {
    z-index: 1;
  }

  :deep(.leaflet-control-zoom) {
    border: none !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15) !important;
  }

  :deep(.leaflet-control-zoom a) {
    border-radius: 6px !important;
    width: 30px !important;
    height: 30px !important;
    line-height: 30px !important;
    color: #333 !important;
  }

  .cursor-pointer {
    cursor: pointer;
  }
</style>