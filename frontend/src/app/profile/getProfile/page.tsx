"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Edit, LocationOn, WorkHistory } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

/* ---------------- MAIN COMPONENT ---------------- */
export default function UserProfile() {
  const [darkMode, setDarkMode] = useState(false);

  const linkBlue =
    "inline-flex items-center px-4 py-2 rounded-full bg-[#0A66C2] text-white text-sm font-medium hover:bg-[#004182] transition-colors";

  return (
    <div
      className={cn(
        "min-h-screen font-display antialiased transition-colors",
        darkMode
          ? "dark bg-[#1C1C1C] text-zinc-200"
          : "bg-[#F4F2EE] text-[#1F1F1F]"
      )}
    >
      <div className="container mx-auto max-w-none p-4 sm:p-6 lg:p-8">
        <main className="w-full max-w-none mx-auto">
          <div className="flex gap-10 mt-12">
            {/* Left Panel */}
            <section className="w-2/3 space-y-10">
              {/* HEADER */}
              <div className="bg-background-light rounded-lg shadow-md relative">
                <div className="relative h-48 md:h-56 rounded-t-lg">
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCDKarwrIUF-RZLktIRKtX-14_t6n26e0435vGmbOCzOFbxU7m5FjG_ZCYmAVCd_VDLy4hJskvgCplOhZTdq51vLeqqLA9B7WJAy2UYL9joQO0QBhTp25X-KDvqayf2ygH4xvB55Fn59aa0_4P-zLqjbz0oYAylPBOF0x98aVlZ6bQMx43pkqWkHKznv-EcpufjdIGP8XqMQfAx1aAu8sid0fdiSnEmbbhXFmi595K42s-l4_Hgqkk36LI8ZyXceyGFuivyh4KTlB0"
                    alt="Banner"
                    fill
                    className="object-cover rounded-t-lg"
                    unoptimized
                  />

                  {/* PROFILE IMAGE */}
                  <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
                    <Image
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDOWMeZzf4IkNbCA2RpwzlRPRKMslnzjgnYnlYh77r2i0QKDC5GrKDL_304mrjBcjdupSRE2buTZqmU9uyLMmLhDmBkqV5YMGRzEN26IzS5ufAl3HHNW751j5DyYCDySlNwseL8AtqyfDIqJ2Sm8Zq9L0M1EN8_DBF-_m_BRS_B-AKl8xnv0unn6j-osoE5WAkQy855E_LDEVtwEcM2zuCrHQYMkfntAFH3lcpitKsXFaQu4GFn2hzqi-70ETOrL1SYYFPIX-gpLQ"
                      alt="Sarah Johnson"
                      width={128}
                      height={128}
                      className="rounded-full border-4 border-background-light object-cover shadow-md"
                      unoptimized
                    />
                  </div>

                  {/* EDIT BUTTON */}
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm text-white py-2 px-4 rounded-lg flex items-center gap-2"
                  >
                    <Edit />
                    Edit Profile
                  </button>
                </div>

                {/* USER INFO */}
                <div className="pt-20 pb-8 px-6 text-center">
                  <h1 className="text-3xl font-bold">Sarah Johnson</h1>
                  <p className="text-lg text-[#4A4A4A] mt-1">
                    Lead Frontend Developer at TechCorp
                  </p>

                  <p className="mt-4 text-[#555] max-w-2xl mx-auto">
                    Passionate developer with 8+ years of experience in building
                    scalable, user-centric web applications.
                  </p>

                  {/* ICON ROW */}
                  <div className="mt-6 flex flex-wrap justify-center items-center gap-4">
                    <div className="flex items-center gap-2">
                      <LocationOn fontSize="small" />
                      San Francisco, CA
                    </div>
                    <div className="flex items-center gap-2">
                      <WorkHistory fontSize="small" />
                      8+ Years Experience
                    </div>
                    <a href="#" className={linkBlue}>
                      GitHub
                    </a>
                  </div>
                </div>
              </div>

              {/* JOB PREFERENCES */}
              <Section title="Job Preferences">
                <InfoRow icon="toggle_on" text="Open to Remote" />
                <div className="flex items-start gap-3">
                  <span className="material-icons-outlined mt-1">work</span>
                  <div>
                    <p className="font-semibold">Preferred Roles</p>
                    <p className="text-[#555]">
                      Frontend Developer, UI Engineer, Full-Stack Developer
                    </p>
                  </div>
                </div>
              </Section>

              {/* SKILLS */}
              <Section title="Skills">
                <div className="flex flex-wrap gap-2">
                  {[
                    "JavaScript",
                    "React",
                    "Vue.js",
                    "TypeScript",
                    "Tailwind CSS",
                    "Node.js",
                    "HTML & CSS",
                    "Figma",
                  ].map((skill) => (
                    <span
                      key={skill}
                      className="bg-[#B57C4E]/20 px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Section>

              {/* EXPERIENCE */}
              <Section title="Experience">
                <Timeline
                  items={[
                    {
                      period: "Jan 2020 – Present",
                      title: "Lead Frontend Developer, TechCorp",
                      desc: "Leading frontend architecture and design systems.",
                    },
                    {
                      period: "Jun 2017 – Dec 2019",
                      title: "Senior Software Engineer, Innovate Solutions",
                      desc: "Built scalable frontend features.",
                    },
                  ]}
                />
              </Section>

              {/* PROJECTS */}
              <Section title="Projects">
                <Project
                  title="Project Canopy"
                  desc="Collaborative code editor with Vue & WebSockets."
                  linkBlue={linkBlue}
                />
                <Project
                  title="DataViz Dashboard"
                  desc="Analytics dashboard using React & D3."
                  border
                  linkBlue={linkBlue}
                />
              </Section>

              {/* EDUCATION */}
              <Section title="Education">
                <p className="text-sm text-[#555]">2012 – 2016</p>
                <h3 className="font-semibold mt-1">
                  University of Technology
                </h3>
                <p className="text-[#555]">B.S. in Computer Science</p>
              </Section>
            </section>

            {/* Right SIDEBAR */}
            <aside className="w-1/4 space-y-4">
              <nav className="bg-background-light rounded-lg shadow-md p-6 space-y-3">
                {["Dashboard", "Profile", "Settings", "Logout"].map((item) => (
                  <a key={item} href="#" className={linkBlue + " w-full justify-center"}>
                    {item}
                  </a>
                ))}
              </nav>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ---------------- HELPERS ---------------- */
function Section({ title, children }: any) {
  return (
    <div className="bg-background-light rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {children}
    </div>
  );
}

function InfoRow({ icon, text }: any) {
  return (
    <div className="flex items-center gap-3 mb-2">
      <span className="material-icons-outlined">{icon}</span>
      {text}
    </div>
  );
}

function Timeline({ items }: any) {
  return (
    <div className="space-y-6 border-l-2 ml-2">
      {items.map((item: any, i: number) => (
        <div key={i} className="relative pl-8">
          <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-background-light" />
          <p className="text-sm text-[#555]">{item.period}</p>
          <h3 className="font-semibold mt-1">{item.title}</h3>
          <p className="text-[#555] mt-2">{item.desc}</p>
        </div>
      ))}
    </div>
  );
}

function Project({ title, desc, border = false, linkBlue }: any) {
  return (
    <div className={border ? "border-t pt-6 mt-6" : "mt-4"}>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-[#555] mt-1">{desc}</p>
      <a href="#" className={linkBlue + " mt-3"}>
        View Project →
      </a>
    </div>
  );
}
