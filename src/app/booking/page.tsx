import { getAvailableBikes } from '@/lib/data'
import BookingForm from '@/components/BookingForm'
import { Navbar } from '@/components/Navbar'

export default async function BookingPage() {
  const bikes = await getAvailableBikes()

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingBottom: 'var(--spacing-2xl)' }}>
        <div style={{ textAlign: 'center', margin: 'var(--spacing-2xl) 0' }}>
          <h1 className="text-serif" style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }}>Book Your Ride</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>Select a bike and start your Bali adventure.</p>
        </div>
        
        <BookingForm bikes={bikes} />
      </main>
    </>
  )
}
