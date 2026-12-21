"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import axios from "axios";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const token = new URLSearchParams(window.location.search).get("token");

      if (!token) {
        throw new Error("Invalid or missing reset token");
      }

      const res = await axios.post('/features/auth/api/reset-password', {token, password})

      setMessage(res.data.message);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-[url('/Gradient-Background.webp')] bg-cover bg-center bg-no-repeat px-4 pt-[90px] pb-8 sm:px-6">
      <div className="grid w-full max-w-md overflow-hidden rounded-3xl bg-white/90 shadow-2xl shadow-indigo-950/20 ring-1 ring-white/60 backdrop-blur-xl lg:max-w-5xl lg:grid-cols-2">

        <aside className="m-3 hidden flex-col justify-between rounded-2xl bg-linear-to-br from-indigo-600 to-indigo-800 p-10 text-white lg:flex">
          <Link href="/" className="w-fit text-3xl font-semibold italic">
            TeamFlow
          </Link>

          <div>
            <h2 className="text-balance text-4xl font-semibold leading-tight">
              A fresh start begins with a secure password.
            </h2>

            <ul className="mt-8 space-y-4 text-indigo-100">
              {[
                "Protect your account",
                "Keep your projects secure",
                "Get back to work with confidence",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15">
                    <Check className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm text-indigo-200">
            Project Management Made Simple.
          </p>
        </aside>

        <section className="px-6 py-10 text-gray-700 sm:px-10 lg:px-12 lg:py-14">
          <Link
            href="/"
            className="mb-8 block text-center text-3xl font-semibold italic text-indigo-700 lg:hidden"
          >
            TeamFlow
          </Link>

          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
              Reset password
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Create a new password for your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium"
              >
                New password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-300 bg-white pl-12 pr-12 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? (
                    <EyeOff className="size-5" />
                  ) : (
                    <Eye className="size-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-medium"
              >
                Confirm password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-300 bg-white pl-12 pr-12 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-5" />
                  ) : (
                    <Eye className="size-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full cursor-pointer rounded-xl bg-indigo-600 font-medium text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset password"}
            </button>

            {message && (
              <p className="text-center text-sm text-indigo-600">
                {message}
              </p>
            )}
          </form>

          <Link
            href="/features/auth/pages/login"
            className="mx-auto mt-6 flex w-fit items-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to log in
          </Link>
        </section>
      </div>
    </main>
  );
};

export default ResetPassword;