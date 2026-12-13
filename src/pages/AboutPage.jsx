const ABOUT_SECTIONS = {
  intro: {
    num: '01',
    title: 'Introduction',
    body: "Hey, let me introduce myself — I'm Yan Phayu. In 2026, I'm 19 years old, and I was born in Sihanoukville, Cambodia.",
  },
  background: {
    num: '02',
    title: 'Background',
    body: "It's a funny story how I ended up in computer science. After passing my BacII exam, I planned to study civil engineering at ITC — the #1 university in Cambodia. But that school is expensive. Then came the funny part: I won an IT scholarship at RUPP — and that's how I became a CS student.",
  },
  bottom: [
    {
      num: '03',
      title: 'Goals',
      body: 'Keep growing, even after the bank gives me a position.',
    },
    {
      num: '04',
      title: 'What I Love to Build',
      body: 'Fun and useful tools.',
    },
  ],
};

export default function AboutPage() {
  return (
    <main className="about-editorial" aria-label="About Yan Phayu">
      <div className="about-layout">
        {/* Left side remains completely open for the WebGL astrolabe & interactive Liquid Glass portrait */}
        <div className="about-visual-space" aria-hidden="true" />

        {/* Right side: pure borderless luxury editorial typography — zero boxes, zero cards */}
        <section className="about-copy">
          <header className="editorial-header" style={{ '--delay': '40ms' }}>
            <div className="editorial-eyebrow">
              <span className="editorial-eyebrow-rule" aria-hidden="true" />
              <span>About Me</span>
            </div>
            <h1 className="editorial-title">YAN PHAYU</h1>
          </header>

          <div className="editorial-flow">
            <article className="editorial-row" style={{ '--delay': '110ms' }}>
              <span className="editorial-num">{ABOUT_SECTIONS.intro.num}</span>
              <div className="editorial-content">
                <h2 className="editorial-label">{ABOUT_SECTIONS.intro.title}</h2>
                <p className="editorial-body">{ABOUT_SECTIONS.intro.body}</p>
              </div>
            </article>

            <article className="editorial-row" style={{ '--delay': '180ms' }}>
              <span className="editorial-num">{ABOUT_SECTIONS.background.num}</span>
              <div className="editorial-content">
                <h2 className="editorial-label">{ABOUT_SECTIONS.background.title}</h2>
                <p className="editorial-body">{ABOUT_SECTIONS.background.body}</p>
              </div>
            </article>

            <div className="editorial-split" style={{ '--delay': '250ms' }}>
              {ABOUT_SECTIONS.bottom.map((item) => (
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
      </div>
    </main>
  );
}
