<script setup>
import { computed } from 'vue';

const props = defineProps({ note: { type: Object, required: true }, active: Boolean });
const emit = defineEmits(['edit', 'delete']);

// SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"; turn it into a local, readable date.
const updated = computed(() => {
  const d = new Date(props.note.updated_at.replace(' ', 'T') + 'Z');
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
});
</script>

<template>
  <article class="note card" :class="{ active }">
    <h3>{{ note.title }}</h3>
    <p v-if="note.content" class="body">{{ note.content }}</p>
    <p v-else class="body empty">No content</p>
    <footer>
      <span class="date">Updated {{ updated }}</span>
      <div class="actions">
        <button class="btn small" @click="emit('edit', note)">Edit</button>
        <button class="btn small danger" @click="emit('delete', note)">Delete</button>
      </div>
    </footer>
  </article>
</template>
