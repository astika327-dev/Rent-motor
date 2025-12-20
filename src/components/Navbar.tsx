import Link from 'next/link';

export const Navbar = () => {
  return (
    <nav style={{ 
      backgroundColor: 'var(--color-surface)', 
      borderBottom: '1px solid var(--color-border)',
      padding: 'var(--spacing-md) 0',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ fontSize: '1.5rem', fontFamily: 'var(--font-family-serif)', fontWeight: 'bold', color: 'var(--color-primary)' }}>
          BaliRide
        </Link>
        <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
          <Link href="/booking" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Book a Bike
          </Link>
          <Link href="/dashboard" className="btn" style={{ backgroundColor: 'transparent', color: 'var(--color-text-main)' }}>
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
};
