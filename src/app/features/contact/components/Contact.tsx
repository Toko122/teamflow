'use client'

import { ChangeEvent, useState } from "react"
import { isAxiosError } from "axios"
import { Mail, Phone, MapPin } from "lucide-react"
import axios from "@/lib/axios"

const emptyForm = { firstname: '', lastname: '', email: '', message: '' }

const contactInfo = [
    { icon: Mail, text: 'toko.migine@gmail.com' },
    { icon: Phone, text: '568277575' },
    { icon: MapPin, text: '2425 HSR Layout, Bangalore' },
]

const inputClass = "px-4 py-3 rounded-lg border border-zinc-200 bg-white placeholder:text-zinc-500 text-zinc-900 focus:outline-none focus:border-zinc-300 transition-colors"

const Contact = () => {

    const [form, setForm] = useState(emptyForm)
    const [agreed, setAgreed] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)


    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setForm((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async () => {
        setError('')
        setSuccess('')

        if (Object.values(form).some((value) => !value.trim())) {
            setError('All fields are required')
            return
        }

        if (!/^\S+@\S+\.\S+$/.test(form.email)) {
            setError('Enter a valid email address')
            return
        }

        if (!agreed) {
            setError('Please agree with the terms and conditions')
            return
        }

        setLoading(true)

        try {
            await axios.post('/features/contact/api/send-email', form)

            setForm(emptyForm)
            setAgreed(false)
            setSuccess('Message sent successfully')
        } catch (err) {
            setError((isAxiosError(err) && err.response?.data?.message) || 'Error sending message')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>

            <div className="w-full min-h-[100dvh] bg-zinc-100 py-20 px-4 flex flex-col items-center justify-center">
                <div className="w-full max-w-[1100px] flex flex-col md:flex-row gap-6 sm:gap-10">

                    <div className="min-w-0 w-full md:flex-1 bg-violet-600 rounded-[20px] p-6 md:p-12 relative overflow-hidden flex flex-col">
                        <div className="relative z-10 flex-col flex h-full">
                            <h1 className="text-3xl sm:text-[42px] font-medium text-white mt-3">Have Something in Mind? Let’s Talk</h1>
                            <p className="text-base text-white mt-3">
                                Have a question or need assistance? Our team is here to help you every step of the way.
                            </p>

                            <div className="flex flex-col gap-4 mt-8 sm:mt-12">
                                {contactInfo.map(({ icon: Icon, text }) => (
                                    <div key={text} className="flex items-center gap-2">
                                        <div className="size-9 bg-violet-500 rounded-full flex items-center justify-center shrink-0">
                                            <Icon className="size-[18px] text-white" />
                                        </div>
                                        <span className="text-white text-sm">{text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative mt-6 self-end font-semibold text-6xl sm:text-8xl lg:text-[128px] text-violet-500 leading-none select-none pointer-events-none">
                            talk
                        </div>
                    </div>

                    <form onSubmit={(event) => { event.preventDefault(); void handleSubmit(); }} className="min-w-0 w-full md:flex-1 bg-white border border-zinc-200 rounded-[20px] p-6 md:p-8 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                        <h2 className="text-2xl md:text-[28px] font-medium text-zinc-800 mb-6">Contact us</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-4 md:mb-8 text-sm">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="contact-firstname" className="text-zinc-700">First name</label>
                                <input id="contact-firstname" name="firstname" value={form.firstname} onChange={handleChange} type="text" placeholder="First name" className={inputClass} />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="contact-lastname" className="text-zinc-700">Last name</label>
                                <input id="contact-lastname" name="lastname" value={form.lastname} onChange={handleChange} type="text" placeholder="Last name" className={inputClass} />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 mb-4 md:mb-8 text-sm">
                            <label htmlFor="contact-email" className="text-zinc-700">Email address</label>
                            <input id="contact-email" name="email" value={form.email} onChange={handleChange} type="email" placeholder="Enter your email" className={inputClass} />
                        </div>

                        <div className="flex flex-col gap-2 mb-3 text-sm">
                            <label htmlFor="contact-message" className="text-zinc-700">Message</label>
                            <textarea id="contact-message" name="message" value={form.message} onChange={handleChange} placeholder="Enter your message" className={`${inputClass} resize-none`}></textarea>
                        </div>

                        <div className="flex items-center gap-2 mb-8 md:mb-14">
                            <input checked={agreed} onChange={(e) => setAgreed(e.target.checked)} type="checkbox" aria-label="I agree with the terms and conditions" className="appearance-none flex items-center justify-center size-3.5 shrink-0 rounded-full border border-zinc-200 bg-white checked:bg-zinc-950 checked:border-zinc-950 cursor-pointer transition-all after:content-[''] after:w-[5px] after:h-[9px] after:border-r-2 after:border-b-2 after:border-white after:-mt-0.5 after:rotate-45 after:hidden checked:after:block" />
                            <p className="text-xs text-zinc-900">
                                I agree with <a href="#" className="underline underline-offset-2 text-zinc-700 hover:text-zinc-900">the terms and conditions</a>
                            </p>
                        </div>

                        {error && <p role="alert" className="text-sm text-red-500 mb-3">{error}</p>}
                        {success && <p role="status" className="text-sm text-green-600 mb-3">{success}</p>}

                        <button type="submit" disabled={loading} className="w-full bg-zinc-950 text-white hover:bg-zinc-900 text-sm py-3.5 rounded-full transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                            {loading ? 'Sending...' : 'Send Message'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Contact
