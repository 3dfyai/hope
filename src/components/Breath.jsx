import React, { useState, useEffect } from 'react'
import './Breath.css'

const Breath = () => {
  const [breathText, setBreathText] = useState('Inhale Hope...')

  useEffect(() => {
    const interval = setInterval(() => {
      setBreathText(prev => prev === "Inhale Hope..." ? "Exhale Fear..." : "Inhale Hope...")
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="breath-section">
      <div className="breath-circle">
        <div className="breath-text">
          <span>{breathText}</span>
        </div>
      </div>
    </section>
  )
}

export default Breath
