import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { AppTopbar } from '@/components/shell/AppTopbar'
import { ApunteRecursoView } from '@/components/apuntes/ApunteRecursoView'
import { CopyApunteLinkButton } from '@/components/apuntes/CopyApunteLinkButton'
import { DarkCard } from '@/components/ui/DarkCard'
import { getApuntePageBySlug } from '@/lib/queries'
import { SafeMarkdown } from '@/components/ui/SafeMarkdown'
import { UploaderByline } from '@/components/ui/UploaderByline'


type ApuntePageParams = {
  yearSlug: string
  subjectSlug: string
  apunteSlug: string
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ApuntePageParams>
}): Promise<Metadata> {
  const { subjectSlug, apunteSlug } = await params
  const page = await getApuntePageBySlug(subjectSlug, apunteSlug)

  if (!page) {
    return { title: 'Apunte no encontrado' }
  }

  return {
    title: `${page.apunte.titulo} | ${page.subject.nombre}`,
    description: `Material de estudio de ${page.subject.nombre}.`,
  }
}

export default async function ApuntePage({
  params,
}: {
  params: Promise<ApuntePageParams>
}) {
  const { yearSlug, subjectSlug, apunteSlug } = await params
  const page = await getApuntePageBySlug(subjectSlug, apunteSlug)

  if (!page) notFound()

  const { subject, apunte } = page

  if (subject.year.slug !== yearSlug) {
    redirect(`/${subject.year.slug}/${subject.slug}/apuntes/${apunte.slug}`)
  }

  const yearHref = `/${subject.year.slug}`
  const subjectHref = `${yearHref}/${subject.slug}`

  return (
    <div className="min-h-screen bg-[#101010] text-white">
      <AppTopbar backHref={subjectHref} backLabel={subject.nombre} />

      <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 sm:px-6 lg:px-8 lg:pt-6">
        <div className="flex items-center justify-between gap-3">
          <nav aria-label="Ubicación" className="min-w-0">
            <ol className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-white/45">
              <li className="hidden shrink-0 sm:block">
                <Link
                  href="/"
                  className="cursor-pointer py-2 transition-colors duration-150 ease-out hover:text-white"
                >
                  {subject.year.career.nombre}
                </Link>
              </li>
              <li aria-hidden className="hidden text-white/25 sm:block">
                /
              </li>
              <li className="shrink-0">
                <Link
                  href={yearHref}
                  className="cursor-pointer py-2 transition-colors duration-150 ease-out hover:text-white"
                >
                  {subject.year.nombre}
                </Link>
              </li>
              <li aria-hidden className="text-white/25">
                /
              </li>
              <li className="min-w-0">
                <Link
                  href={subjectHref}
                  className="block cursor-pointer truncate py-2 text-white/70 transition-colors duration-150 ease-out hover:text-white"
                >
                  {subject.nombre}
                </Link>
              </li>
            </ol>
          </nav>

          <CopyApunteLinkButton
            yearSlug={subject.year.slug}
            subjectSlug={subject.slug}
            apunteSlug={apunte.slug}
            className="shrink-0"
          />
        </div>

        <header className="mt-3 border-b border-white/8 pb-5">
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl">
            {apunte.titulo}
          </h1>
          {apunte.categorias.length > 0 || apunte.createdByNombre ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              {apunte.categorias.map((categoria) => (
                <span
                  key={categoria.id}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/50"
                >
                  {categoria.nombre}
                </span>
              ))}
              {apunte.createdByNombre ? (
                <UploaderByline nombre={apunte.createdByNombre} />
              ) : null}
            </div>
          ) : null}
        </header>

        <article className="space-y-6 py-5 lg:py-6">
          {apunte.recursos.length > 0 ? (
            <div className="space-y-4">
              {apunte.recursos.map((recurso) => (
                <ApunteRecursoView key={recurso.id} recurso={recurso} variant="wide" />
              ))}
            </div>
          ) : null}

          {apunte.descripcion ? (
            <DarkCard className="rounded-xl p-5 sm:p-7">
              <SafeMarkdown
                className="space-y-3 text-base leading-7 text-white/66 [&_a]:text-white [&_a]:underline [&_p]:m-0 [&_strong]:text-white"
                content={apunte.descripcion}
              />
            </DarkCard>
          ) : null}
        </article>
      </main>
    </div>
  )
}
