import { FiCheck, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { DIES_CURTS, monthGrid, monthTitle, todayISO } from "../../utils/dates";

const MAX_CHIPS = 3;

function Calendari({ year, month, occurrencesByDay, selected, onSelect, onPrev, onNext, onToday }) {
  const cells = monthGrid(year, month);
  const today = todayISO();

  return (
    <div className="calendari gestio-card">
      <div className="calendari-header">
        <h2 className="gestio-title calendari-title" aria-live="polite">{monthTitle(year, month)}</h2>
        <div className="calendari-nav">
          <button type="button" className="gestio-btn gestio-btn-secondary" onClick={onToday}>Avui</button>
          <button type="button" className="gestio-icon-btn" onClick={onPrev} aria-label="Mes anterior">
            <FiChevronLeft />
          </button>
          <button type="button" className="gestio-icon-btn" onClick={onNext} aria-label="Mes següent">
            <FiChevronRight />
          </button>
        </div>
      </div>

      <div className="calendari-grid" role="grid" aria-label={`Calendari de ${monthTitle(year, month)}`}>
        <div className="calendari-row" role="row">
          {DIES_CURTS.map((d) => (
            <div key={d} className="calendari-weekday" role="columnheader">{d}</div>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, week) => (
          <div className="calendari-row" role="row" key={week}>
            {cells.slice(week * 7, week * 7 + 7).map((cell) => {
              const items = occurrencesByDay[cell.iso] || [];
              const classes = [
                "calendari-cell",
                cell.inMonth ? "" : "calendari-cell-out",
                cell.iso === today ? "calendari-cell-today" : "",
                cell.iso === selected ? "calendari-cell-selected" : "",
              ].join(" ");
              return (
                <button
                  type="button"
                  role="gridcell"
                  key={cell.iso}
                  className={classes}
                  onClick={() => onSelect(cell.iso)}
                  aria-selected={cell.iso === selected}
                  aria-label={`${cell.day}${items.length ? `, ${items.length} reunions` : ""}`}
                >
                  <span className="calendari-day">{cell.day}</span>
                  <span className="calendari-chips">
                    {items.slice(0, MAX_CHIPS).map((o) => (
                      <span
                        key={`${o.id}-${o.ocurrencia}`}
                        className={`calendari-chip calendari-chip-${o.tipus} calendari-chip-${o.estat}`}
                      >
                        {o.estat === "finalitzada" && <FiCheck aria-hidden="true" />}
                        <span className="calendari-chip-time">{o.hora}</span> {o.titol}
                      </span>
                    ))}
                    {items.length > MAX_CHIPS && (
                      <span className="calendari-more">+{items.length - MAX_CHIPS} més</span>
                    )}
                  </span>
                  {items.length > 0 && <span className="calendari-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="calendari-legend">
        <span><span className="calendari-legend-swatch calendari-chip-espontania" /> Reunió espontània</span>
        <span><span className="calendari-legend-swatch calendari-chip-permanent" /> Reunió permanent</span>
      </div>
    </div>
  );
}

export default Calendari;
