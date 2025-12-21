<template>
  <main
    class="container"
    :style="{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background:
        'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
    }"
  >
    <Card :style="{ maxWidth: '400px', width: '100%' }">
      <div :style="{ textAlign: 'center', marginBottom: 'var(--spacing-xl)' }">
        <h1
          class="text-serif"
          :style="{
            fontSize: '2rem',
            marginBottom: 'var(--spacing-sm)',
            color: 'var(--color-primary)',
          }"
        >
          🔐 Admin Login
        </h1>
        <p :style="{ color: 'var(--color-text-muted)' }">
          Masukkan kredensial untuk mengakses dashboard
        </p>
      </div>

      <form @submit.prevent="handleLogin">
        <div
          v-if="error"
          :style="{
            padding: 'var(--spacing-sm)',
            marginBottom: 'var(--spacing-md)',
            background: '#fee2e2',
            color: '#dc2626',
            borderRadius: 'var(--radius-sm)',
            textAlign: 'center',
          }"
        >
          {{ error }}
        </div>

        <div :style="{ marginBottom: 'var(--spacing-md)' }">
          <label
            :style="{
              display: 'block',
              marginBottom: 'var(--spacing-xs)',
              fontWeight: '500',
            }"
          >
            Email
          </label>
          <Input
            v-model="email"
            type="email"
            placeholder="Masukkan email"
            required
          />
        </div>

        <div :style="{ marginBottom: 'var(--spacing-lg)' }">
          <label
            :style="{
              display: 'block',
              marginBottom: 'var(--spacing-xs)',
              fontWeight: '500',
            }"
          >
            Password
          </label>
          <Input
            v-model="password"
            type="password"
            placeholder="Masukkan password"
            required
          />
        </div>

        <Button
          type="submit"
          :fullWidth="true"
          :disabled="loading"
          :style="{ marginBottom: 'var(--spacing-md)' }"
        >
          {{ loading ? "Logging in..." : "Login" }}
        </Button>

        <div :style="{ textAlign: 'center' }">
          <NuxtLink
            to="/"
            :style="{ color: 'var(--color-primary)', textDecoration: 'none' }"
          >
            ← Kembali ke Home
          </NuxtLink>
        </div>
      </form>
    </Card>
  </main>
</template>

<script setup lang="ts">
import { ref } from "vue";
import Card from "~/components/ui/Card.vue";
import Input from "~/components/ui/Input.vue";
import Button from "~/components/ui/Button.vue";

const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

// Kredensial admin sederhana (di production, gunakan database)
const ADMIN_EMAIL = "baliwebdevelover@gmail.com";
const ADMIN_PASSWORD = "satan666";

const handleLogin = async () => {
  loading.value = true;
  error.value = "";

  // Simulasi delay network
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (email.value === ADMIN_EMAIL && password.value === ADMIN_PASSWORD) {
    // Set cookie untuk authentication
    const token = useCookie("admin_token", { maxAge: 60 * 60 * 24 }); // 24 jam
    token.value = "authenticated_" + Date.now();

    // Redirect ke dashboard
    navigateTo("/dashboard");
  } else {
    error.value = "Email atau password salah!";
  }

  loading.value = false;
};
</script>
