import React, { useState } from 'react'
import './Footer.css'

const Footer = () => {
  const [showTicket, setShowTicket] = useState(false)

  const affirmations = [
    "Your perspective is your power.",
    "Softness is a form of strength.",
    "Today is a field of possibilities.",
    "You are breathing, therefore you are growing.",
    "Hope is a discipline. Practice it."
  ]

  const [currentAffirmation, setCurrentAffirmation] = useState(affirmations[0])

  const dispenseTicket = () => {
    setShowTicket(false)
    
    setTimeout(() => {
      const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)]
      setCurrentAffirmation(randomAffirmation)
      setShowTicket(true)
    }, 100)
  }

  return (
    <section className="footer-vending">
      <div className="tag">06 // SOUVENIR</div>
      <h2 style={{marginBottom: '40px'}}>Take a little with you</h2>
      
      <div className="vending-machine">
        <div style={{
          background: '#eef', 
          height: '200px', 
          borderRadius: '10px', 
          marginBottom: '20px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: '3rem'
        }}>🎁</div>
        <button className="dispense-btn" onClick={dispenseTicket}>DISPENSE</button>
        <div id="ticket" className={showTicket ? 'show' : ''}>
          <p style={{fontWeight: 'bold', marginBottom: '10px'}}>AFFIRMATION #082</p>
          <p id="affirmation-text">{currentAffirmation}</p>
        </div>
      </div>

      <div className="footer-links">
        <a href="#">MANIFESTO</a>
        <a href="#">INSTAGRAM</a>
        <a href="#">ARCHIVE</a>
      </div>
    </section>
  )
}

export default Footer
