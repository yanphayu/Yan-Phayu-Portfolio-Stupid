const COPYRIGHT_ITEMS = [
  {
    num: '01',
    title: 'Ownership & Rights',
    body: 'All original source code, custom WebGL & GLSL shaders, visual compositions, and personal portraits featured on this portfolio are © 2026 Yan Phayu. All rights reserved.',
  },
  {
    num: '02',
    title: 'Permitted Use',
    body: 'You are welcome to browse and share direct links to this portfolio for personal or recruitment review. Republishing, scraping, or commercial reuse of personal portraits or custom shader assets without written permission is prohibited.',
  },
  {
    num: '03',
    title: 'Typography & Technology',
    body: 'Engineered with React, Vite, and custom vanilla WebGL / GLSL shaders targeting 60fps. Set in Jost, licensed under the SIL Open Font License (OFL).',
  },
  {
    num: '04',
    title: 'Credits',
    body: 'Concept, art direction, and development by Yan Phayu, Computer Science student at RUPP, born in Sihanoukville, Cambodia.',
  },
];

export default function CopyrightPage() {
  return (
    <main className="copyright-page" aria-label="Copyright and Legal Notice">
      <section className="copyright-layout">
        <header className="editorial-header" style={{ '--delay': '40ms' }}>
          <div className="editorial-eyebrow">
            <span>Legal & Colophon</span>
          </div>
          <h1 className="editorial-title">© 2026 YAN PHAYU</h1>
        </header>

        <div className="editorial-flow">
          {COPYRIGHT_ITEMS.slice(0, 2).map((item, idx) => (
            <article key={item.num} className="editorial-row" style={{ '--delay': `${100 + idx * 65}ms` }}>
              <span className="editorial-num">{item.num}</span>
              <div className="editorial-content">
                <h2 className="editorial-label">{item.title}</h2>
                <p className="editorial-body">{item.body}</p>
              </div>
            </article>
          ))}

          <div className="editorial-split" style={{ '--delay': '230ms' }}>
            {COPYRIGHT_ITEMS.slice(2).map((item) => (
              <article key={item.num} className="editorial-col">
                <div className="editorial-col-head">
                  <span className="editorial-num editorial-num--sm">{item.num}</span>
                  <h2 className="editorial-label">{item.title}</h2>
                </div>
                <p className="editorial-body editorial-body--sm">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
