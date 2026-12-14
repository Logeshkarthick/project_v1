"use client";
import Image from "next/image";
import { User, Lock, Eye, EyeSlash, Key } from "iconsax-react";
const sanitizeInput = (value: string) => value.replace(/[<>`"'\/]/g, "");
export default function LoginForm({
  username,
  password,
  error,
  showPassword,
  isLoggingIn,
  authLoading,
  setUsername,
  setPassword,
  setShowPassword,
  handleLogin,
  handleSSOLogin,
}: any) {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-white">
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(80% 80% at 85% 15%, rgba(202,225,255,0.9) 0%, rgba(202,225,255,0.45) 35%, rgba(202,225,255,0.0) 70%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 70% at 90% 90%, rgba(255,239,231,0.9) 0%, rgba(255,239,231,0.45) 35%, rgba(255,239,231,0.0) 70%)",
          }}
        />

        {/* Top Left */}
        <div className="absolute top-[-150px] left-[-150px] w-[700px] h-[700px] bg-[#FFEFE7] rounded-full blur-[460px]" />
        {/*Top Right (CLEAR VISIBLE BLUE) */}
        <div className="absolute top-[-40px] right-[-40px] w-[700px] h-[700px] bg-[#CAE1FF] opacity-100 rounded-full blur-[753px]" />
        <div className="absolute top-[40px] right-[40px] w-[420px] h-[420px] bg-[#CAE1FF] opacity-95 rounded-full blur-[180px]" />
        {/* Focused blue core (this makes it visible) */}
        <div className="absolute top-[60px] right-[60px] w-[420px] h-[420px] bg-[#CAE1FF] opacity-90 rounded-full blur-[180px]" />
        {/* Bottom Left */}
        <div className="absolute bottom-[-200px] left-[-150px] w-[750px] h-[750px] bg-[#E3C9FF] opacity-100 rounded-full blur-[910px]" />
        {/*Bottom Right (BOOSTED) */}
        <div className="absolute bottom-[-120px] right-[-120px] w-[700px] h-[700px] bg-[#FFEFE7] opacity-100 rounded-full blur-[850px]" />
      </div>

      <div className="relative z-10 flex h-full w-full px-10 gap-10">
        {/* LEFT PANEL */}
        <div className="w-1/2 flex items-start justify-center pb-10">
          {/* CARD */}
          <div className="relative w-[calc(100%-4rem)] h-full bg-[#FAF4FF] rounded-[50px] shadow-xl flex flex-col items-center justify-center pb-12">
            {/* CONTENT */}
            <div className="flex flex-col items-center">
              {/* LOGO */}
              <Image
                src="/Z logo.svg"
                alt="zlogo"
                width={140}
                height={140}
                priority
                draggable={false}
                className="object-contain mb-10"
              />

              {/* TEXT */}
              <h1 className="text-[44px] font-medium text-black mb-16">
                Timesheet
              </h1>
            </div>
            {/*DOTS INSIDE CARD*/}
            <div className="absolute bottom-6 flex gap-2">
              <div className="w-10 h-2 bg-pink-500 rounded-full"></div>
              <div className="w-2 h-2 bg-pink-300 rounded-full"></div>
              <div className="w-2 h-2 bg-pink-300 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-1/2 flex items-center justify-center px-10">
          <form className="w-full max-w-md">
            <h2 className="text-[36px] font-semibold text-black mb-2">
              Welcome
            </h2>

            <p className="text-[20px] text-gray-600 mb-8">Sign in</p>

            {/* USERNAME */}
            <div className="mb-3">
              {/*Floating label */}
              <label
                className={`block text-sm text-gray-600 mb-2 transition-all duration-200 ${
                  username ? "opacity-100" : "opacity-0"
                }`}
              >
                User name
              </label>

              <div className="relative">
                <User
                  color="#9CA3AF"
                  variant="Linear"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="User name"
                  className="w-full border border-gray-200 bg-white text-black pl-12 pr-4 py-4 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={username}
                  onChange={(e) => setUsername(sanitizeInput(e.target.value))}
                />
              </div>
            </div>
            {/* PASSWORD */}
            <div className="mb-4">
              {/*Floating label */}
              <label
                className={`block text-sm text-gray-600 mb-2 transition-all duration-200 ${
                  password ? "opacity-100" : "opacity-0"
                }`}
              >
                Password
              </label>

              <div className="relative">
                {password ? (
                  <Key
                    color="#9CA3AF"
                    variant="Linear"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                ) : (
                  <Lock
                    color="#9CA3AF"
                    variant="Linear"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                )}

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="w-full border border-gray-200 bg-white text-black pl-12 pr-12 py-4 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-300"
                  value={password}
                  onChange={(e) => setPassword(sanitizeInput(e.target.value))}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPassword ? (
                    <Eye
                      size={18}
                      color="#9CA3AF"
                      variant="Linear"
                      strokeWidth={1.5}
                    />
                  ) : (
                    <EyeSlash
                      size={18}
                      color="#9CA3AF"
                      variant="Linear"
                      strokeWidth={1.5}
                    />
                  )}
                </button>
              </div>
            </div>

            {/* FORGOT */}
            <div className="flex justify-end mb-6">
              <a
                href="https://selfservice.relevantz.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-500 hover:text-pink-500"
              >
                Forgot Password?
              </a>
            </div>

            {/* SIGN IN */}
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn || authLoading}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-full text-lg font-semibold"
            >
              {isLoggingIn ? "Signing in..." : "Sign in"}
            </button>

            {/* DIVIDER */}
            <div className="flex items-center my-6">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="mx-4 text-sm text-gray-400">OR</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>

            {/* SSO */}
            <button
              type="button"
              onClick={handleSSOLogin}
              className="w-full border border-gray-300 bg-white text-gray-700 py-4 rounded-full text-lg font-semibold"
            >
              Sign in with SSO
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
