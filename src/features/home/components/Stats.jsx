import { useEffect, useState } from "react";
import useFetch from "../../../hooks/useFetch";
import { isActiveJob } from "../../../utils";

function CountUp({ value }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const t = setTimeout(() => setN(value), 0);
      return () => clearTimeout(t);
    }
    const duration = 1200;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{n.toLocaleString("en-US")}+</>;
}

function Stats() {
  const jobs = useFetch("/jobs");
  const companies = useFetch("/companies");
  const applications = useFetch("/applications");
  const loading = jobs.loading || companies.loading || applications.loading;
  const error = jobs.error || companies.error || applications.error;
  const data = loading ? null : [
    { id: "jobs", label: "Open roles", value: (jobs.data || []).filter(isActiveJob).length, icon: "fa-briefcase" },
    { id: "companies", label: "Hiring companies", value: companies.data?.length || 0, icon: "fa-building" },
    { id: "applications", label: "Applications tracked", value: applications.data?.length || 0, icon: "fa-user-check" },
  ];

  return (
    <section className="stats-section">
      <div className="container">
        <div className="row g-3">
          {(loading ? [1, 2, 3] : data || []).map((s, i) => (
            <div className="col-12 col-md-4" key={s.id ?? i}>
              <div className="stat-card">
                {loading ? (
                  <div className="placeholder-glow w-100">
                    <span className="placeholder col-6 mb-2"></span>
                    <span className="placeholder col-4"></span>
                  </div>
                ) : (
                  <>
                    <div className="stat-icon">
                      <i className={`fa-solid ${s.icon}`}></i>
                    </div>
                    <div>
                      <div className="stat-value">
                        <CountUp value={s.value} />
                      </div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
        {error && <p className="text-center text-danger small mt-3 mb-0">Live counts are unavailable. Start the data server with <code>npm run server</code>.</p>}
      </div>
    </section>
  );
}

export default Stats;
