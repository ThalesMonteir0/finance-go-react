import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PUBLIC_PAGE_PATHS = ['/login', '/auth/callback']

export async function proxy(request) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  let user = null
  try {
    const result = await supabase.auth.getUser()
    user = result.data.user
  } catch {
    // Supabase inacessível (fora do ar ou credenciais erradas): trata como
    // não autenticado em vez de derrubar o app com um 500.
  }

  const { pathname } = request.nextUrl
  const isApiPath = pathname.startsWith('/api')
  const isPublicPath = PUBLIC_PAGE_PATHS.some((path) => pathname.startsWith(path))

  if (!user) {
    if (isApiPath) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
    }
    if (!isPublicPath) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  } else if (pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.svg$).*)'],
}
