// app/api/auth/callback/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code')

  const clientId = process.env.GOOGLE_CLIENT_ID!
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!
  const redirectUri = process.env.GOOGLE_REDIRECT_URI!

  if (!code) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 })
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  const tokenData = await tokenRes.json()

  if (!tokenData.access_token) {
    return NextResponse.json({ error: 'Failed to get access token', tokenData }, { status: 500 })
  }

  // Optional: Get user info
  // const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
  //   headers: {
  //     Authorization: `Bearer ${tokenData.access_token}`,
  //   },
  // })

  // const userInfo = await userRes.json();

  (await cookies()).set('access_token', tokenData.access_token, {
    httpOnly: true,
    secure: true,
    path: '/',
    maxAge: 3600,
  })

  // ✅ You now have access_token, refresh_token, and user info
  // console.log('Access Token:', tokenData.access_token)
  // console.log('Refresh Token:', tokenData.refresh_token)
  // console.log('User:', userInfo)

  // In a real app, you'd store this in session/cookies/database
  return NextResponse.redirect(new URL('/note', req.url))
}
