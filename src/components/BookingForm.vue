<template>
  <form @submit.prevent="handleSubmit" class="space-y-6" :style="{ maxWidth: '800px', margin: '0 auto' }">
    <div :style="{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-lg)' }">
      <div class="bikes-grid">
         <h3 class="section-title">1. Choose Your Bike</h3>
         <div :style="{ display: 'grid', gap: 'var(--spacing-md)' }">
           <div
             v-for="b in bikes"
             :key="b.id"
             @click="selectedBike = b.id"
             :style="{
               padding: 'var(--spacing-md)',
               border: `2px solid ${selectedBike === b.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
               borderRadius: 'var(--radius-md)',
               cursor: 'pointer',
               backgroundColor: selectedBike === b.id ? 'rgba(26, 77, 46, 0.05)' : 'white',
               display: 'flex',
               justifyContent: 'space-between',
               alignItems: 'center'
             }"
           >
             <div>
               <strong>{{ b.model }}</strong>
               <div :style="{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }">IDR {{ b.pricePerDay.toLocaleString() }}/day</div>
             </div>
             <span v-if="selectedBike === b.id" :style="{ color: 'var(--color-primary)' }">✓</span>
           </div>
         </div>
      </div>

      <div class="form-details">
        <h3 class="section-title">2. Rental Details</h3>
        <Card>
          <Input label="Check-in Date" type="date" v-model="startDate" required />
          <Input label="Check-out Date" type="date" v-model="endDate" required />

          <h3 class="section-title" :style="{ marginTop: 'var(--spacing-lg)' }">3. Your Information</h3>
          <Input label="Full Name" v-model="userName" placeholder="John Doe" required />
          <Input label="WhatsApp / Contact" v-model="userContact" placeholder="+62 812..." required />

          <h3 class="section-title" :style="{ marginTop: 'var(--spacing-lg)' }">4. Verification</h3>
          <div :style="{ marginBottom: 'var(--spacing-md)' }">
            <label :style="{ display: 'block', marginBottom: '8px', fontWeight: '500' }">Upload ID Card / Passport</label>
            <input type="file" ref="fileInput" required :style="{ width: '100%', padding: '8px', border: '1px solid var(--color-border)', borderRadius: '4px' }" />
          </div>

          <div v-if="totalCost > 0" :style="{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)' }">
            <div :style="{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }">
              <span>Duration:</span>
              <b>{{ days }} Days</b>
            </div>
            <div :style="{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', color: 'var(--color-primary)' }">
              <span>Total:</span>
              <b>IDR {{ totalCost.toLocaleString() }}</b>
            </div>
          </div>

          <Button type="submit" fullWidth size="lg" :style="{ marginTop: 'var(--spacing-lg)' }" :disabled="!selectedBike || !startDate || !endDate || isSubmitting">
            {{ isSubmitting ? 'Booking...' : 'Confirm Booking' }}
          </Button>
        </Card>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Button from './ui/Button.vue'
import Input from './ui/Input.vue'
import Card from './ui/Card.vue'

interface Bike {
  id: string
  model: string
  pricePerDay: number
  imageUrl: string | null
}

const props = defineProps<{ bikes: Bike[] }>()
const router = useRouter()

const selectedBike = ref('')
const startDate = ref('')
const endDate = ref('')
const userName = ref('')
const userContact = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
const isSubmitting = ref(false)

const bike = computed(() => props.bikes.find(b => b.id === selectedBike.value))
const days = computed(() => startDate.value && endDate.value ? Math.ceil((new Date(endDate.value).getTime() - new Date(startDate.value).getTime()) / (1000 * 60 * 60 * 24)) : 0)
const totalCost = computed(() => bike.value && days.value > 0 ? days.value * bike.value.pricePerDay : 0)

const handleSubmit = async () => {
  if (!selectedBike.value || !startDate.value || !endDate.value) return

  isSubmitting.value = true
  const formData = new FormData()
  formData.append('bikeId', selectedBike.value)
  formData.append('userName', userName.value)
  formData.append('userContact', userContact.value)
  formData.append('startDate', startDate.value)
  formData.append('endDate', endDate.value)
  formData.append('totalCost', totalCost.value.toString())

  if (fileInput.value?.files?.[0]) {
    formData.append('document', fileInput.value.files[0])
  }

  try {
    await $fetch('/api/rental', {
      method: 'POST',
      body: formData
    })

    // Redirect or show success
    router.push('/dashboard')
  } catch (e) {
    alert('Booking failed. Please try again.')
    console.error(e)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.section-title {
  font-family: var(--font-family-serif);
  font-size: 1.5rem;
  margin-bottom: var(--spacing-md);
  color: var(--color-primary);
}
</style>
