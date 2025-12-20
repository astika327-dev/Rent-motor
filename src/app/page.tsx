import { Navbar } from '@/components/Navbar';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function Home() {
  return (
    <main>
      <Navbar />
      
      {/* Hero Section */}
      <section style={{ 
        position: 'relative',
        height: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white'
      }}>
        <div className="container">
          <h1 className="text-serif" style={{ fontSize: '4rem', marginBottom: 'var(--spacing-md)', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
            Explore Bali Freedom
          </h1>
          <p style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-xl)', maxWidth: '600px', margin: '0 auto var(--spacing-xl)' }}>
            Premium motorbike rental with seamless automated booking.
          </p>
          <Link href="/booking">
            <Button size="lg" style={{ fontSize: '1.25rem', padding: '16px 32px' }}>
              Start Your Journey
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container" style={{ padding: 'var(--spacing-2xl) 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-xl)' }}>
          <h2 className="text-serif" style={{ fontSize: '2.5rem', color: 'var(--color-primary)' }}>Why Choose Us</h2>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-xl)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-sm)' }}>⚡</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-sm)' }}>Instant Booking</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>Book your bike in under 2 minutes with our automated system.</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-sm)' }}>🛵</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-sm)' }}>Premium Fleet</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>Well-maintained NMAX, PCX, and Vespas ready for your adventure.</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-sm)' }}>🛡️</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-sm)' }}>Secure & Safe</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>Full insurance coverage and sanitized helmets included.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
