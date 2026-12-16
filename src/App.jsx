import { useCallback, useEffect, useState } from 'react';
import { fetchSettings } from './api/portfolioApi.js';
import Navbar from './components/Navbar.jsx';
import HeroCanvas from './components/HeroCanvas.jsx';
import IntroCurtain from './components/IntroCurtain.jsx';
import {
  getCachedProjectsStyle,
  isValidProjectsStyle,
  setCachedProjectsStyle,
} from './data/projectStyles.js';
import {
  getCachedSkillsStyle,
  isValidSkillsStyle,
  setCachedSkillsStyle,
} from './data/skillStyles.js';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import SkillsPage from './pages/SkillsPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import CopyrightPage from './pages/CopyrightPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import { useRouter } from './router.jsx';
import { useTheme } from './theme.jsx';

export default function App() {
  const { page, navSeq } = useRouter();
  const { theme } = useTheme();
  const [skillsStyle, setSkillsStyleState] = useState(getCachedSkillsStyle);
  const [projectsStyle, setProjectsStyleState] = useState(getCachedProjectsStyle);

  const handleSetSkillsStyle = useCallback((nextStyle) => {
    if (!isValidSkillsStyle(nextStyle)) return;
    setSkillsStyleState(nextStyle);
    setCachedSkillsStyle(nextStyle);
  }, []);

  const handleSetProjectsStyle = useCallback((nextStyle) => {
    if (!isValidProjectsStyle(nextStyle)) return;
    setProjectsStyleState(nextStyle);
    setCachedProjectsStyle(nextStyle);
  }, []);

  useEffect(() => {
    let active = true;
    fetchSettings()
      .then((settings) => {
        if (!active) return;
        if (isValidSkillsStyle(settings?.skillsStyle)) {
          setSkillsStyleState(settings.skillsStyle);
          setCachedSkillsStyle(settings.skillsStyle);
        }
        if (isValidProjectsStyle(settings?.projectsStyle)) {
          setProjectsStyleState(settings.projectsStyle);
          setCachedProjectsStyle(settings.projectsStyle);
        }
      })
      .catch(() => {
        // Keep cached/default styles when API is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const renderPageComponent = () => {
    switch (page) {
      case 'about':
        return <AboutPage />;
      case 'skills':
        return <SkillsPage skillsStyle={skillsStyle} />;
      case 'projects':
        return <ProjectsPage projectsStyle={projectsStyle} />;
      case 'contact':
        return <ContactPage />;
      case 'copyright':
        return <CopyrightPage />;
      case 'admin':
        return (
          <AdminPage
            skillsStyle={skillsStyle}
            onChangeSkillsStyle={handleSetSkillsStyle}
            projectsStyle={projectsStyle}
            onChangeProjectsStyle={handleSetProjectsStyle}
          />
        );
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      <HeroCanvas
        name="YAN PHAYU"
        portraitSrc="/portrait.png"
        altPortraitSrc="/portrait-gold-silver.png"
        sapphirePortraitSrc="/portrait-blue-white.png"
        page={page}
        theme={theme}
        skillsStyle={skillsStyle}
        projectsStyle={projectsStyle}
      />
      {page !== 'admin' && <Navbar />}

      <div className="page-stage">
        <div key={`${page}-${navSeq}`} className={`page-layer${navSeq > 0 ? ' page-layer--settle' : ''}`}>
          {renderPageComponent()}
        </div>
      </div>
      <IntroCurtain />
    </>
  );
}
