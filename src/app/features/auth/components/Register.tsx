'use client'

import React, { ChangeEvent, FormEvent, useState } from 'react'
import Link from 'next/link'
import { Check, Loader2, Lock, Mail, User } from 'lucide-react'
import axios from '@/lib/axios'
import { useRouter } from 'next/navigation'

const fields = [
  { name: 'fullname', label: 'Full name', type: 'text', placeholder: 'John Doe', autoComplete: 'name', Icon: User, maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'you@company.com', autoComplete: 'email', Icon: Mail, maxLength: 255 },
  { name: 'password', label: 'Password', type: 'password', placeholder: 'At least 8 characters', autoComplete: 'new-password', Icon: Lock, minLength: 8, maxLength: 72 },
]

const benefits = ['Organize projects in one place', 'Assign tasks to your team', 'Track progress at a glance']

const Register = () => {

     const [form, setForm] = useState({fullname: '', email: '', password: ''})
     const [loading, setLoading] = useState(false)
     const [error, setError] = useState('')
     const router = useRouter()

     const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const {value, name} = e.target
        setForm((prev) => ({
            ...prev,
            [name]: value
        }))
        setError('')
     }


     const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
         e.preventDefault()
         setError('')
         setLoading(true)

         try{
            await axios.post('/features/auth/api/register', form)
            router.push('/features/auth/pages/login')
         }catch(err: any){
            console.log(err)
            const data = err.response?.data
            setError(data?.message || (typeof data === 'string' && data.length < 200 && !data.startsWith('<') ? data : 'Something went wrong. Please try again.'))
         }finally{
            setLoading(false)
         }
     }
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-[url('/Gradient-Background.webp')] bg-cover bg-center bg-no-repeat px-4 pt-[90px] pb-8 sm:px-6">
      <div className="grid w-full max-w-md overflow-hidden rounded-3xl bg-white/50 shadow-2xl shadow-indigo-950/20 ring-1 ring-white/60 backdrop-blur-xl lg:max-w-5xl lg:grid-cols-2">

        <aside className="m-3 hidden flex-col justify-between rounded-2xl bg-linear-to-br from-indigo-600 to-indigo-800 p-10 text-white lg:flex">
          <Link href="/" className="w-fit text-3xl font-semibold italic">TeamFlow</Link>

          <div>
            <h2 className="text-balance text-4xl font-semibold leading-tight">
              Bring your team together. Get more done
            </h2>
            <ul className="mt-8 space-y-4 text-indigo-100">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15">
                    <Check className="size-3.5" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm text-indigo-200">Project Management Made Simple.</p>
        </aside>

        <section className="px-6 py-10 text-gray-700 sm:px-10 lg:px-12 lg:py-14">
          <Link href="/" className="mb-8 block text-center text-3xl font-semibold italic text-indigo-700 lg:hidden">
            TeamFlow
          </Link>

          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">Create your account</h1>
            <p className="mt-2 text-sm text-gray-500">It only takes a minute to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {fields.map(({ label, Icon, ...input }) => (
              <div key={input.name}>
                <label htmlFor={input.name} className="mb-1.5 block text-sm font-medium">{label}</label>
                <div className="relative">
                  <Icon aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
                  <input
                    onChange={handleChange}
                    id={input.name}
                    required
                    {...input}
                    className="h-12 w-full rounded-xl border border-gray-300 bg-white pl-12 pr-4 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
                  />
                </div>
              </div>
            ))}

            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 font-medium text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && <Loader2 aria-hidden className="size-5 animate-spin" />}
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/features/auth/pages/login" className="font-medium text-indigo-600 hover:underline">
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Register