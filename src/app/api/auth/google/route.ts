import { NextResponse } from 'next/server';

export async function GET() {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  
  // Define scopes as an array first, then join them
  const scopes = [
    'https://www.googleapis.com/auth/drive.file',          // For Drive access
    'https://www.googleapis.com/auth/userinfo.email',     // For email access
    'https://www.googleapis.com/auth/userinfo.profile',   // For profile/name access
    'openid'                                              // For OpenID Connect
  ];

  if (!googleClientId || !redirectUri) {
    return NextResponse.json({ error: 'Missing Google API credentials' }, { status: 500 });
  }

  // Join scopes with spaces for the URL parameter
  const scopeString = scopes.join(' ');

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${googleClientId}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `response_type=code&` +
    `scope=${encodeURIComponent(scopeString)}&` +
    `access_type=offline&` + // Request a refresh token
    `prompt=consent`; // Always show consent screen to ensure refresh token is granted

  return NextResponse.redirect(authUrl);
}
