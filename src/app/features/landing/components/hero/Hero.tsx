import React from 'react'
import Testimonial from '../testimonial/Testimonial'
import Link from 'next/link'
import Image from 'next/image'

const Hero = () => {
  return (
    <div className='w-full min-h-screen flex items-center justify-center overflow-hidden'>

      <div className='lg:mt-0 mt-8 w-full max-w-[1500px] flex flex-col lg:flex-row justify-center items-center gap-14 lg:gap-16 xl:gap-28 px-5 sm:px-10 xl:px-20 py-16'>

        <div className='w-full lg:w-1/2 flex flex-col gap-5 sm:gap-6 items-center lg:items-start text-center lg:text-left'>
          <span className='inline-block rounded-full w-fit bg-linear-to-r from-indigo-300 to-sky-300 px-4 py-2 text-sm sm:text-base text-indigo-700'>
            Project Management Made Simple.
          </span>

          <h1 className='max-w-[620px] text-balance text-4xl sm:text-6xl lg:text-5xl xl:text-7xl font-semibold leading-[1.1] tracking-tight'>
            Bring your team together. <span className='text-indigo-600'>Get more done</span>
          </h1>

          <p className='text-[17px] font-semibold md:w-[400px] text-slate-800'>Plan projects, manage tasks, collaborate with your team and track progress — all in one place.</p>
        
             <Link
                  href="/features/auth/pages/login"
                  className="inline-flex items-center justify-center shrink-0 w-40 h-11 rounded-full bg-white border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
                  >
                 Get started
             </Link>

          <Testimonial />
        
        </div>

        <div className='w-full lg:w-1/2 max-w-2xl lg:max-w-none [perspective:1200px]'>
          <Image
            width={1707}
            height={960}
            loading="eager"
            sizes="(min-width: 1024px) 48vw, 90vw"
            src='/e215196e-7e8a-4e9e-9093-fb5e4e3c42a6-cover.png'
            alt='Project management preview'
            className='block w-full h-auto rounded-2xl ring-1 ring-black/10 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] [transform:rotateY(-6deg)_rotate(2deg)] lg:[transform:rotateY(-14deg)_rotateX(4deg)_rotate(3deg)] transition-transform duration-500 ease-out hover:[transform:rotateY(0deg)_rotate(0deg)] motion-reduce:transition-none'
          />
        </div>

      </div>

    </div>
  )
}

export default Hero