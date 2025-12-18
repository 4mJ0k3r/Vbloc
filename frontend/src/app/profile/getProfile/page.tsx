"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Edit, LocationOn, WorkHistory } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

// MAIN COMPONENT
export default function UserProfile() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div
      className={cn(
        "min-h-screen font-display antialiased transition-colors",
        darkMode
          ? "dark bg-[#1C1C1C] text-zinc-200"
          : "bg-[#EFECE3] text-[#1F1F1F]"
      )}
    >
      <div className="container mx-auto max-w-none p-4 sm:p-6 lg:p-8">
        <main className="w-full max-w-none mx-auto">

          {/* TOP-LEFT BACK BUTTON */}
          <BackButton />

          <div className="flex gap-6 mt-10">

            {/* LEFT SIDEBAR */}
            <aside className="w-1/4 space-y-8">
              <nav className="bg-[#EFECE3] rounded-lg shadow-md p-6 space-y-4">
                {["Dashboard", "Profile", "Settings", "Logout"].map((item) => (
                  <a
                    key={item}
                    href="#"
                    className="block text-[#1F1F1F] hover:text-[#B57C4E] transition-colors duration-200"
                  >
                    {item}
                  </a>
                ))}
              </nav>
            </aside>

            {/* RIGHT PANEL MAIN CONTENT */}
            <section className="w-3/4 space-y-8">

              {/* HEADER */}
              <div className="bg-[#EFECE3] rounded-lg shadow-md relative hover:shadow-lg transition-shadow duration-200">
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
                      className="rounded-full border-4 border-[#EFECE3] object-cover shadow-md"
                      unoptimized
                    />
                  </div>

                  {/* EDIT BUTTON */}
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-black/40 transition-colors"
                  >
                    <Edit className="text-xl" />
                    <span>Edit Profile</span>
                  </button>
                </div>

                {/* USER INFO */}
                <div className="pt-20 pb-8 px-6 text-center">
                  <h1 className="text-3xl font-bold text-[#1F1F1F]">Sarah Johnson</h1>
                  <p className="text-lg text-[#4A4A4A] mt-1">
                    Lead Frontend Developer at TechCorp
                  </p>
                  <p className="mt-4 text-[#555] max-w-2xl mx-auto">
                    Passionate developer with 8+ years of experience in creating
                    beautiful, responsive, and user-centric web applications.
                    Specializing in modern JavaScript frameworks.
                  </p>

                  {/* ICON ROW */}
                  <div className="mt-6 flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-[#4A4A4A]">
                    <div className="flex items-center gap-2">
                      <LocationOn fontSize="small" />
                      <span>San Francisco, CA</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <WorkHistory fontSize="small" />
                      <span>8+ Years of Experience</span>
                    </div>
                    <a
                      href="#"
                      className="flex items-center gap-2 text-[#B57C4E] hover:text-[#C4956E] hover:underline transition-colors"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
              </div>

              {/* JOB PREFERENCES */}
              <Section title="Job Preferences">
                <InfoRow icon="toggle_on" text="Open to Remote" />
                <div className="flex items-start gap-3">
                  <span className="material-icons-outlined text-[#B57C4E] mt-1">work</span>
                  <div>
                    <p className="font-semibold text-[#1F1F1F]">Preferred Roles</p>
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
                    "JavaScript (ES6+)",
                    "React",
                    "Vue.js",
                    "TypeScript",
                    "Tailwind CSS",
                    "Node.js",
                    "HTML5 & CSS3",
                    "Figma",
                  ].map((skill) => (
                    <span
                      key={skill}
                      className="bg-[#B57C4E]/20 text-[#1F1F1F] font-medium py-1 px-3 rounded-full text-sm"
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
                      period: "Jan 2020 - Present",
                      title: "Lead Frontend Developer, TechCorp",
                      desc: "Leading the frontend team to build and maintain a scalable design system.",
                      active: true,
                    },
                    {
                      period: "Jun 2017 - Dec 2019",
                      title: "Senior Software Engineer, Innovate Solutions",
                      desc: "Developed customer-facing features for a high-traffic platform.",
                      active: false,
                    },
                  ]}
                />
              </Section>

              {/* PROJECTS */}
              <Section title="Projects">
                <Project
                  title="Project Canopy"
                  desc="A collaborative code editor built with Vue.js and WebSockets."
                />
                <Project
                  title="DataViz Dashboard"
                  desc="Financial analytics dashboard using D3.js and React."
                  border
                />
              </Section>

              {/* EDUCATION */}
              <Section title="Education">
                <div>
                  <p className="text-[#555] text-sm">2012 - 2016</p>
                  <h3 className="font-semibold text-[#1F1F1F] mt-1">
                    University of Technology
                  </h3>
                  <p className="text-[#555]">B.S. in Computer Science</p>
                </div>
              </Section>

            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ------------- BACK BUTTON COMPONENT ------------- */
function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="
        fixed top-5 left-5
        w-6 h-6
        flex items-center justify-center
        rounded-full
        bg-[#EFECE3]
        shadow-md
        hover:bg-[#E6E0D9]
        transition-all
      "
    >
      <ArrowBackIosNewIcon className="text-[#1F1F1F] !w-2.5 !h-2.5" />
    </button>
  );
}

/* ------------- HELPER COMPONENTS ------------- */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#EFECE3] rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
      <h2 className="text-xl font-bold text-[#1F1F1F] mb-4">{title}</h2>
      {children}
    </div>
  );
}

function InfoRow({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-3 mb-2">
      <span className="material-icons-outlined text-[#B57C4E]">{icon}</span>
      <span className="text-[#1F1F1F]">{text}</span>
    </div>
  );
}

function Timeline({
  items,
}: {
  items: { period: string; title: string; desc: string; active?: boolean }[];
}) {
  return (
    <div className="space-y-6 border-l-2 border-[#B57C4E] ml-2">
      {items.map((item, i) => (
        <div key={i} className="relative pl-8">
          <div
            className={cn(
              "absolute -left-[9px] top-1 w-4 h-4 border-2 rounded-full",
              "border-[#B57C4E] bg-[#EFECE3]"
            )}
          />
          <p className="text-[#555] text-sm">{item.period}</p>
          <h3 className="font-semibold text-[#1F1F1F] mt-1">{item.title}</h3>
          <p className="text-[#555] mt-2">{item.desc}</p>
        </div>
      ))}
    </div>
  );
}

function Project({ title, desc, border = false }: { title: string; desc: string; border?: boolean }) {
  return (
    <div className={border ? "border-t border-[#B57C4E] pt-6 mt-6" : "mt-4"}>
      <h3 className="font-semibold text-[#1F1F1F]">{title}</h3>
      <p className="text-[#555] mt-1">{desc}</p>
      <a
        href="#"
        className="text-sm text-[#B57C4E] hover:text-[#C4956E] hover:underline mt-2 inline-block transition-colors"
      >
        View Project →
      </a>
    </div>
  );
}
