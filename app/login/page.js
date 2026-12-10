
"use client";

import { useState } from "react";
import {useSession,signIn,signOut} from "next-auth/react";
const socialProviders = [
  "Google",
  "LinkedIn",
  "Twitter",
  "Facebook",
  "Github",
  "Apple",
];

const Login = () => {
  const [loadingProvider, setLoadingProvider] = useState(null);

  const handleSocialLogin = (provider) => {
    setLoadingProvider(provider);

    // Replace with your actual OAuth authentication logic.
    console.log(`Logging in with ${provider}`);
  };

  const icons = {
    Google: (
      <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" aria-hidden="true">
        <path fill="#FBBC05" d="M9.8 24c0-1.5.3-3 .7-4.4l-8-6A23.8 23.8 0 0 0 0 24c0 3.7.9 7.3 2.5 10.4l8-6A14 14 0 0 1 9.8 24Z" />
        <path fill="#EB4335" d="M24 9.6c3.3 0 6.3 1.2 8.6 3.1l6.8-6.4A23.7 23.7 0 0 0 24 0C14.4 0 6.2 5.5 2.5 13.6l8 6C12.3 14 17.6 9.6 24 9.6Z" />
        <path fill="#34A853" d="M24 38.4c-6.4 0-11.7-4.4-13.5-10l-8 6C6.2 42.5 14.4 48 24 48c6.1 0 11.6-2.3 15.7-6.2l-7.5-5.8a13.5 13.5 0 0 1-8.2 2.4Z" />
        <path fill="#4285F4" d="M46.5 24c0-1.4-.2-2.9-.5-4.3H24v9.1h12.6c-.6 3.1-2.4 5.5-5.1 7.2l7.5 5.8c4.4-4.1 7.5-10.2 7.5-17.8Z" />
      </svg>
    ),

    LinkedIn: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="#0077B5" aria-hidden="true">
        <path d="M20.45 2H3.55C2.7 2 2 2.67 2 3.5v17c0 .83.7 1.5 1.55 1.5h16.9c.85 0 1.55-.67 1.55-1.5v-17c0-.83-.7-1.5-1.55-1.5ZM8 19H5V9h3v10ZM6.5 7.7A1.75 1.75 0 1 1 6.5 4.2a1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.87 1.27-1.87 2.59V19h-3V9h2.88v1.37h.04c.4-.76 1.38-1.57 2.84-1.57 3.03 0 3.74 1.99 3.74 4.58V19Z" />
      </svg>
    ),

    Twitter: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="#1DA1F2" aria-hidden="true">
        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5 0-.28-.03-.56-.08-.83A7.72 7.72 0 0 0 23 3Z" />
      </svg>
    ),

    Facebook: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="#1877F2" aria-hidden="true">
        <path d="M24 12a12 12 0 1 0-13.88 11.86v-8.4H7.08V12h3.04V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.46h-2.79v8.4A12 12 0 0 0 24 12Z" />
      </svg>
    ),

    Github: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.08 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.77.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.23-3.22-.12-.3-.53-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.13 3.17.77.84 1.23 1.91 1.23 3.22 0 4.62-2.81 5.64-5.49 5.94.43.37.81 1.1.81 2.22v3.28c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
      </svg>
    ),

    Apple: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M16.37 12.3c.02 2.2 1.93 2.93 1.95 2.94-.02.05-.3 1.04-1 2.07-.6.89-1.22 1.77-2.2 1.8-.96.02-1.27-.58-2.37-.58s-1.45.56-2.36.6c-.94.03-1.65-.96-2.26-1.85-1.23-1.78-2.17-5.03-.9-7.22.64-1.1 1.78-1.8 3.02-1.82.94-.02 1.83.64 2.4.64.57 0 1.64-.79 2.77-.68.47.02 1.8.19 2.66 1.44-.07.04-1.59.93-1.57 2.66ZM14.55 6.9c.5-.61.83-1.46.74-2.3-.72.03-1.6.49-2.12 1.1-.46.54-.86 1.4-.75 2.22.81.06 1.64-.41 2.13-1.02Z" />
      </svg>
    ),
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Sign in to continue to your account.
          </p>
        </div>

        <div className="space-y-3">
          {socialProviders.map((provider) => (
            <button
              key={provider}
              type="button"
              onClick={() => handleSocialLogin(provider)}
              disabled={loadingProvider !== null}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {icons[provider]}

              <span>
                {loadingProvider === provider
                  ? "Connecting..."
                  : `Continue with ${provider}`}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-gray-400">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>

      </section>
    </main>
  );
};

export default Login;
