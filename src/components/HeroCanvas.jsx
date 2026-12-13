import { useEffect, useRef, useState } from 'react';
import { createPortfolioScene } from '../webgl/engine.js';

export default function HeroCanvas({
  name = 'YAN PHAYU',
  portraitSrc = '/portrait.png',
  altPortraitSrc = '/portrait-gold-silver.png',
  sapphirePortraitSrc = '/portrait-blue-white.png',
  page = 'home',
  theme = 'gold',
}) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const initialPageRef = useRef(page);
  const initialThemeRef = useRef(theme);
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
    });

    if (!scene) {
      setWebglUnsupported(true);
      return undefined;
    }

    sceneRef.current = scene;

    return () => {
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

  if (webglUnsupported) {
    return <h1 className="hero-fallback">{name}</h1>;
  }

  return <canvas ref={canvasRef} className="hero-canvas" />;
}
