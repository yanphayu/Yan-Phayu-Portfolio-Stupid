import Navbar from './components/Navbar.jsx';
import HeroCanvas from './components/HeroCanvas.jsx';
import IntroCurtain from './components/IntroCurtain.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import SkillsPage from './pages/SkillsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import CopyrightPage from './pages/CopyrightPage.jsx';
import { useRouter } from './router.jsx';
import { useTheme } from './theme.jsx';

function renderPageComponent(page) {
  switch (page) {
    case 'about':
      return <AboutPage />;
    case 'skills':
      return <SkillsPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'contact':
      return <ContactPage />;
    case 'copyright':
      return <CopyrightPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  const { page, navSeq } = useRouter();
  const { theme } = useTheme();

  return (
    <>
      <HeroCanvas
        name="YAN PHAYU"
        portraitSrc="/portrait.png"
        altPortraitSrc="/portrait-gold-silver.png"
        sapphirePortraitSrc="/portrait-blue-white.png"
        page={page}
        theme={theme}
      />
      <Navbar />

      <div className="page-stage">
        <div key={`${page}-${navSeq}`} className={`page-layer${navSeq > 0 ? ' page-layer--settle' : ''}`}>
          {renderPageComponent(page)}
        </div>
      </div>
      <IntroCurtain />
    </>
  );
}
