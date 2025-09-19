const highlights = [
  {
    label: 'Borrowed items',
    value: '12',
    detail: '3 returns scheduled for this week',
  },
  {
    label: 'Active reservations',
    value: '5',
    detail: 'You will be notified as soon as each item is available',
  },
  {
    label: 'Average reading time',
    value: '6h 40m',
    detail: 'Based on your last four completed titles',
  },
]

const quickReads = [
  {
    title: 'The Midnight Library',
    meta: ['Fiction', 'Available now'],
    description: 'Explore alternate realities in a story about choices and second chances.',
  },
  {
    title: 'Cataloging Fundamentals',
    meta: ['Guide', 'PDF'],
    description: 'Improve personal organization with insights from library science experts.',
  },
  {
    title: 'Documentary: Living Archives',
    meta: ['Video', '60 minutes'],
    description: 'Discover innovative libraries using technology to preserve local memories.',
  },
]

export function ReaderHome() {
  return (
    <div className="page-shell" data-page="reader">
      <header className="page-hero page-hero--accent">
        <span className="badge badge--ghost">Reader</span>
        <h1 className="page-hero__title">Welcome back to your digital library</h1>
        <p className="page-hero__subtitle">
          Pick up where you left off, keep an eye on reservations, and discover new stories curated for you.
        </p>

        <div className="page-hero__actions">
          <a className="button button--primary" href="#explore">
            Explore catalog
          </a>
          <a className="button button--secondary" href="#agendados">
            View scheduled items
          </a>
        </div>
      </header>

      <section className="section" id="explore">
        <div className="section__heading">
          <h2 className="section__title">Your progress</h2>
          <span className="small-text">Updated 2 hours ago</span>
        </div>

        <div className="summary-card-grid">
          {highlights.map((item) => (
            <article key={item.label} className="summary-card">
              <span className="summary-card__label">{item.label}</span>
              <span className="summary-card__value">{item.value}</span>
              <p className="summary-card__detail">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="agendados">
        <div className="section__heading">
          <h2 className="section__title">Ready to read</h2>
          <a className="button button--secondary" href="#">
            View full list
          </a>
        </div>

        <ul className="items-list">
          {quickReads.map((item) => (
            <li key={item.title} className="list-card">
              <h3 className="list-card__title">{item.title}</h3>
              <div className="list-card__meta">
                {item.meta.map((meta) => (
                  <span key={meta}>{meta}</span>
                ))}
              </div>
              <p className="list-card__description">{item.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
