import React from 'react'
import Banner from '../components/home/Banner'
import Hero from '../components/home/Hero'
import Features from '../components/home/Features'
import Testimonial from '../components/home/Testimonial'
import Contact from '../components/home/Contact'
import CallToAction from '../components/home/CallToAction'
import Footer from '../components/home/Footer'

const Home = () => {
  return (
    <div>
       <Banner />
       <Hero />
       <Features />
       <Testimonial />
       <Contact />
       <CallToAction />
       <Footer />
    </div>
  )
}

export default Home