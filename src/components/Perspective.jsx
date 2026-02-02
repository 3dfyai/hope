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
      <div className="p-side p-side-lens">
        <div className="lens-container" id="lens-box" ref={lensBoxRef} onMouseMove={handleMouseMove}>
          <div className="lens-photo lens-photo-red" />
          <div className="lens-photo lens-photo-green" id="sparkle-layer" ref={sparkleLayerRef} />
          <div className="lens-ui" id="lens-circle" ref={lensCircleRef}></div>
        </div>
      </div>
      <div className="p-side p-side-copy">
        <div className="perspective-copy">
          <div className="tag">04 // THE LENS OF HOPE</div>
          <h2 className="perspective-title">Where you look changes what you see</h2>
          <p className="perspective-lead">
            Same world. Same moment. The difference isn’t the scenery—it’s the lens.
          </p>
          <p>
            Move the circle. Under the surface of what weighs you down, something else is already there: the instinct to heal, the pull toward light, the proof that the human spirit is built for more than survival.
          </p>
          <p>
            Hope doesn’t erase the static. It’s the choice to focus where the light is winning—and to let that focus rewrite the picture.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Perspective
