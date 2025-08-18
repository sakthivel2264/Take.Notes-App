# Take.Notes

A modern, private note-taking application built with **Next.js 14**. Your notes are securely stored in your personal Google Drive – ensuring maximum privacy, rich editing, and seamless access across devices.

---

## 🚀 Features

- **Google Authentication**: Sign in securely with your Google account.
- **Private Note Storage**: Notes are stored directly in your Google Drive account, not on external servers.
- **Rich Editor**: Clean, powerful note editor with intuitive UI.
- **Fully Responsive**: Optimized design for both desktop and mobile experiences.
- **Security & Privacy**: Only you can access your notes. The app does not collect or use your data.
- **Modern UI**: Built with React, Tailwind CSS, and Lucide icons.

---

## 🖼️ Preview

![Take.Notes Screenshot](./public/preview-1.png)
![Take.Notes Screenshot](./public/preview-2.png)
![Take.Notes Screenshot](./public/preview-3.png)

---

## ✨ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/) or [yarn](https://yarnpkg.com/)
- A Google Cloud Console OAuth Client ID for Google authentication (see below)

### 1. **Clone the Repository**

```bash
git clone https://github.com/sakthivel2264/Take.Notes-App.git
cd Take.Notes-App
```

### 2. **Install Dependencies**

```bash
npm install
# or
yarn
# or
pnpm install
```

### 3. **Configure Environment Variables**

Create a `.env.local` file based on `.env.example` and set your Google OAuth credentials:

```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_URL=http://localhost:3000
# ...other necessary variables
```

#### How to Obtain Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (if you don't have one).
3. Go to APIs & Services > Credentials.
4. Click "Create credentials" > "OAuth client ID".
5. Configure the authorized redirect URI:
    ```
    http://localhost:3000/api/auth/callback/google
    ```

---

### 4. **Run the App Locally**

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000) to get started.

---

## 🏗️ Project Structure

```
Take.Notes/
├── app/                # App Router (routes, layout, metadata)
├── components/         # Reusable UI components (Button, Dialog, etc.)
├── public/             # Static assets (logo, grid pattern, ...)
├── styles/             # Tailwind and global CSS
├── .env.example        # Example environment config
├── next.config.js      # Next.js configuration
└── ...
```

---

## 🔒 Security Notes

- Google OAuth is used exclusively for authentication and accessing your Google Drive for note storage.
- No note data is stored or processed on external servers.
- All data transfers are encrypted via HTTPS.
- You can review permissions at any time in your Google Account settings.

---

## ⚙️ Customization

- **Logo:** Replace `public/logo.png` and `app/favicon.ico` with your own branding.
- **Theme:** Edit Tailwind configuration or class names for brand colors.
- **Feature Extension:** Add new features by extending the components in `/components` and routes in `/app`.

---

## 🚢 Deployment

Deploy your app using [Vercel](https://vercel.com/) (recommended) or any platform that supports Next.js:

```bash
# After configuring environment variables
vercel deploy
```

Or build for any static host:

```bash
npm run build && npm start
```

---

## 🙏 Acknowledgements

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [ShadCN UI](https://ui.shadcn.com/)
- [Lucide Icons](https://lucide.dev/)
- [NextAuth.js](https://next-auth.js.org/)
- [Google Cloud Platform](https://cloud.google.com/)

---

## 📝 License

This project is licensed under the MIT License.

---

## 💡 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

## 📬 Contact

For feedback or support, open an issue or reach out at [sakthivelpandiyan2264@gmail.com](mailto:sakthivelpandiyan2264@gmail.com).

