const MINUTE = 60_000

const shifted = (at: number, offset: number) => new Date(at + offset * MINUTE)

const formatter = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options })

const DAY = formatter({ month: 'long', day: 'numeric' })
const TIME = formatter({ hour: 'numeric', minute: '2-digit' })

export const localDay = (at: number, offset: number) => DAY.format(shifted(at, offset))

export const localTime = (at: number, offset: number) => TIME.format(shifted(at, offset))

export const localHour = (at: number, offset: number) => shifted(at, offset).getUTCHours()

export const hourLabel = (hour: number) => `${hour % 12 === 0 ? 12 : hour % 12}\u00a0${hour < 12 ? 'AM' : 'PM'}`

export const dayOfYear = (year: number, index: number) => DAY.format(new Date(Date.UTC(year, 0, index + 1)))

const MONTH = formatter({ month: 'long' })

export const monthName = (month: number) => MONTH.format(new Date(Date.UTC(2024, month, 1)))

export const monthTotals = (year: number, days: number[]): number[] => {
  const totals = Array.from({ length: 12 }, () => 0)
  days.forEach((value, index) => {
    const month = new Date(Date.UTC(year, 0, index + 1)).getUTCMonth()
    totals[month] = (totals[month] ?? 0) + value
  })
  return totals
}

export const count = (value: number) => value.toLocaleString('en-US')

export const percent = (value: number) => (value > 0 && value < 0.005 ? '<1%' : `${Math.round(value * 100)}%`)

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name
