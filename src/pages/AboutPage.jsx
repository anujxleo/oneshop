export default function AboutPage() {
  return (
    <main className="page page--narrow">
      <section className="content-panel">
        <span className="section-heading__eyebrow">About OneShop</span>
        <h1>Built to make phone shopping feel simpler and more trustworthy.</h1>
        <p>
          This refactor turns the old one-page storefront into a cleaner React experience with
          reusable components, responsive sections, better visual hierarchy, and a more familiar
          marketplace-style layout.
        </p>
        <p>
          The UI follows an Amazon-inspired direction with a dark sticky header, bright content
          surface, product-first layout, strong search placement, and premium card spacing to help
          customers browse quickly.
        </p>
        <p>
          Affiliate-driven product recommendations still fit naturally here, but the presentation
          is now easier to maintain, extend, and connect to a MERN backend later.
        </p>
      </section>
    </main>
  );
}
