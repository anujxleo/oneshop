export default function Highlights({ items }) {
  return (
    <section className="highlights" id="highlights">
      {items.map((item) => (
        <article className="highlight-card" key={item.name}>
          <h3>{item.name}</h3>
          <p>{item.subtitle}</p>
        </article>
      ))}
    </section>
  );
}
