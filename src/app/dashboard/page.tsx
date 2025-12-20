import { returnBike } from '@/lib/actions'
import { getActiveRentals } from '@/lib/data'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Navbar } from '@/components/Navbar'

export default async function DashboardPage() {
  const rentals: Awaited<ReturnType<typeof getActiveRentals>> = await getActiveRentals()

  return (
    <>
      <Navbar />
      <main className="container" style={{ padding: 'var(--spacing-2xl) var(--spacing-md)' }}>
        <h1 className="text-serif" style={{ fontSize: '2rem', marginBottom: 'var(--spacing-xl)' }}>Admin Dashboard</h1>
        
        {rentals.length === 0 ? (
          <Card>
            <p style={{ color: 'var(--color-text-muted)' }}>No active rentals currently.</p>
          </Card>
        ) : (
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            {rentals.map((rental) => {
              const now = new Date().getTime()
              const timeLeft = new Date(rental.endDate).getTime() - now
              const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24))
              const isOverdue = daysLeft < 0

              return (
                <Card key={rental.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--spacing-md)' }}>
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--color-primary)' }}>{rental.bike.model}</div>
                    <div style={{ color: 'var(--color-text-muted)' }}>{rental.bike.plateNumber}</div>
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Renter</div>
                    <div>{rental.userName} ({rental.userContact})</div>
                  </div>

                  <div>
                     <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Return Due</div>
                     <div style={{ color: isOverdue ? 'var(--color-accent)' : 'inherit', fontWeight: isOverdue ? 'bold' : 'normal' }}>
                       {new Date(rental.endDate).toLocaleDateString()} ({isOverdue ? `Overdue by ${Math.abs(daysLeft)} days` : `${daysLeft} days left`})
                     </div>
                  </div>

                  <form action={async () => {
                    'use server'
                    await returnBike(rental.id, rental.bikeId)
                  }}>
                     <Button size="sm" variant="outline">Process Return</Button>
                  </form>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </>
  )
}
