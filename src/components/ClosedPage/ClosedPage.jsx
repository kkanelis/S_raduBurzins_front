import "./ClosedPage.css";

function ClosedPage() {
  return (
    <main className="closed-page">
      <div className="closed-page__glow closed-page__glow--one" aria-hidden="true" />
      <div className="closed-page__glow closed-page__glow--two" aria-hidden="true" />
      <section className="closed-page__content" aria-labelledby="closed-title">
        <h1 id="closed-title">Radu Burziņš ir slēgts</h1>
        <p>Varbūt atgriezīsies</p>
      </section>
    </main>
  );
}

export default ClosedPage;
