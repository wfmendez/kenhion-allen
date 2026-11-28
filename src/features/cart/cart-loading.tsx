/**
 * Marcador neutro mientras se lee la cesta del navegador. Sin él, el HTML del servidor (y una
 * conexión lenta) mostraría "Tu cesta está vacía" aunque haya prendas guardadas.
 */
export function CartLoading() {
  return <p className="py-20 text-center text-fg-muted">Cargando tu cesta…</p>;
}
