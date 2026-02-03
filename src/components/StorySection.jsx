import React from 'react'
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
  return (
    <section className="story-section">
      <div className="story-gradient-overlay" />
      <div className="story-inner">
        <div className="story-tag">02 // AFTER THE STATIC</div>

        <motion.div
          className="story-copy"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.75 }}
        >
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

