const horizontalLabels = Array.from({ length: 41 }, (_, index) => index * 100);
const verticalLabels = Array.from({ length: 25 }, (_, index) => index * 100);

export default function ViewportRulers() {
  return (
    <div className="viewport-rulers" aria-hidden="true">
      <div className="viewport-ruler viewport-ruler-horizontal">
        {horizontalLabels.map((value) => (
          <span
            className={`viewport-ruler-label ${value === 0 ? "is-origin" : ""}`}
            key={value}
            style={{ left: value }}
          >
            {value}
          </span>
        ))}
      </div>
      <div className="viewport-ruler viewport-ruler-vertical">
        {verticalLabels.slice(1).map((value) => (
          <span className="viewport-ruler-label" key={value} style={{ top: value }}>
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}
