<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { notesApi } from './api';
import NoteForm from './components/NoteForm.vue';
import NoteCard from './components/NoteCard.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';

const notes = ref([]);
const loading = ref(true);
const saving = ref(false);
const deleting = ref(false);
const error = ref('');
const search = ref('');
const sortBy = ref('updated'); // 'updated' | 'oldest' | 'title'
const editing = ref(null); // the note being edited, or null
const toDelete = ref(null); // the note waiting for delete confirmation
const formKey = ref(0); // changing this remounts the form, which clears it

// Small pop-up message shown after an action succeeds.
const toast = ref('');
let toastTimer = null;
function showToast(message) {
  toast.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = ''), 2500);
}

// Light or dark theme, remembered between visits (storage can fail, so it is wrapped in try/catch).
function initialTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
const theme = ref(initialTheme());
watch(
  theme,
  (value) => {
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('theme', value);
    } catch {
      /* ignore */
    }
  },
  { immediate: true }
);
const toggleTheme = () => (theme.value = theme.value === 'dark' ? 'light' : 'dark');

// Search first, then sort a copy so the original list is never changed.
const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = q
    ? notes.value.filter(
        (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
      )
    : [...notes.value];

  if (sortBy.value === 'title') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy.value === 'oldest') {
    list.sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id);
  } else {
    list.sort((a, b) => b.updated_at.localeCompare(a.updated_at) || b.id - a.id);
  }
  return list;
});

async function load() {
  try {
    notes.value = await notesApi.list();
    error.value = '';
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function save(data) {
  saving.value = true;
  try {
    if (editing.value) {
      await notesApi.update(editing.value.id, data);
      editing.value = null;
      showToast('Note updated');
    } else {
      await notesApi.create(data);
      formKey.value++; // clear the form after a successful create
      showToast('Note added');
    }
    error.value = '';
    await load();
  } catch (e) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}

function startEdit(note) {
  editing.value = note;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function confirmDelete() {
  deleting.value = true;
  try {
    await notesApi.remove(toDelete.value.id);
    if (editing.value?.id === toDelete.value.id) editing.value = null;
    toDelete.value = null;
    error.value = '';
    showToast('Note deleted');
    await load();
  } catch (e) {
    error.value = e.message;
    toDelete.value = null;
  } finally {
    deleting.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="page">
    <button class="theme-toggle" :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`" @click="toggleTheme">
      {{ theme === 'dark' ? '☀️' : '🌙' }}
    </button>

    <header class="hero">
      <div class="logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 3h11l3 3v15H5z" />
          <path d="M9 9h6M9 13h6M9 17h3" />
        </svg>
      </div>
      <h1>My Notes</h1>
      <p>Create, edit and organise your text notes.</p>
    </header>

    <main class="layout">
      <aside>
        <NoteForm :key="formKey" :note="editing" :saving="saving" @save="save" @cancel="editing = null" />
      </aside>

      <section>
        <div class="toolbar">
          <input v-model="search" class="search" placeholder="Search notes..." aria-label="Search notes" />
          <select v-model="sortBy" class="sort" aria-label="Sort notes">
            <option value="updated">Recently updated</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A to Z</option>
          </select>
          <span class="count">{{ visible.length }} {{ visible.length === 1 ? 'note' : 'notes' }}</span>
        </div>

        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="loading" class="hint">Loading notes...</p>

        <div v-else-if="!notes.length" class="empty-state">
          <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#a78bfa" />
                <stop offset="1" stop-color="#d946ef" />
              </linearGradient>
            </defs>
            <rect x="26" y="14" width="68" height="92" rx="12" fill="url(#g)" opacity="0.18" />
            <rect x="26" y="14" width="68" height="92" rx="12" fill="none" stroke="url(#g)" stroke-width="4" />
            <path d="M42 44h36M42 60h36M42 76h20" stroke="url(#g)" stroke-width="5" stroke-linecap="round" />
          </svg>
          <h2>No notes yet</h2>
          <p>Write your first note in the form and it will appear here.</p>
        </div>

        <p v-else-if="!visible.length" class="hint">No notes match your search.</p>

        <TransitionGroup name="list" tag="div" class="grid">
          <NoteCard
            v-for="n in visible"
            :key="n.id"
            :note="n"
            :active="editing?.id === n.id"
            @edit="startEdit"
            @delete="toDelete = $event"
          />
        </TransitionGroup>
      </section>
    </main>

    <Transition name="fade">
      <ConfirmDialog
        v-if="toDelete"
        title="Delete this note?"
        :message="`“${toDelete.title}” will be permanently deleted. This cannot be undone.`"
        :busy="deleting"
        @confirm="confirmDelete"
        @cancel="toDelete = null"
      />
    </Transition>

    <Transition name="toast">
      <div v-if="toast" class="toast" role="status">{{ toast }}</div>
    </Transition>
  </div>
</template>