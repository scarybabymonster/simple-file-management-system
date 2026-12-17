<script setup>
import { onMounted, onUnmounted } from 'vue';

defineProps({ title: String, message: String, busy: Boolean });
const emit = defineEmits(['confirm', 'cancel']);

// Close with the Escape key.
const onKey = (e) => e.key === 'Escape' && emit('cancel');
onMounted(() => window.addEventListener('keydown', onKey));
onUnmounted(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <div class="overlay" @click.self="emit('cancel')">
    <div class="dialog card" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
      <h2 id="dlg-title">{{ title }}</h2>
      <p>{{ message }}</p>
      <div class="actions">
        <button class="btn danger solid" :disabled="busy" @click="emit('confirm')">
          {{ busy ? 'Deleting...' : 'Yes, delete' }}
        </button>
        <button class="btn ghost" :disabled="busy" @click="emit('cancel')">Keep it</button>
      </div>
    </div>
  </div>
</template>
