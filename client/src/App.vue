<script setup>
import { ref, computed, onMounted } from 'vue';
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
const editing = ref(null); // the note being edited, or null
const toDelete = ref(null); // the note waiting for delete confirmation
const formKey = ref(0); // changing this remounts the form, which clears it

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return notes.value;
  return notes.value.filter(
    (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
  );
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
    } else {
      await notesApi.create(data);
      formKey.value++; // clear the form after a successful create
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
    <header class="hero">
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
          <span class="count">{{ filtered.length }} {{ filtered.length === 1 ? 'note' : 'notes' }}</span>
        </div>

        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="loading" class="hint">Loading notes...</p>
        <p v-else-if="!notes.length" class="hint">No notes yet. Add your first one on the left.</p>
        <p v-else-if="!filtered.length" class="hint">No notes match your search.</p>

        <TransitionGroup name="list" tag="div" class="grid">
          <NoteCard
            v-for="n in filtered"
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
  </div>
</template>