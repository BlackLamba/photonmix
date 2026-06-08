import { I18nProvider } from './i18n/I18nContext';
import './components/components.css';
import Header from './components/Header';
import Hero from './components/Hero';
import Metrics from './components/Metrics';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import Demo from './components/Demo';
import Industries from './components/Industries';
import Pricing from './components/Pricing';
import CtaBand from './components/CtaBand';
import Footer from './components/Footer';

export default function App() {
  return (
    <I18nProvider>
      <Header />
      <main>
        <Hero />
        <Metrics />
        <Features />
        <HowItWorks />
        <Demo />
        <Industries />
        <Pricing />
        <CtaBand />
      </main>
      <Footer />
    </I18nProvider>
  );
}
