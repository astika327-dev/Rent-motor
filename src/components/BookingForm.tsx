'use client'

import { useState } from 'react'
import { createRental } from '@/lib/actions'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Card } from './ui/Card'

// Define the Bike type here since we can't easily import from Prisma on client without generates
interface Bike {
  id: string
  model: string
  pricePerDay: number
  imageUrl: string | null
}

export default function BookingForm({ bikes }: { bikes: Bike[] }) {
  const [selectedBike, setSelectedBike] = useState<string>('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const bike = bikes.find(b => b.id === selectedBike)
  const days = startDate && endDate ? Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) : 0
  const totalCost = bike && days > 0 ? days * bike.pricePerDay : 0

  return (
    <form action={createRental} className="space-y-6" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-lg)' }}>
        <div className="bikes-grid">
           <h3 className="section-title">1. Choose Your Bike</h3>
           <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
             {bikes.map((b) => (
               <div 
                 key={b.id} 
                 onClick={() => setSelectedBike(b.id)}
                 style={{ 
                   padding: 'var(--spacing-md)', 
                   border: `2px solid ${selectedBike === b.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                   borderRadius: 'var(--radius-md)',
                   cursor: 'pointer',
                   backgroundColor: selectedBike === b.id ? 'rgba(26, 77, 46, 0.05)' : 'white',
                   display: 'flex',
                   justifyContent: 'space-between',
                   alignItems: 'center'
                 }}
               >
                 <div>
                   <strong>{b.model}</strong>
                   <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>IDR {b.pricePerDay.toLocaleString()}/day</div>
                 </div>
                 {selectedBike === b.id && <span style={{ color: 'var(--color-primary)' }}>✓</span>}
               </div>
             ))}
           </div>
           <input type="hidden" name="bikeId" value={selectedBike} />
           <input type="hidden" name="totalCost" value={totalCost} />
        </div>

        <div className="form-details">
          <h3 className="section-title">2. Rental Details</h3>
          <Card>
            <Input label="Check-in Date" name="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
            <Input label="Check-out Date" name="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
            
            <h3 className="section-title" style={{ marginTop: 'var(--spacing-lg)' }}>3. Your Information</h3>
            <Input label="Full Name" name="userName" placeholder="John Doe" required />
            <Input label="WhatsApp / Contact" name="userContact" placeholder="+62 812..." required />
            
            <h3 className="section-title" style={{ marginTop: 'var(--spacing-lg)' }}>4. Verification</h3>
            <div style={{ marginBottom: 'var(--spacing-md)' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Upload ID Card / Passport</label>
              <input type="file" name="document" required style={{ width: '100%', padding: '8px', border: '1px solid var(--color-border)', borderRadius: '4px' }} />
            </div>

            {totalCost > 0 && (
              <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', backgroundColor: 'var(--color-background)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Duration:</span>
                  <b>{days} Days</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', color: 'var(--color-primary)' }}>
                  <span>Total:</span>
                  <b>IDR {totalCost.toLocaleString()}</b>
                </div>
              </div>
            )}

            <Button type="submit" fullWidth size="lg" style={{ marginTop: 'var(--spacing-lg)' }} disabled={!selectedBike || !startDate || !endDate}>
              Confirm Booking
            </Button>
          </Card>
        </div>
      </div>
      <style jsx>{`
        .section-title {
          font-family: var(--font-family-serif);
          font-size: 1.5rem;
          margin-bottom: var(--spacing-md);
          color: var(--color-primary);
        }
      `}</style>
    </form>
  )
}
