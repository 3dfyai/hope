import React, { useEffect, useRef } from 'react'
import './Timeline.css'

const Timeline = () => {
  const pipeMoveRef = useRef(null)
  const timelineTriggerRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      const rect = timelineTriggerRef.current?.getBoundingClientRect()
      const pipeMove = pipeMoveRef.current
      
      if (rect && pipeMove && rect.top < 0 && rect.bottom > window.innerHeight) {
        const percentage = Math.abs(rect.top) / (rect.height - window.innerHeight)
        pipeMove.style.transform = `translateX(-${percentage * 200}vw)`
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <section className="timeline-scroll" id="timeline-trigger" ref={timelineTriggerRef}>
      <div className="timeline-sticky">
        <div className="horizontal-pipe"></div>
        <div className="pipe-container" id="pipe-move" ref={pipeMoveRef}>
          <div className="timeline-stop">
            <div className="clay-icon">💔</div>
            <h2>The Break</h2>
            <p>Fragility is the first step of change.</p>
          </div>
          <div className="timeline-stop">
            <div className="clay-icon">✨</div>
            <h2>The Healing</h2>
            <p>Golden liquid fills the voids.</p>
          </div>
          <div className="timeline-stop">
            <div className="clay-icon">🌸</div>
            <h2>The Bloom</h2>
            <p>Resilience takes its final form.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Timeline
