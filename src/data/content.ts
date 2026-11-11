/**
 * Single source of truth for all portfolio copy.
 * Content is migrated 1:1 from https://portfolio.nafisbd.com — change UI, not words.
 * (Fix obvious typos only; list them in docs/01-content-inventory.md.)
 */

export const site = {
  url: (process.env.NEXT_PUBLIC_APP_URL || "https://portfolio.nafisbd.com").replace(/\/$/, ""),
  name: "Nafis Mahmud Ayon",
  brand: "NafisBD",
  title: "Nafis Mahmud Ayon | Frontend Developer",
  description:
    "Frontend & Full-Stack Developer specializing in React, Next.js, TypeScript, and WordPress. Crafting fast, accessible, and high-performance web experiences.",
  ogImage: "/images/profile.png",
  twitter: "@nafis_ayon_bd",
  email: "nafismahmudayon@gmail.com",
  phone: "+880 173 323 5762",
  resume: "/resume",
  resumePdf: "/Nafis_Mahmud_Ayon_CV_Frontend.pdf",
} as const;

export type NavItem = { label: string; href: string; id?: string };

export const nav: NavItem[] = [
  { label: "Home", href: "#home", id: "home" },
  { label: "About", href: "#about", id: "about" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Projects", href: "#projects", id: "projects" },
  { label: "Blog", href: "/blog" },
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export const socials = [
  { label: "Facebook", href: "https://www.facebook.com/ayon.nafis.mahmud" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nafis-mahmud-ayon/" },
  { label: "GitHub", href: "https://github.com/NafisMahmudAyon" },
  { label: "WhatsApp", href: "https://wa.me/+8801733235762" },
] as const;

export const hero = {
  eyebrow: "Hi, I'm",
  name: "Nafis Mahmud Ayon",
  tagline:
    "A passionate Frontend Web Developer with 4 years of experience in creating user-friendly, visually appealing websites with a strong focus on UI/UX design.",
};

export const about = {
  eyebrow: "About Me",
  title: "Who am I?",
  portrait: "/images/profile.png",
  paragraphs: [
    "I'm Nafis Mahmud Ayon, a passionate Frontend Web Developer with 4 years of experience in building responsive, high-quality websites that prioritize user experience. My expertise lies in crafting visually appealing and intuitive interfaces with a strong emphasis on UI/UX design. I enjoy turning complex problems into simple, beautiful, and engaging solutions.",
    "I thrive on the challenge of staying up-to-date with the latest technologies and best practices in the industry, ensuring that every project I work on is not only functional but also cutting-edge. Whether it's creating a mobile-first design, optimizing performance, or ensuring cross-browser compatibility, I'm committed to delivering the best possible outcome for every client.",
    "When I'm not coding, you can find me exploring new design trends, contributing to open-source projects, or sharing my knowledge with the developer community.",
  ],
};

export const skills = {
  eyebrow: "Skills",
  title: "The skills, tools and technologies",
  kicker: "I am really good at",
  groups: [
    {
      name: "Front End",
      items: ["HTML", "CSS", "JS", "TS", "PHP", "Tailwind", "React", "Next.js"],
    },
    {
      name: "Back End",
      items: ["Node", "Express", "MySQL", "PostgreSQL", "MongoDB"],
    },
    {
      name: "Others",
      items: ["Git", "GitHub", "Netlify", "Vercel", "VS Code", "Figma"],
    },
  ],
};

export type ProjectFeature = {
  title: string;
  desc: string;
};

export type Project = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  image: string;
  /** "contain" for logos / non-screenshot art */
  fit?: "cover" | "contain";
  /** "scroll" for full-page landing screenshot previews that pan top-to-bottom */
  mode?: "normal" | "scroll";
  live: string;
  detail?: string;
  /** Optional detail fields mapped from legacy `public/project-data.json` */
  role?: string;
  year?: string;
  stack?: string[];
  gallery?: string[];
  body?: string[];
  markdown?: string;
  features?: ProjectFeature[];
  github?: string;
  status?: string;
  projectType?: string[];
  teamSize?: number;
  challenges?: string;
  lessons?: string;
};

export const projects = {
  eyebrow: "Projects",
  title: "Things I've built so far",
  more: { label: "See More Projects", href: "/projects" },
  items: [
    {
      slug: "comboblocks",
      title: "ComboBlocks",
      description:
        "ComboBlocks is a Gutenberg blocks library for WordPress, designed to enhance the block editor with a collection of powerful and customizable blocks. It enables users to create visually appealing and dynamic content with ease.",
      tags: ["wordpress", "gutenberg", "blocks"],
      image: "/images/projects/comboblocks.png",
      fit: "contain",
      live: "https://comboblocks.com/",
      detail: "/projects/comboblocks",
    },
    {
      slug: "real-estate-agency",
      title: "Real Estate Agency",
      description:
        "Estate Haven is a premium real estate platform showcasing luxury villas, apartments, and homes in top global locations with expert guidance and a seamless buying experience.",
      tags: ["web-design", "web-development", "digital-marketing"],
      image: "/images/projects/real-estate.png",
      mode: "scroll",
      live: "https://real-estate.nafisbd.com/",
      detail: "/projects/real-estate-agency",
    },
    {
      slug: "travel-bangladesh",
      title: "Travel Bangladesh",
      description:
        "Discover Bangladesh Tours offers immersive travel experiences across Bangladesh, featuring destinations like Cox's Bazar, the Sundarbans, and Sylhet's tea gardens. They provide services including hotel and flight bookings, transportation, and professional tour guides to ensure a seamless journey.",
      tags: ["web-design", "web-development", "digital-marketing"],
      image: "/images/projects/travel-bangladesh.png",
      mode: "scroll",
      live: "https://travel-bangladesh.nafisbd.com/",
      detail: "/projects/travel-bangladesh",
    },
    {
      slug: "real-estate-landing-page",
      title: "Real Estate Landing Page",
      description:
        "A modern and responsive real estate landing page designed to showcase properties, highlight features, and drive leads with a clean and professional UI/UX. Built with performance and SEO in mind, ensuring high conversion rates for property businesses.",
      tags: ["real-estate", "landing-page", "web-design"],
      image: "/images/projects/real-estate-landing.png",
      mode: "scroll",
      live: "https://realestate.nafisbd.com/",
      detail: "/projects/real-estate-landing-page",
    },
    {
      slug: "airbnb-landing-page",
      title: "Airbnb Landing Page",
      description:
        "A modern Airbnb-style landing page crafted with responsive design, smooth animations, and user-friendly layout to showcase rental listings and capture potential customers effectively.",
      tags: ["airbnb", "landing-page", "web-design"],
      image: "/images/projects/airbnb-landing.png",
      mode: "scroll",
      live: "https://airbnb.nafisbd.com/",
      detail: "/projects/airbnb-landing-page",
    },
  ] satisfies Project[],
};

export type Role = {
  title: string;
  company: string;
  companyUrl: string;
  employmentType?: string;
  period: string;
  location: string;
  summary: string;
  bullets?: string[];
  stack: string[];
};

export const experience = {
  eyebrow: "Experience",
  title: "Here is a quick summary of my most recent experiences",
  items: [
    {
      title: "WordPress Support Engineer (Frontend Focus)",
      company: "SeaHawk Media",
      companyUrl: "https://seahawkmedia.com",
      employmentType: "Full-time",
      period: "Jan 2026 - Oct 2026",
      location: "Remote",
      summary:
        "Debugged and fixed frontend issues (theme, layout, JavaScript, and plugin conflicts) across a portfolio of live client WordPress websites. Improved page speed and Core Web Vitals, keeping sites responsive and compatible with core WordPress updates, and worked with the agency team to deliver fast, reliable fixes and keep client UIs polished and stable.",
      bullets: [
        "Debugged and fixed frontend issues (theme, layout, JavaScript, and plugin conflicts) across a portfolio of live client WordPress websites.",
        "Improved page speed and Core Web Vitals, keeping sites responsive and compatible with core WordPress updates.",
        "Worked with the agency team to deliver fast, reliable fixes and keep client UIs polished and stable.",
      ],
      stack: ["WordPress", "HTML", "CSS", "JS", "PHP", "Core Web Vitals", "Tailwind"],
    },
    {
      title: "React Developer",
      company: "PickPlugins",
      companyUrl: "https://pickplugins.com",
      employmentType: "Full-time",
      period: "Aug 2024 - Aug 2025",
      location: "Rangpur, Bangladesh",
      summary:
        "Developed and maintained scalable React applications with reusable components and efficient state management. Integrated APIs using REST, optimized performance through lazy loading, memoization, and other best practices, and ensured code quality via testing and debugging. Collaborated with designers and backend teams to deliver responsive, high-performance web applications.",
      bullets: [
        "Developed and maintained scalable React applications with reusable components and efficient state management.",
        "Integrated APIs using REST.",
        "Optimized performance through lazy loading, memoization, and other best practices.",
        "Ensured code quality via testing and debugging.",
        "Collaborated with designers and backend teams to deliver responsive, high-performance web applications.",
      ],
      stack: ["HTML", "CSS", "JS", "React", "Next JS", "TS", "WordPress", "JSON", "API", "Tailwind"],
    },
    {
      title: "WordPress Plugin Developer",
      company: "ComboBlocks",
      companyUrl: "https://comboblocks.com",
      employmentType: "Full-time",
      period: "Jul 2023 - Jul 2024",
      location: "Rangpur, Bangladesh",
      summary:
        "Created custom Gutenberg blocks with React. Developed and maintained WordPress plugins using PHP, JavaScript, and WordPress APIs, extending functionality with custom post types, taxonomies, and shortcodes. Optimized performance and maintained compatibility with WordPress updates.",
      bullets: [
        "Created custom Gutenberg blocks with React.",
        "Developed and maintained WordPress plugins using PHP, JavaScript, and WordPress APIs.",
        "Optimized performance and maintained compatibility with WordPress updates.",
      ],
      stack: ["HTML", "CSS", "JS", "PHP", "React", "WordPress", "JSON", "API", "Tailwind"],
    },
    {
      title: "Frontend Developer",
      company: "PickPlugins",
      companyUrl: "https://pickplugins.com",
      employmentType: "Full-time",
      period: "May 2022 - Jun 2023",
      location: "Rangpur, Bangladesh",
      summary:
        "Developed web sections and landing page layouts using the Gutenberg Editor and ComboBlocks plugin. Ensured responsiveness, performance optimization, and a seamless user experience. Collaborated with designers to implement visually appealing and functional UI components.",
      bullets: [
        "Developed web sections and landing page layouts using the Gutenberg Editor and ComboBlocks plugin.",
        "Ensured responsiveness, performance optimization, and a seamless user experience.",
        "Collaborated with designers to implement visually appealing and functional UI components.",
      ],
      stack: ["HTML", "CSS", "JS", "PHP", "React", "WordPress", "JSON", "API", "Tailwind"],
    },
    {
      title: "Full Stack Web Developer",
      company: "Freelancer",
      companyUrl: "https://fiverr.com",
      period: "2020 - Present",
      location: "Worldwide",
      summary:
        "Developed Full Stack web application, Tech used React, JavaScript, PHP.",
      bullets: [
        "Developed Full Stack web application, Tech used React, JavaScript, PHP.",
      ],
      stack: ["HTML", "CSS", "JS", "PHP", "React", "WordPress", "JSON", "API", "Tailwind"],
    },
  ] satisfies Role[],
};

export const resumeCv = {
  name: "Nafis Mahmud Ayon",
  role: "Frontend Developer",
  email: "nafismahmudayon@gmail.com",
  phone: "01733235762",
  location: "Rangpur, Bangladesh",
  portrait: "/images/profile.png",
  pdfUrl: "/Nafis_Mahmud_Ayon_CV_Frontend.pdf",
  pdfFilename: "Nafis_Mahmud_Ayon_CV_Frontend.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/NafisMahmudAyon", icon: "github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/nafis-mahmud-ayon/", icon: "linkedin" },
    { label: "Portfolio", href: "https://portfolio.nafisbd.com", icon: "globe" },
  ],
  careerObjective:
    "Frontend Developer with 4+ years of experience building responsive, high-performance interfaces with React, Next.js, TypeScript, and modern CSS. Skilled in reusable component architecture, efficient state management, REST API integration, and performance optimization (lazy loading, memoization, Core Web Vitals). Experienced in translating designs into polished, accessible UIs and collaborating closely with designers and backend teams to ship reliable web applications.",
  education: [
    {
      degree: "Bachelor of Science in Computer Science and Engineering",
      institution: "National University, Bangladesh",
      year: "2021",
      result: "CGPA: 2.99",
    },
    {
      degree: "Higher Secondary Certificate",
      institution: "AERE School and College (Dhaka Board)",
      year: "2016",
      result: "GPA: 4.33",
    },
    {
      degree: "Secondary School Certificate",
      institution: "AERE School and College (Dhaka Board)",
      year: "2014",
      result: "GPA: 4.88",
    },
  ],
  skills: [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "HTML & CSS",
    "Redux",
    "Gutenberg Blocks",
    "WordPress",
    "REST & GraphQL APIs",
    "Node.js & Express",
    "MongoDB",
    "Responsive Design",
    "Performance Optimization",
    "Reusable Components",
    "Testing & Debugging",
  ],
  training: [
    {
      title: "Graphics Design",
      organization: "LEDP · Dhaka, Bangladesh",
      period: "10 Jun 2020 – 10 Sep 2020",
      topics: "Graphics Design, Adobe Illustrator, Adobe Photoshop",
    },
    {
      title: "Web Design and Development",
      organization: "LEDP · Dhaka, Bangladesh",
      period: "10 Jan 2020 – 17 Apr 2020",
      topics: "HTML, CSS, PHP, JavaScript, WordPress",
    },
  ],
  languages: [
    { name: "Bangla", reading: "Good", writing: "Good", speaking: "Good" },
    { name: "English", reading: "Good", writing: "Good", speaking: "Fair" },
  ],
  personalInfo: [
    { label: "Father's Name", value: "Ataur Rahman" },
    { label: "Mother's Name", value: "Nazma Begum" },
    { label: "Date of Birth", value: "17 January 1998" },
    { label: "Nationality", value: "Bangladeshi" },
    { label: "Permanent Address", value: "Baldipukur, Mithapukur, Rangpur" },
    { label: "Sex", value: "Male" },
    { label: "Blood Group", value: "O+" },
    { label: "Marital Status", value: "Unmarried" },
  ],
  references: [
    {
      name: "Nur Hasan",
      role: "CEO",
      company: "PickPlugins",
      mobile: "01537034053",
      email: "public.nurhasan@gmail.com",
    },
  ],
  declaration: {
    statement:
      "I hereby declare that all the information given above is true and correct to the best of my knowledge and belief.",
    signatory: "Nafis Mahmud Ayon",
    date: "1 November 2026",
  },
} as const;

export const contact = {
  eyebrow: "Get in Touch",
  headline: "Interested in working together?",
  sub: "Just drop a message",
  cta: "Contact Me",
};

export const footerLinks = [
  { label: "Resume", href: "/resume" },
  { label: "Tech Blog", href: "/blog" },
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
] as const;
