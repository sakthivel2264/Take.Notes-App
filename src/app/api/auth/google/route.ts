import { NextResponse } from 'next/server';

export async function GET() {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const scope = 'https://www.googleapis.com/auth/drive.file'; // Scope for files created/opened by the app

  if (!googleClientId || !redirectUri) {
    return NextResponse.json({ error: 'Missing Google API credentials' }, { status: 500 });
  }

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${googleClientId}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `response_type=code&` +
    `scope=${encodeURIComponent(scope)}&` +
    `access_type=offline&` + // Request a refresh token
    `prompt=consent`; // Always show consent screen to ensure refresh token is granted

  return NextResponse.redirect(authUrl);
} 