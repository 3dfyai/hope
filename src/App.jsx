import React from 'react'
import CustomCursor from './components/CustomCursor'
import Hero from './components/Hero'
import StorySection from './components/StorySection'
import Timeline from './components/Timeline'
import Perspective from './components/Perspective'
import ProfilePictureGenerator from './components/ProfilePictureGenerator'
import Footer from './components/Footer'
import './App.css'

function App() {
  return (
    <>
      <CustomCursor />
      <Hero />
      <StorySection />
      <Timeline />
      <Perspective />
      <ProfilePictureGenerator />
      <Footer />
    </>
  )
}

export default App
