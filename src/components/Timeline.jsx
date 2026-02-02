import React, { useRef, useState } from 'react'
import './Timeline.css'

const Timeline = () => {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const handleFindHope = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    video.muted = false
    video.play().catch(() => {})
    setPlaying(true)
  }

  const handleEnded = () => {
    const video = videoRef.current
    if (video) video.pause()
    setPlaying(false)
  }

  return (
    <section className="timeline-section">
      <div className="timeline-video-wrap">
        <video
          ref={videoRef}
          className="timeline-video"
          src="/section%203%20video.mp4"
          playsInline
          muted
          onEnded={handleEnded}
        />
        {!playing && (
          <button
            type="button"
            className="timeline-find-hope-btn"
            onClick={handleFindHope}
          >
            Click to find hope
          </button>
        )}
      </div>
    </section>
  )
}

export default Timeline
