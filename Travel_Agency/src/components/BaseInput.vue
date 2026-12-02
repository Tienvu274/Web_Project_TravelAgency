<script setup>
import { useAttrs } from 'vue'
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
defineProps({
  id: { type: String, required: true },
  label: { type: String, default: '' },
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' },
  required: Boolean,
  disabled: Boolean,
})
const emit = defineEmits(['update:modelValue'])
function onInput(event) {
  const input = event.target
  emit(
    'update:modelValue',
    input.type === 'number' && input.value !== '' && Number.isFinite(input.valueAsNumber)
      ? input.valueAsNumber
      : input.value,
  )
}
</script>
<template>
  <div class="ui-field">
    <label v-if="label" :for="id">{{ label }}<span v-if="required"> *</span></label>
    <input
      v-bind="attrs"
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error ? `${id}-error` : attrs['aria-describedby']"
      @input="onInput"
    />
    <span v-if="error" :id="`${id}-error`" class="error">{{ error }}</span>
  </div>
</template>
<style scoped>
.ui-field {
  display: grid;
  gap: 5px;
}
label {
  font-size: 13px;
  font-weight: 600;
}
input {
  width: 100%;
  min-width: 0;
  padding: 11px 13px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}
input:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px var(--soft);
}
input::placeholder {
  color: var(--muted);
}
input[aria-invalid='true'] {
  border-color: var(--danger);
}
.error {
  color: var(--danger);
  font-size: 12px;
}
</style>
