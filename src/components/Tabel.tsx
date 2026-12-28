import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Inline } from './Inline'

export function Tabel({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <Table aria-label={`Tabel: ${head.join(' · ')}`} className="min-w-lg text-[0.9375rem]">
      <TableHeader>
        <TableRow>
          {head.map((h, i) => (
            <TableHead key={i}>
              <Inline text={h} polos />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, i) => (
          <TableRow key={i}>
            {row.map((cell, j) => (
              <TableCell key={j} className="align-top leading-relaxed whitespace-normal">
                <Inline text={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
