<script setup>
import { ref, watch, onMounted } from 'vue'
const props = defineProps({
  modelValue: Boolean,
  wide: Boolean,
  title: { type: String, default: 'Confirmation' },
  titleId: { type: String, default: 'travelgo-dialog-title' },
})
const emit = defineEmits(['update:modelValue'])
const dialog = ref(null)
function sync() {
  if (!dialog.value) return
  if (props.modelValue && !dialog.value.open) dialog.value.showModal()
  else if (!props.modelValue && dialog.value.open) dialog.value.close()
}
function close() {
  emit('update:modelValue', false)
}
onMounted(sync)
watch(() => props.modelValue, sync, { flush: 'post' })
</script>
<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :class="{ wide }"
      :aria-labelledby="titleId"
      @cancel.prevent="close"
      @close="close"
      @click.self="close"
    >
      <div class="panel">
        <header>
          <h2 :id="titleId">{{ title }}</h2>
          <button type="button" aria-label="Close dialog" class="close" @click="close">×</button>
        </header>
        <slot />
        <footer v-if="$slots.footer"><slot name="footer" /></footer>
      </div>
    </dialog>
  </Teleport>
</template>
<style scoped>
dialog {
  width: min(460px, calc(100% - 32px));
  padding: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow);
}
dialog.wide {
  width: min(1050px, calc(100% - 32px));
}
dialog::backdrop {
  background: rgb(0 0 0 / 50%);
}
.panel {
  padding: 22px;
}
header {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 12px;
}
.close {
  background: transparent;
  border: 0;
  color: var(--text);
  font-size: 24px;
  line-height: 1;
  padding: 3px;
}
footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style>
