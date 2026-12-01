import { useEffect } from 'react';
import { About } from './components/About.jsx';
import { Contact } from './components/contact/Contact.jsx';
import { Footer } from './components/Footer.jsx';
import { Hero } from './components/hero/Hero.jsx';
import { LightboxProvider } from './components/lightbox/LightboxContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Portfolio } from './components/portfolio/Portfolio.jsx';
import { Services } from './components/Services.jsx';
import { Testimonials } from './components/Testimonials.jsx';

export function Site() {
  // Returning from the studio route lands at the top of the public page.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <LightboxProvider>
      <div className="grain relative">
        <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-bone focus:px-4 focus:py-2 focus:text-obsidian">
          Skip to content
        </a>
        <Navbar />
        <main>
          <Hero />
          <Portfolio />
          <Services />
          <About />
          <Testimonials />
          <Contact />
        </main>
        <Footer />
      </div>
    </LightboxProvider>
  );
}
