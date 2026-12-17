<script setup>
import { computed } from 'vue';

const props = defineProps({ note: { type: Object, required: true }, active: Boolean });

// Each note gets one of these purple-family accents, picked from its id so it never changes.
const ACCENTS = [
  ['#7c3aed', '#a78bfa'],
  ['#9333ea', '#e879f9'],
  ['#6d28d9', '#818cf8'],
  ['#a21caf', '#f0abfc'],
  ['#5b21b6', '#c4b5fd'],
];
const accent = computed(() => {
  const [from, to] = ACCENTS[props.note.id % ACCENTS.length];
  return { '--accent-from': from, '--accent-to': to };
});
const emit = defineEmits(['edit', 'delete']);

// SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"; turn it into a local, readable date.
const updated = computed(() => {
  const d = new Date(props.note.updated_at.replace(' ', 'T') + 'Z');
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
});
</script>

<template>
  <article class="note card" :class="{ active }" :style="accent">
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