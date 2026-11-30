<template>
  <section class="step">
    <h2>4. Payment</h2>
    <p class="info">
      Simulated payment: no money is charged. The card is checked (Luhn, expiry, CVC) but never
      stored, only its last 4 digits are kept. Test card: <code>4242 4242 4242 4242</code>.
    </p>

    <div class="field">
      <label for="card-holder">Cardholder name</label>
      <input
        id="card-holder"
        type="text"
        autocomplete="cc-name"
        :value="modelValue.holder"
        :class="{ invalid: errors.holder }"
        :aria-invalid="Boolean(errors.holder)"
        aria-describedby="card-holder-error"
        @input="set('holder', $event.target.value)"
      />
      <p v-if="errors.holder" id="card-holder-error" class="error">{{ errors.holder }}</p>
    </div>

    <div class="field">
      <label for="card-number">Card number</label>
      <input
        id="card-number"
        type="text"
        inputmode="numeric"
        autocomplete="cc-number"
        maxlength="23"
        placeholder="1234 5678 9012 3456"
        :value="modelValue.number"
        :class="{ invalid: errors.number }"
        :aria-invalid="Boolean(errors.number)"
        aria-describedby="card-number-error"
        @input="set('number', $event.target.value)"
      />
      <p v-if="errors.number" id="card-number-error" class="error">{{ errors.number }}</p>
    </div>

    <div class="row">
      <div class="field">
        <label for="card-expiry">Expiry (MM/YY)</label>
        <input
          id="card-expiry"
          type="text"
          inputmode="numeric"
          autocomplete="cc-exp"
          maxlength="5"
          placeholder="08/28"
          :value="modelValue.expiry"
          :class="{ invalid: errors.expiry }"
          :aria-invalid="Boolean(errors.expiry)"
          aria-describedby="card-expiry-error"
          @input="set('expiry', $event.target.value)"
        />
        <p v-if="errors.expiry" id="card-expiry-error" class="error">{{ errors.expiry }}</p>
      </div>
      <div class="field">
        <label for="card-cvc">CVC</label>
        <input
          id="card-cvc"
          type="password"
          inputmode="numeric"
          autocomplete="cc-csc"
          maxlength="4"
          :value="modelValue.cvc"
          :class="{ invalid: errors.cvc }"
          :aria-invalid="Boolean(errors.cvc)"
          aria-describedby="card-cvc-error"
          @input="set('cvc', $event.target.value)"
        />
        <p v-if="errors.cvc" id="card-cvc-error" class="error">{{ errors.cvc }}</p>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'StepPayment',
  props: {
    modelValue: { type: Object, required: true },
    errors: { type: Object, default: () => ({}) },
  },
  emits: ['update:modelValue'],
  methods: {
    set(field, value) {
      this.$emit('update:modelValue', { ...this.modelValue, [field]: value })
    },
  },
}
</script>

<style scoped>
@import './booking.css';
.info {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-left: 4px solid var(--primary);
  border-radius: 8px;
  background: var(--bg);
  font-size: 14px;
}
.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 160px));
  gap: 16px;
}
input[type='password'] {
  padding: 9px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 15px;
  background: var(--surface);
  color: var(--text);
}
input[type='password'].invalid {
  border-color: var(--danger);
}
</style>
