import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import Portfolio from '../components/Portfolio';
import Skills from '../components/Skills';
import Experience from '../components/Experience';
import Resume from '../components/Resume';
import Testimonials from '../components/Testimonials';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import usePortfolio from '../hooks/usePortfolio';

export default function Home() {
  const { portfolio } = usePortfolio();
  return (
    <>
      <Navbar portfolio={portfolio} />
      <main>
        <Hero portfolio={portfolio} />
        <About portfolio={portfolio} />
        <Services services={portfolio.services} />
        <Portfolio />
        <Skills skills={portfolio.skills} />
        <Experience experience={portfolio.experience} />
        <Resume resumeUrl={portfolio.resumeUrl} name={portfolio.name} />
        <Testimonials />
        <Contact portfolio={portfolio} />
      </main>
      <Footer portfolio={portfolio} />
      <WhatsAppButton number={portfolio.whatsapp} />
    </>
  );
}
