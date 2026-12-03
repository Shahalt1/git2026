export const readCookie = (request: Request, name: string): string | null => {
  const header = request.headers.get('cookie') ?? ''
  const entry = header.split(/;\s*/).find((part) => part.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null
}

export const setCookie = (name: string, value: string, seconds: number) =>
  `${name}=${encodeURIComponent(value)}; Path=/api; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`

export const clearCookie = (name: string) => setCookie(name, '', 0)
