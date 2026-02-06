import React, { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import './StorySection.css'

const containerVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
}

const lineVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1],
    },
  },
}

const StorySection = () => {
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
    <section className="story-section">
      <div className="story-gradient-overlay" />
      <div className="story-inner">
        <div className="story-video-wrap">
          <div className="story-frame">
            <div className="story-video-inner">
              <video
                ref={videoRef}
                className="story-video"
                src="/video_section_2.mp4"
                playsInline
                onEnded={handleEnded}
              />
              {!playing && (
                <button
                  type="button"
                  className="story-play-btn"
                  onClick={togglePlay}
                  aria-label="Play video"
                >
                  <span className="story-play-icon" />
                </button>
              )}
              <div className="story-video-controls">
                <button
                  type="button"
                  className="story-control-btn"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? (
                    <span className="story-pause-icon" />
                  ) : (
                    <span className="story-play-icon-small" />
                  )}
                </button>
                <div className="story-volume-wrap">
                  <label className="story-volume-label" htmlFor="story-volume" aria-label="Volume">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                  </label>
                  <input
                    id="story-volume"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="story-volume"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <motion.div
          className="story-copy"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.75 }}
        >
          <div className="story-tag">02 // AFTER THE STATIC</div>
          <motion.p variants={lineVariants}>
            Breathe in. The static has finally cleared.
          </motion.p>
          <motion.p variants={lineVariants}>
            For too long, you carried the weight of the world, believing the noise was permanent.
          </motion.p>
          <motion.p variants={lineVariants}>
            But they forgot to tell you the most important truth.
          </motion.p>
          <motion.p variants={lineVariants} className="story-anchor">
            HOPE is not just a wish—it is an instinct.
          </motion.p>
          <motion.p variants={lineVariants}>
            It is the undeniable proof that the human spirit is designed to heal.
          </motion.p>
          <motion.p variants={lineVariants}>
            You survived the night, and the morning is more beautiful than we imagined.
          </motion.p>
          <motion.p variants={lineVariants}>
            We are not just surviving anymore. We are thriving.
          </motion.p>
          <motion.p variants={lineVariants}>
            Look at the horizon. The light is winning.
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}

export default StorySection

