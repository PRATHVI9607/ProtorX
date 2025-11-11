import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
  }, [light]);

  return (
    <label className="switch" title="Toggle Theme">
      <input type="checkbox" checked={light} onChange={() => setLight(!light)} />
      <span className="slider">
        <span className="sun">☀</span>
        <span className="moon">🌙</span>
      </span>
    </label>
  );
}
