import React, { useRef } from 'react'
import './Perspective.css'

const Perspective = () => {
  const lensBoxRef = useRef(null)
  const sparkleLayerRef = useRef(null)
  const lensCircleRef = useRef(null)

  const handleMouseMove = (e) => {
    const lensBox = lensBoxRef.current
    const sparkleLayer = sparkleLayerRef.current
    const lensCircle = lensCircleRef.current

    if (!lensBox) return

    const rect = lensBox.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    
    if (sparkleLayer) {
      sparkleLayer.style.setProperty('--x', `${x}%`)
      sparkleLayer.style.setProperty('--y', `${y}%`)
    }
    
    if (lensCircle) {
      lensCircle.style.setProperty('--x', `${x}%`)
      lensCircle.style.setProperty('--y', `${y}%`)
    }
  }

  return (
    <section className="perspective-section" id="perspective">
      <div className="p-side">
        <div>
          <div className="tag">04 // PERSPECTIVE</div>
          <h2 style={{fontSize: '3rem', marginBottom: '20px'}}>The Lens of Hope</h2>
          <p>Hope isn't changing the scenery; it's changing how you look at it. Drag your focus to reveal the hidden vibrance.</p>
        </div>
      </div>
      <div className="p-side">
        <div className="lens-container" id="lens-box" ref={lensBoxRef} onMouseMove={handleMouseMove}>
          <div className="lens-photo lens-photo-red" />
          <div className="lens-photo lens-photo-green" id="sparkle-layer" ref={sparkleLayerRef} />
          <div className="lens-ui" id="lens-circle" ref={lensCircleRef}></div>
        </div>
      </div>
    </section>
  )
}

export default Perspective
