import { useId } from "react";
import "./methodologyStyle.css";

const STEPS = [
  { title: "Understanding", description: "We understand your technical requirements, process and operating environment.", x: 770, y: 210, icon: "M5 5h14v11H9l-4 4zM8 9h8M8 12h5" },
  { title: "Assessment", description: "We review site conditions, critical areas and applicable technical requirements.", x: 245, y: 530, icon: "M15 15l5 5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM7 10l2 2 4-4" },
  { title: "Planning", description: "We establish the execution methodology, resources and project deliverables.", x: 520, y: 850, icon: "M5 5h14v15H5zM8 3v4M16 3v4M5 10h14M8 14h3M13 14h3M8 17h3" },
  { title: "Execution", description: "We perform on-site activities with a structured approach and attention to detail.", x: 775, y: 1170, icon: "M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" },
  { title: "Review", description: "We evaluate observations, record findings and identify areas requiring attention.", x: 255, y: 1490, icon: "M5 4h14v16H5zM8 8h8M8 12h8M8 16l2 2 5-5" },
  { title: "Documentation", description: "We prepare technical reports and provide the agreed project deliverables.", x: 600, y: 1810, icon: "M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h6" },
] as const;

const ROUTE_HEIGHT = 2100;
const END_Y = [210, 530, 850, 1170, 1490, 1810, 2100];
const DESKTOP = [
  "M 1000 25 C 910 32 815 94 770 210",
  "M 770 210 C 650 305 760 410 815 335 C 870 245 510 280 245 530",
  "M 245 530 C 120 650 390 625 455 720 S 520 810 520 850",
  "M 520 850 C 520 990 760 850 820 1010 S 775 1145 775 1170",
  "M 775 1170 C 740 1330 330 1210 255 1490",
  "M 255 1490 C 205 1620 625 1460 650 1640 S 600 1790 600 1810",
  "M 600 1810 C 560 1930 260 1855 305 1980 C 360 2110 150 2080 0 2100",
];
const MOBILE = END_Y.map((y, i) => `M 120 ${i === 0 ? 25 : END_Y[i - 1]} L 120 ${y}`);

function Route({ mobile, gradientId }: { mobile: boolean; gradientId: string }) {
  const segments = mobile ? MOBILE : DESKTOP;
  return (
    <svg className={`methodology-route-svg ${mobile ? "methodology-route-mobile" : "methodology-route-desktop"}`} data-method-route={mobile ? "mobile" : "desktop"} viewBox={`0 0 1000 ${ROUTE_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="2100"><stop offset="0%" stopColor="#12376b"/><stop offset="55%" stopColor="#0b5497"/><stop offset="100%" stopColor="#16a6b6"/></linearGradient></defs>
      {segments.map((d, i) => <path key={`base-${i}`} className="methodology-route-base" d={d} />)}
      {segments.map((d, i) => <path key={`ink-${i}`} data-method-ink data-start-y={i === 0 ? 25 : END_Y[i - 1]} data-end-y={END_Y[i]} className="methodology-route-ink" d={d} stroke={`url(#${gradientId})`} />)}
    </svg>
  );
}

export default function Methodology() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <section id="methodology" className="about-editorial-unit methodology-stage" aria-labelledby="methodology-heading">
      <div className="methodology-scrollport">
        <header className="methodology-intro">
          <span className="methodology-eyebrow">PRECISION IN PRACTICE / 04</span>
          <h2 id="methodology-heading">Our<br />Methodology<span>.</span></h2>
          <p>From requirement to delivery.</p>
        </header>
        <div className="methodology-route">
          <Route mobile={false} gradientId={`${id}-desktop`} />
          <Route mobile gradientId={`${id}-mobile`} />
          <div className="methodology-traveller" aria-hidden="true" />
          <ol className="methodology-nodes">
            {STEPS.map((step, index) => (
              <li key={step.title} className="methodology-node" data-method-node data-node-y={step.y} style={{ left: `${step.x / 10}%`, top: `${step.y / ROUTE_HEIGHT * 100}%` }}>
                <span className="methodology-node-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={step.icon}/></svg></span>
                <div className="methodology-node-label"><span className="methodology-node-index">0{index + 1}</span><h3>{step.title}<span>.</span></h3></div>
                <p className="methodology-node-copy">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="methodology-outro"><span>06 STAGES. ONE COMMITMENT.</span><h3>Precision in every process<span>.</span></h3></div>
      </div>
    </section>
  );
}
