'use client'

export default function GoogleLoginButton() {
  const handleLogin = () => {
    // Directly redirect the browser
    window.location.href = '/api/auth/google'
  }

  return (
    <button
      onClick={handleLogin}
      className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
    >
      Sign in with Google
    </button>
  )
}
