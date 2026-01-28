import React, { useEffect, useRef } from 'react'
import './Hero.css'

const Hero = () => {
  const lettersRef = useRef([])

  useEffect(() => {
    const letters = lettersRef.current

    // Floating Animation for Letters
    letters.forEach((letter, i) => {
      if (letter) {
        letter.animate([
          { transform: 'translateY(0px)' },
          { transform: 'translateY(-30px)' },
          { transform: 'translateY(0px)' }
        ], {
          duration: 3000 + (i * 500),
          iterations: Infinity,
          easing: 'ease-in-out'
        })
      }
    })

    // Hero Interaction (Magnetic Repulsion)
    const handleMouseMove = (e) => {
      letters.forEach((letter) => {
        if (!letter) return
        
        const rect = letter.getBoundingClientRect()
        const letterX = rect.left + rect.width / 2
        const letterY = rect.top + rect.height / 2
        
        const distanceX = e.clientX - letterX
        const distanceY = e.clientY - letterY
        const distance = Math.sqrt(distanceX**2 + distanceY**2)

        if (distance < 200) {
          const force = (200 - distance) / 20
          const moveX = (distanceX / distance) * -force * 10
          const moveY = (distanceY / distance) * -force * 10
          letter.style.transform = `translate(${moveX}px, ${moveY}px) rotate(${moveX/5}deg)`
        } else {
          letter.style.transform = `translate(0, 0) rotate(0deg)`
        }
      })
    }

    document.addEventListener('mousemove', handleMouseMove)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <section className="hero">
      <video 
        className="hero-video" 
        autoPlay 
        loop 
        muted 
        playsInline
      >
        <source src="/hf_20260127_043207_1094f93a-f94f-42ff-a19c-51d643d663e7.mp4" type="video/mp4" />
      </video>
      
      <svg className="hand-svg hand-left" viewBox="0 0 200 200">
        <path d="M50,150 Q70,100 100,80 T150,150" stroke="#ccc" strokeWidth="20" fill="none" strokeLinecap="round"/>
      </svg>
      <svg className="hand-svg hand-right" viewBox="0 0 200 200">
        <path d="M50,150 Q70,100 100,80 T150,150" stroke="#ccc" strokeWidth="20" fill="none" strokeLinecap="round"/>
      </svg>

      <div className="floating-container">
        <div className="mylar-letter" ref={el => lettersRef.current[0] = el} data-speed="2">
          H
        </div>
        <div className="mylar-letter" ref={el => lettersRef.current[1] = el} data-speed="3">
          O
        </div>
        <div className="mylar-letter" ref={el => lettersRef.current[2] = el} data-speed="1.5">
          P
        </div>
        <div className="mylar-letter" ref={el => lettersRef.current[3] = el} data-speed="2.5">
          E
        </div>
      </div>
      
      <p style={{marginTop: '50px', fontWeight: 'bold'}}>[ SCROLL TO GERMINATE ]</p>
    </section>
  )
}

export default Hero
