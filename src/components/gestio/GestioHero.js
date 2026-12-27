import "./Gestio.css";

function GestioHero({ eyebrow, title, text, children }) {
  return (
    <section className="gestio-hero">
      <div className="gestio-hero-eyebrow" data-reveal>{eyebrow}</div>
      <h1 className="gestio-hero-title" data-reveal>{title}</h1>
      {text && <p className="gestio-hero-text" data-reveal="fade">{text}</p>}
      {children}
    </section>
  );
}

export default GestioHero;
