import { useEffect, useRef, useState } from 'react';
import { createPortfolioScene } from '../webgl/engine.js';

export default function HeroCanvas({
  name = 'YAN PHAYU',
  portraitSrc = '/portrait.png',
  altPortraitSrc = '/portrait-gold-silver.png',
  sapphirePortraitSrc = '/portrait-blue-white.png',
  page = 'home',
  theme = 'gold',
  skillsStyle = 'sphere',
  projectsStyle = 'spiral',
}) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const initialPageRef = useRef(page);
  const initialThemeRef = useRef(theme);
  const initialSkillsStyleRef = useRef(skillsStyle);
  const initialProjectsStyleRef = useRef(projectsStyle);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const scene = createPortfolioScene(canvas, {
      name,
      portraitSrc,
      altPortraitSrc,
      sapphirePortraitSrc,
      initialPage: initialPageRef.current,
      initialTheme: initialThemeRef.current,
      initialSkillsStyle: initialSkillsStyleRef.current,
      initialProjectsStyle: initialProjectsStyleRef.current,
    });

    if (!scene) {
      setWebglUnsupported(true);
      return undefined;
    }

    sceneRef.current = scene;
    window.__ypSetProjectsCamera = (orbit, zoom) => {
      scene.setProjectsCamera?.(orbit, zoom);
    };

    return () => {
      delete window.__ypSetProjectsCamera;
      sceneRef.current = null;
      scene.destroy();
    };
  }, [name, portraitSrc, altPortraitSrc, sapphirePortraitSrc]);

  useEffect(() => {
    initialPageRef.current = page;
    sceneRef.current?.setPage(page);
  }, [page]);

  useEffect(() => {
    initialThemeRef.current = theme;
    sceneRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    initialSkillsStyleRef.current = skillsStyle;
    sceneRef.current?.setSkillsStyle(skillsStyle);
  }, [skillsStyle]);

  useEffect(() => {
    initialProjectsStyleRef.current = projectsStyle;
    sceneRef.current?.setProjectsStyle(projectsStyle);
  }, [projectsStyle]);

  if (webglUnsupported) {
    return <h1 className="hero-fallback">{name}</h1>;
  }

  return <canvas ref={canvasRef} className="hero-canvas" />;
}
