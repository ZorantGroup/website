import { useEffect, useState } from "react";
import { getPublishedCareerJobs } from "../lib/careersApi";
import ScrollReveal from "./ScrollReveal";

export default function HomeCareers() {
  const [jobs, setJobs] = useState([]);
  useEffect(() => { getPublishedCareerJobs().then(setJobs).catch(() => setJobs([])); }, []);
  if (!jobs.length) return null;
  return <section className="overflow-hidden bg-[#FBF8F2] py-16 sm:py-20" aria-labelledby="home-careers-title"><div className="mx-auto max-w-7xl px-5 sm:px-8"><ScrollReveal className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[2px] text-[#B58A45]">Join Zorant</p><h2 id="home-careers-title" className="mt-2 font-heading text-3xl font-bold text-[#112B3C] sm:text-4xl">Open opportunities</h2></div><a href="/careers" className="shrink-0 text-sm font-semibold text-[#B58A45] hover:underline">View all careers →</a></ScrollReveal><div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]">{jobs.map((job, index) => <ScrollReveal as="article" key={job.id} delay={index * 90} className="w-[min(84vw,22rem)] shrink-0 snap-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-bold uppercase tracking-[1.5px] text-[#B58A45]">{job.location}</p><h3 className="mt-3 font-heading text-xl font-bold text-[#112B3C]">{job.title}</h3><p className="mt-2 text-sm text-slate-500">{job.type} · {job.experience}</p>{job.salary && <p className="mt-1 text-sm font-semibold text-slate-600">{job.salary}</p>}<a href={`/careers?job=${encodeURIComponent(job.id)}`} className="mt-5 inline-flex rounded-md bg-[#C79B50] px-4 py-2 text-sm font-semibold text-white">View role →</a></ScrollReveal>)}</div></div></section>;
}
