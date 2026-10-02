const TICKS = 48;

export function Hud() {
  return (
    <div className="hud" data-hud aria-hidden="true" data-nosnippet>
      <span className="hud__index" data-hud-index data-ph="01/01" />
      <span className="hud__label" data-hud-label>
        &nbsp;
      </span>
      <span className="hud__ruler" data-hud-ruler>
        {Array.from({ length: TICKS }, (_, n) => (
          <i key={n} className={n % 6 === 0 ? "hud__tick hud__tick--major" : "hud__tick"} />
        ))}
        <b className="hud__head" data-hud-head />
      </span>
      <span className="hud__pct" data-hud-pct data-ph="000" />
    </div>
  );
}
