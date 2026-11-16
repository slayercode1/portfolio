import { SectionHeading } from '@/components/ui/section-heading'

interface Service {
  description: string
  key: string
  tags: string[]
  title: string
}

interface ProcessStep {
  description: string
  key: string
  title: string
}

interface ServicesData {
  description: string
  items: Service[]
  pricing: string
  process: ProcessStep[]
  processTitle: string
  title: string
}

interface ServicesSectionProps {
  data: ServicesData
}

export function ServicesSection({ data }: ServicesSectionProps) {
  return (
    <section id="services" className="py-16 sm:py-24">
      <div className="section-shell">
        <SectionHeading index="01 · Services" title={data.title} description={data.description} />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {data.items.map((service) => (
            <li key={service.key} className="flex flex-col rounded-2xl border border-border/70 bg-surface/40 p-6 sm:p-7">
              <h3 className="text-xl font-semibold tracking-[-0.03em] text-foreground">{service.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-7 text-muted-foreground">{service.description}</p>
              <ul className="mt-auto flex flex-wrap gap-2 pt-5" aria-label={`Compétences : ${service.title}`}>
                {service.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-border/80 px-2.5 py-1 text-[0.6875rem] font-medium text-muted-foreground">
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="mt-14">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {data.processTitle}
          </h3>
          <ol className="mt-5 grid gap-x-8 gap-y-6 border-t border-border/70 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.process.map((step, index) => (
              <li key={step.key}>
                <p className="font-mono text-xs font-semibold text-highlight" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
                <p className="mt-2 font-semibold tracking-[-0.02em] text-foreground">{step.title}</p>
                <p className="mt-2 text-[0.9375rem] leading-7 text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[0.9375rem] font-medium text-foreground/85">{data.pricing}</p>
        </div>
      </div>
    </section>
  )
}
