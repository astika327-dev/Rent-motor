// Middleware untuk proteksi admin dashboard
export default defineNuxtRouteMiddleware((to, from) => {
  // Cek apakah user sudah login (menggunakan cookie atau localStorage)
  const isAuthenticated = useCookie('admin_token')
  
  if (!isAuthenticated.value) {
    // Redirect ke halaman login jika belum login
    return navigateTo('/login')
  }
})
