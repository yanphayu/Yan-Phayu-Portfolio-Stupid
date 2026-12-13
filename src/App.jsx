import Navbar from './components/Navbar.jsx';
import HeroCanvas from './components/HeroCanvas.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import { useRouter } from './router.jsx';

export default function App() {
  const { page } = useRouter();

  return (
    <>
      <HeroCanvas
        name="YAN PHAYU"
        portraitSrc="/portrait.png"
        altPortraitSrc="/portrait-gold-silver.png"
        page={page}
      />
      <Navbar />
      {page === 'about' ? <AboutPage /> : <HomePage />}
    </>
  );
}
