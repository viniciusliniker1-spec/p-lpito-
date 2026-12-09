import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <section className="page">
      <h1>Página não encontrada</h1>
      <p className="muted">O endereço que você abriu não existe.</p>
      <Link className="btn btn-primary mt-4" to="/">Voltar ao início</Link>
    </section>
  );
}
