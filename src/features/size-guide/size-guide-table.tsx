import { sizeGuide } from '@/data/size-guide';

/** En móvil caben las 5 columnas sin scroll: "cm" ya va en el título y la etiqueta se oculta. */
const cell = 'px-2 py-3 whitespace-nowrap sm:px-4';
/** Las cabeceras sí pueden partirse en dos líneas ("Pecho / busto"). */
const head = 'px-2 py-3 align-bottom sm:px-4';

function Cm({ value }: { value: number | string }) {
  return (
    <>
      {value}
      <span className="hidden sm:inline"> cm</span>
    </>
  );
}

export function SizeGuideTable() {
  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full text-left text-sm sm:min-w-[520px]">
          <caption className="sr-only">Medidas por talla en centímetros</caption>
          <thead className="bg-surface font-display text-2xs tracking-wider text-gold uppercase sm:tracking-label">
            <tr>
              <th scope="col" className={head}>
                Talla
              </th>
              <th scope="col" className={head}>
                Pecho / busto
              </th>
              <th scope="col" className={head}>
                Cintura
              </th>
              <th scope="col" className={head}>
                Cadera
              </th>
              <th scope="col" className={head}>
                Largo
              </th>
            </tr>
          </thead>
          <tbody>
            {sizeGuide.map((row) => (
              <tr key={row.size} className="border-t border-line text-fg-muted">
                <th scope="row" className={`${cell} font-display font-bold text-fg`}>
                  {row.size}
                  <span className="hidden font-sans font-normal text-fg-subtle sm:inline">
                    {' '}
                    ({row.label})
                  </span>
                </th>
                <td className={cell}>
                  <Cm value={row.chestCm} />
                </td>
                <td className={cell}>
                  <Cm value={row.waistCm} />
                </td>
                <td className={cell}>
                  <Cm value={row.hipCm} />
                </td>
                <td className={cell}>
                  <Cm value={row.lengthCm} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="rounded-card border border-line p-4 text-sm text-fg-muted">
        <strong className="text-gold">KA ELITE (compresión):</strong> ajuste ceñido. Si prefieres
        algo más relajado, elige una talla más.
      </p>
    </div>
  );
}
