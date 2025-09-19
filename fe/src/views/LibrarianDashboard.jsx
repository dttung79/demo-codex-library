const stats = [
  {
    label: 'Active loans',
    value: '248',
    detail: '↑ 12% vs. last month',
  },
  {
    label: 'Pending reservations',
    value: '34',
    detail: '15 require manual approval',
  },
  {
    label: 'Overdue items',
    value: '9',
    detail: 'Send reminders before Friday',
  },
  {
    label: 'Reader satisfaction',
    value: '96%',
    detail: 'Based on 128 reviews this month',
  },
]

const followUps = [
  {
    title: 'Review new acquisitions',
    meta: ['Fantasy collection', 'Reader requests'],
    description: 'Three high-demand titles are waiting on vendor quotes.',
  },
  {
    title: 'Analyse circulation reports',
    meta: ['Analytics', 'CSV export'],
    description: 'Compare campus indicators before the weekly leadership meeting.',
  },
  {
    title: 'Update digital showcase',
    meta: ['Featured landing', 'Quarterly refresh'],
    description: 'Refresh the public layout with March thematic collections.',
  },
]

export function LibrarianDashboard() {
  return (
    <div className="page-shell" data-page="librarian">
      <header className="page-hero">
        <span className="badge badge--brand">Librarian</span>
        <h1 className="page-hero__title">Library operations in a single dashboard</h1>
        <p className="page-hero__subtitle">
          Track circulation, resolve requests, and anticipate community needs in real time.
        </p>
        <div className="page-hero__actions">
          <a className="button button--primary" href="#resumo">
            Generate daily report
          </a>
          <a className="button button--secondary" href="#tarefas">
            Review tasks
          </a>
        </div>
      </header>

      <section className="section" id="resumo">
        <div className="section__heading">
          <h2 className="section__title">Key indicators</h2>
          <span className="small-text">Synced 12 minutes ago</span>
        </div>

        <div className="summary-card-grid">
          {stats.map((item) => (
            <article key={item.label} className="summary-card">
              <span className="summary-card__label">{item.label}</span>
              <span className="summary-card__value">{item.value}</span>
              <p className="summary-card__detail">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="tarefas">
        <div className="section__heading">
          <h2 className="section__title">Next actions</h2>
          <a className="button button--secondary" href="#">
            Create new task
          </a>
        </div>

        <ul className="items-list">
          {followUps.map((item) => (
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
