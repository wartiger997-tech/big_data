import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-[1.5px] border-ink bg-sheet">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-[13px] font-bold">
            big<span className="text-rust">·</span>data
          </p>
          <p className="mt-2 max-w-sm text-[11.5px] leading-relaxed text-muted">
            An interactive, 3D-first course on big-data engineering: HDFS, MapReduce, Spark, Kafka, Flink,
            lakehouses and the IIT Madras BS Data Science syllabus. Every idea is a diagram you can step through.
          </p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.16em] text-muted-2">
            built with next.js · shadcn/ui · three.js
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Course</p>
          <ul className="mt-2 space-y-1.5 text-[12px]">
            {[
              ["/course", "All modules"],
              ["/practice", "Practice lab"],
              ["/frameworks", "Framework index"],
              ["/lab", "3D lab"],
              ["/lab/objects", "3D object guide"],
              ["/reference", "Coding reference"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-ink-2 underline-offset-4 hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">IIT Madras</p>
          <ul className="mt-2 space-y-1.5 text-[12px]">
            {[
              ["/iitm", "Programme overview"],
              ["/iitm/mad", "Modern Application Dev"],
              ["/iitm/big-data-analytics", "Big Data Analytics"],
              ["https://study.iitm.ac.in/", "Official site ↗"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-ink-2 underline-offset-4 hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line px-4 py-4 text-center text-[10px] text-muted-2">
        Independent study project · not affiliated with IIT Madras · Apache-2.0
      </div>
    </footer>
  );
}