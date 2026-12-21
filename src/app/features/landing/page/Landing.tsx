import React from 'react'
import LandingNavbar from '../components/layout/LandingNavbar'
import Hero from '../components/hero/Hero'

const Landing = () => {
  return (
    <div className="min-h-screen w-full bg-[url('/Gradient-Background.webp')] bg-cover bg-center bg-no-repeat">
      <LandingNavbar />

       <Hero />
    </div>
  )
}

export default Landing