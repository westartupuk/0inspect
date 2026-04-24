import Link from 'next/link';

const stats = [
  { label: 'Users', value: '1,284' },
  { label: 'Revenue', value: '$24.9k' },
  { label: 'Signups', value: '312' },
];

export default function DashboardPage() {
  return (
    <main
      style={{
        maxWidth: 960,
        margin: '0 auto',
        padding: '80px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
      }}
    >
      <header style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Link href="/" style={{ color: '#6b7280', fontSize: 14 }}>
          ← Back
        </Link>
        <h1 style={{ fontSize: 36, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>
          Dashboard
        </h1>
      </header>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 16,
        }}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              borderRadius: 16,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span style={{ color: '#6b7280', fontSize: 13, fontWeight: 500 }}>
              {s.label}
            </span>
            <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.01em' }}>
              {s.value}
            </span>
          </div>
        ))}
      </section>
    </main>
  );
}
