import { useState } from 'react'

export function LandingPage() {
  const [activeStep, setActiveStep] = useState<number | null>(null)

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="landing-page">
      {/* Header */}
      <header className="landing-header">
        <div className="header-container">
          <div className="logo-section">
            <h1 className="header-logo">SecureConnect</h1>
          </div>
          <nav className="header-nav">
            <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a>
            <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}>How It Works</a>
            <a href="#security" onClick={(e) => { e.preventDefault(); scrollToSection('security'); }}>Security</a>
            <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('faq'); }}>FAQ</a>
            <div className="header-cta">
              <appkit-button />
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section" id="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Experience the Future of <span className="gradient-text">Secure Web3</span> Connections
            </h1>
            <p className="hero-subtitle">
              Connect your wallet with confidence. SecureConnect provides state-of-the-art wallet verification 
              and seamless blockchain interactions for unparalleled security and peace of mind.
            </p>
            <div className="hero-cta">
              <appkit-button />
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">5M+</div>
                <div className="stat-label">Wallets Connected</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">99%</div>
                <div className="stat-label">Security Score</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">100%</div>
                <div className="stat-label">Network Reliability</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <div className="section-container">
          <h2 className="section-title">Platform Features</h2>
          <p className="section-subtitle">Advanced security features and seamless wallet management</p>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3 className="feature-title">Wallet Security</h3>
              <p className="feature-description">
                Advanced multi-factor verification ensures your wallet's security with real-time monitoring
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Gas Optimization</h3>
              <p className="feature-description">
                Smart gas estimation and optimization to minimize transaction costs
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌐</div>
              <h3 className="feature-title">Multi-Network</h3>
              <p className="feature-description">
                Connect to multiple blockchain networks seamlessly with one interface
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3 className="feature-title">Transaction Analytics</h3>
              <p className="feature-description">
                Comprehensive transaction history and analytics for better asset management
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3 className="feature-title">Security Certificates</h3>
              <p className="feature-description">
                Blockchain-verified security certificates for enhanced trust and verification
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔗</div>
              <h3 className="feature-title">Smart Contracts</h3>
              <p className="feature-description">
                Interact with smart contracts directly from your wallet with ease
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section" id="how-it-works">
        <div className="section-container">
          <h2 className="section-title">How SecureConnect Works</h2>
          <div className="steps-container">
            <div 
              className={`step-card ${activeStep === 1 ? 'active' : ''}`}
              onClick={() => setActiveStep(activeStep === 1 ? null : 1)}
            >
              <div className="step-number">1</div>
              <h3 className="step-title">Connect Wallet</h3>
              <p className="step-description">
                Securely connect your Web3 wallet with one click. Support for all major wallet providers.
              </p>
            </div>
            <div 
              className={`step-card ${activeStep === 2 ? 'active' : ''}`}
              onClick={() => setActiveStep(activeStep === 2 ? null : 2)}
            >
              <div className="step-number">2</div>
              <h3 className="step-title">Verify Security</h3>
              <p className="step-description">
                Instant security scan of your wallet with advanced multi-factor verification and real-time analysis.
              </p>
            </div>
            <div 
              className={`step-card ${activeStep === 3 ? 'active' : ''}`}
              onClick={() => setActiveStep(activeStep === 3 ? null : 3)}
            >
              <div className="step-number">3</div>
              <h3 className="step-title">Access Platform</h3>
              <p className="step-description">
                Start managing your assets, sending transactions, and interacting with smart contracts seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="security-section" id="security">
        <div className="section-container">
          <h2 className="section-title">Advanced Security Features</h2>
          <div className="security-grid">
            <div className="security-card">
              <div className="security-badge">gas-free</div>
              <h3 className="security-title">Security Metrics</h3>
              <p className="security-description">Real-time security scoring and risk assessment</p>
            </div>
            <div className="security-card">
              <div className="security-badge">gas-free</div>
              <h3 className="security-title">PDF Report & Certificate</h3>
              <p className="security-description">Detailed security analysis report with recommendations</p>
            </div>
            <div className="security-card">
              <div className="security-badge">gas-free</div>
              <h3 className="security-title">Certificate Preview</h3>
              <p className="security-description">Blockchain-verified security certificates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="section-container">
          <h2 className="section-title">Trusted by Thousands</h2>
          <p className="section-subtitle">Join the growing community of users who trust SecureConnect</p>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-number">5,000,000+</div>
              <div className="stat-card-label">Total Wallets Connected</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-number">99%</div>
              <div className="stat-card-label">Security Score Average</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-number">100%</div>
              <div className="stat-card-label">Network Reliability</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-number">5,200,000+</div>
              <div className="stat-card-label">Active Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section" id="faq">
        <div className="section-container">
          <h2 className="section-title">Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h3 className="faq-question">Is my wallet safe with SecureConnect?</h3>
              <p className="faq-answer">
                Yes, SecureConnect uses state-of-the-art security measures including multi-factor verification, 
                encrypted connections, and blockchain-verified certificates to ensure your wallet's safety.
              </p>
            </div>
            <div className="faq-item">
              <h3 className="faq-question">What networks does SecureConnect support?</h3>
              <p className="faq-answer">
                SecureConnect supports multiple blockchain networks including Ethereum, Arbitrum, Sepolia, 
                and many more. You can easily switch between networks.
              </p>
            </div>
            <div className="faq-item">
              <h3 className="faq-question">Can I interact with smart contracts?</h3>
              <p className="faq-answer">
                Absolutely! SecureConnect provides a seamless interface to read from and write to smart contracts 
                directly from your connected wallet.
              </p>
            </div>
            <div className="faq-item">
              <h3 className="faq-question">Is SecureConnect free to use?</h3>
              <p className="faq-answer">
                Yes, SecureConnect is free to use. You only pay for blockchain transaction fees, which are 
                standard network fees, not additional charges from SecureConnect.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="section-container">
          <h2 className="cta-title">Ready to Revolutionize Your Web3 Experience?</h2>
          <p className="cta-subtitle">
            Join SecureConnect today and experience secure wallet connections, advanced security, 
            and a new era of blockchain interactions.
          </p>
          <div className="cta-button">
            <appkit-button />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-section">
            <h3 className="footer-logo">SecureConnect</h3>
            <p className="footer-tagline">Making Web3 wallet connections secure and seamless</p>
          </div>
          <div className="footer-section">
            <h4 className="footer-title">Product</h4>
            <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a>
            <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}>How It Works</a>
            <a href="#security" onClick={(e) => { e.preventDefault(); scrollToSection('security'); }}>Security</a>
          </div>
          <div className="footer-section">
            <h4 className="footer-title">Company</h4>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#privacy">Privacy Policy</a>
          </div>
          <div className="footer-section">
            <h4 className="footer-title">Resources</h4>
            <a href="#docs">Documentation</a>
            <a href="#support">Support</a>
            <a href="#blog">Blog</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 SecureConnect. All rights reserved. Developed in December 2025</p>
        </div>
      </footer>
    </div>
  )
}

