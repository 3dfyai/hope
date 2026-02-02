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
      <div className="timeline-inner">
        <div className="timeline-copy">
          <div className="tag">03 // FIND HOPE</div>
          <h2 className="timeline-title">What hope is</h2>
          <p className="timeline-lead">
            Hope isn’t wishful thinking. It’s the instinct that stays when the noise fades—the pull toward light after a long night.
          </p>
          <p>
            It’s the quiet certainty that you are built to heal. That the morning is real, and the horizon is not just ahead but already turning. We are not only surviving. We are thriving. The light is winning.
          </p>
          <p>
            Here, you don’t search for hope from the outside. You meet it—one click, one breath, one moment at a time.
          </p>
        </div>

        <div className="timeline-frame-wrap">
          <div className="timeline-frame">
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
                  className="timeline-play-btn"
                  onClick={handleFindHope}
                  aria-label="Play video"
                >
                  <span className="timeline-play-icon" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Timeline
