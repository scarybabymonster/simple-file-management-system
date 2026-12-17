<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
  note: { type: Object, default: null }, // null means "create", an object means "edit"
  saving: Boolean,
});
const emit = defineEmits(['save', 'cancel']);

const title = ref('');
const content = ref('');

// Fill the form when a note is picked for editing, clear it otherwise.
watch(
  () => props.note,
  (n) => {
    title.value = n ? n.title : '';
    content.value = n ? n.content : '';
  },
  { immediate: true }
);

const isEditing = computed(() => props.note !== null);
const canSave = computed(() => title.value.trim().length > 0 && !props.saving);

function submit() {
  if (!canSave.value) return;
  emit('save', { title: title.value.trim(), content: content.value.trim() });
}
</script>

<template>
  <form class="form card" @submit.prevent="submit">
    <h2>{{ isEditing ? 'Edit note' : 'New note' }}</h2>

    <label for="title">Title <span class="counter">{{ title.length }}/120</span></label>
    <input id="title" v-model="title" maxlength="120" placeholder="e.g. Project ideas" autocomplete="off" />

    <label for="content">Content <span class="counter">{{ content.length }}/10000</span></label>
    <textarea id="content" v-model="content" rows="6" maxlength="10000" placeholder="Write your note here..." />

    <div class="actions">
      <button type="submit" class="btn primary" :disabled="!canSave">
        {{ saving ? 'Saving...' : isEditing ? 'Update note' : 'Add note' }}
      </button>
      <button v-if="isEditing" type="button" class="btn ghost" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>