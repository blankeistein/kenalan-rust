import { Fragment } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

/** Remah roti dari beranda. Langkah terakhir adalah halaman yang sedang dibuka. */
export function Remah({ langkah }: { langkah: { nama: string; href?: string }[] }) {
  return (
    <Breadcrumb aria-label="Remah roti">
      <BreadcrumbList className="text-sm">
        <BreadcrumbItem>
          <BreadcrumbLink href="#/">Beranda</BreadcrumbLink>
        </BreadcrumbItem>
        {langkah.map(({ nama, href }) => (
          <Fragment key={nama}>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {href ? (
                <BreadcrumbLink href={href}>{nama}</BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{nama}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
