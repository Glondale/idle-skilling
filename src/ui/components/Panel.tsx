import type { PropsWithChildren } from 'react'

interface PanelProps extends PropsWithChildren {
  title: string
  subtitle?: string
}

const Panel = ({ title, subtitle, children }: PanelProps) => (
  <section className="panel">
    <header className="panel-header">
      <h2>{title}</h2>
      {subtitle ? <p>{subtitle}</p> : null}
    </header>
    <div className="panel-body">{children}</div>
  </section>
)

export default Panel
