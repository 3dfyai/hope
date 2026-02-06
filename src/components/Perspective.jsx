import React from 'react'
import './Perspective.css'

const Perspective = () => {
  return (
    <section className="perspective-section" id="perspective">
      <div className="p-side p-side-image">
        <div className="perspective-image-wrap">
          <img src="/favicon.webp" alt="HOPE" className="perspective-image" />
        </div>
      </div>
      <div className="p-side p-side-copy">
        <div className="perspective-copy">
          <div className="tag">04 // WHAT HOPE IS</div>
          <h2 className="perspective-title">The symbol and the choice</h2>
          <p className="perspective-lead">
            HOPE is the lens you choose—not blind optimism, but the decision to see the light that’s already there.
          </p>
          <p>
            After the static clears and you remember you’re built to heal, hope is what you carry. It’s the instinct that stays when the noise fades, the proof that the human spirit is made for more than survival.
          </p>
          <p>
            This is that reminder. Wear it, share it, and look at the horizon. The light is winning.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Perspective
