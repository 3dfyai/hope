import React, { useEffect } from 'react'
import './CustomCursor.css'

const CustomCursor = () => {
  useEffect(() => {
    const cursor = document.getElementById('custom-cursor')
    
    const handleMouseMove = (e) => {
      if (cursor) {
        cursor.style.left = e.clientX + 'px'
        cursor.style.top = e.clientY + 'px'
      }
    }

    document.addEventListener('mousemove', handleMouseMove)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return <div id="custom-cursor" aria-hidden="true"></div>
}

export default CustomCursor
