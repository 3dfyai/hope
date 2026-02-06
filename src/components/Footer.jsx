import React from 'react'
import './Footer.css'

const Footer = () => {
  return (
    <section className="footer-hope">
      <div className="footer-hope-letters">
        <span className="footer-hope-letter">H</span>
        <span className="footer-hope-letter">O</span>
        <span className="footer-hope-letter">P</span>
        <span className="footer-hope-letter">E</span>
      </div>
      <div className="footer-socials">
        <a href="https://pump.fun/CU6SMe6TYx7XJTLCXXssXMQX65STx6fpRXLbN32Zpump" target="_blank" rel="noopener noreferrer" className="footer-social-link footer-social-link-pumpfun" aria-label="Pump.fun">
          <img src="/pumpfun.png" alt="Pump.fun" />
        </a>
        <a href="https://x.com/have_hope__" target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label="X">
          <img src="/x.png" alt="X" />
        </a>
          <a href="https://dexscreener.com/solana/CU6SMe6TYx7XJTLCXXssXMQX65STx6fpRXLbN32Zpump" target="_blank" rel="noopener noreferrer" className="footer-social-link" aria-label="Dexscreener">
            <img src="/dexscreener.png" alt="Dexscreener" />
          </a>
          <a href="#pfp-generator" className="footer-social-link footer-social-link-pfp" aria-label="PFP Generator">
            <img src="/Untitled%20design%20(44).png" alt="PFP Generator" />
          </a>
        </div>
    </section>
  )
}

export default Footer
