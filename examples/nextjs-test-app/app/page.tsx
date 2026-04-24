import Link from 'next/link';

export default function HomePage() {
  return (
    <main
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '80px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
      }}
    >
      <header style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '4px 10px',
            background: '#111111',
            color: '#ffffff',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
            alignSelf: 'flex-start',
          }}
        >
          dev tool
        </span>
        <h1 style={{ fontSize: 40, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>
          0inspector test app
        </h1>
        <p style={{ color: '#6b7280', margin: 0, fontSize: 16 }}>
          Hover or click any element below to copy an AI-ready prompt.
        </p>
      </header>

      <section
        style={{
          background: '#ffffff',
          border: '1px solid #e5e5e5',
          borderRadius: 16,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Card example</h2>
        <p style={{ margin: 0, color: '#6b7280' }}>
          A simple card with a button. Click the button with the inspector active to
          capture it.
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="button"
            style={{
              background: '#111111',
              color: '#ffffff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Primary action
          </button>
          <button
            type="button"
            style={{
              background: '#ffffff',
              color: '#111111',
              border: '1px solid #e5e5e5',
              padding: '10px 18px',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Secondary
          </button>
        </div>
      </section>

      <nav style={{ display: 'flex', gap: 12 }}>
        <Link
          href="/dashboard"
          style={{
            padding: '10px 16px',
            borderRadius: 10,
            border: '1px solid #e5e5e5',
            background: '#ffffff',
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Go to dashboard →
        </Link>
      </nav>
    </main>
  );
}
