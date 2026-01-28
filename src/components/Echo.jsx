import React from 'react'
import './Echo.css'

const Echo = () => {
  const echoSeeds = [
    { text: '"My daughter\'s laugh at 6 AM."', delay: '0.1s' },
    { text: '"The smell of rain on hot asphalt."', delay: '0.5s' },
    { text: '"Knowing tomorrow is a clean slate."', delay: '0.3s' },
    { text: '"The first sip of cold water."', delay: '0.7s' }
  ]

  return (
    <section className="echo-section">
      <div className="tag">05 // THE ECHO</div>
      <h2 style={{fontSize: '3rem'}}>What keeps you floating?</h2>
      <div className="echo-grid">
        {echoSeeds.map((seed, index) => (
          <div key={index} className="echo-seed">
            <p>{seed.text}</p>
            <div className="visualizer-line" style={{animationDelay: seed.delay}}></div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Echo
