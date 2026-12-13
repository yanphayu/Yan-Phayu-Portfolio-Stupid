const CONTACT_LINKS = [
  {
    num: '01',
    label: 'Email',
    value: 'yanphayu@gmail.com',
    href: 'mailto:yanphayu@gmail.com',
    external: false,
  },
  {
    num: '02',
    label: 'GitHub',
    value: 'github.com/yanphayu',
    href: 'https://github.com/yanphayu',
    external: true,
  },
  {
    num: '03',
    label: 'Telegram',
    value: '@yanphayu',
    href: 'https://t.me/yanphayu',
    external: true,
  },
];

export default function ContactPage() {
  return (
    <main className="contact-page" aria-label="Contact Yan Phayu">
      <section className="contact-layout">
        <header className="editorial-header" style={{ '--delay': '40ms' }}>
          <div className="editorial-eyebrow">
            <span>Contact</span>
          </div>
          <h1 className="editorial-title">GET IN TOUCH</h1>
          <p className="contact-lead">
            Have a fun tool idea, collaboration, or opportunity? Reach out directly.
          </p>
        </header>

        <div className="editorial-flow">
          {CONTACT_LINKS.map((item, idx) => (
            <div key={item.num} className="editorial-row" style={{ '--delay': `${110 + idx * 65}ms` }}>
              <span className="editorial-num">{item.num}</span>
              <div className="editorial-content">
                <h2 className="editorial-label">{item.label}</h2>
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className="contact-link"
                >
                  {item.value}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
