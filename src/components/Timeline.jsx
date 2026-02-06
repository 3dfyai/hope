import React, { useRef, useState } from 'react'
import './Timeline.css'

const Timeline = () => {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(1)

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (playing) {
      video.pause()
      setPlaying(false)
    } else {
      video.muted = false
      video.volume = volume
      video.play().catch(() => {})
      setPlaying(true)
    }
  }

  const handleEnded = () => {
    const video = videoRef.current
    if (video) video.pause()
    setPlaying(false)
  }

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value)
    setVolume(v)
    if (videoRef.current) {
      videoRef.current.volume = v
      videoRef.current.muted = v === 0
    }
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
                  onClick={togglePlay}
                  aria-label="Play video"
                >
                  <span className="timeline-play-icon" />
                </button>
              )}
              <div className="timeline-video-controls">
                <button
                  type="button"
                  className="timeline-control-btn"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? (
                    <span className="timeline-pause-icon" />
                  ) : (
                    <span className="timeline-play-icon-small" />
                  )}
                </button>
                <div className="timeline-volume-wrap">
                  <label className="timeline-volume-label" htmlFor="timeline-volume" aria-label="Volume">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                  </label>
                  <input
                    id="timeline-volume"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="timeline-volume"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Timeline
