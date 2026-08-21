import { owebLoginUrl } from '@/lib/airbyte/constants'

type ContinueWithOwebProps = {
  label?: string
  className?: string
}

export function ContinueWithOweb({
  label = 'Continue with OWeb',
  className = '',
}: ContinueWithOwebProps) {
  const href = owebLoginUrl({ launch: true })

  return (
    <a
      href={href}
      className={`inline-flex w-full items-center justify-center rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)] ${className}`}
    >
      {label}
    </a>
  )
}
