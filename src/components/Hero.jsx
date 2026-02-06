import React, { useEffect, useRef, useState } from 'react'
import './Hero.css'

const CONTRACT_ADDRESS = 'CU6SMe6TYx7XJTLCXXssXMQX65STx6fpRXLbN32Zpump'

const Hero = () => {
  const lettersRef = useRef([])
  const [copied, setCopied] = useState(false)

  const copyContract = async () => {
    try {
      await navigator.clipboard.writeText(CONTRACT_ADDRESS)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback for older browsers
      const input = document.createElement('input')
      input.value = CONTRACT_ADDRESS
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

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
        <source src="/hf_20260127_043207_1094f93a-f94f-42ff-a19c-51d643d663e7.webm" type="video/webm" />
        <source src="/hf_20260127_043207_1094f93a-f94f-42ff-a19c-51d643d663e7.mp4" type="video/mp4" />
      </video>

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
      
      <div className="hero-below">
        <div className="hero-ca-box" onClick={copyContract} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && copyContract()}>
          <span className="hero-ca-label">CA</span>
          <span className="hero-ca-value">{CONTRACT_ADDRESS}</span>
          <span className="hero-ca-feedback">{copied ? 'Copied!' : 'Copy'}</span>
        </div>
        <div className="hero-socials">
          <a href="https://pump.fun/CU6SMe6TYx7XJTLCXXssXMQX65STx6fpRXLbN32Zpump" target="_blank" rel="noopener noreferrer" className="hero-social-link hero-social-link-pumpfun" aria-label="Pump.fun">
            <img src="/pumpfun.png" alt="Pump.fun" />
          </a>
          <a href="https://x.com/have_hope__" target="_blank" rel="noopener noreferrer" className="hero-social-link" aria-label="X">
            <img src="/x.png" alt="X" />
          </a>
          <a href="https://dexscreener.com/solana/CU6SMe6TYx7XJTLCXXssXMQX65STx6fpRXLbN32Zpump" target="_blank" rel="noopener noreferrer" className="hero-social-link" aria-label="Dexscreener">
            <img src="/dexscreener.png" alt="Dexscreener" />
          </a>
          <a href="#pfp-generator" className="hero-social-link hero-social-link-pfp" aria-label="PFP Generator">
            <img src="/Untitled%20design%20(44).png" alt="PFP Generator" />
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
