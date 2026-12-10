export const siteConfig = {
  name: "DevUtilsHub",
  // Deliberately independent of request hosts and Vercel deployment URLs.
  url: "https://devutilshub-gamma.vercel.app",
  tagline: "Developer tools with browser-local processing.",
  description:
    "Fast, privacy-first developer utilities with browser-local processing of tool inputs and results.",
  links: {
    github: "https://github.com/AzeeiimKhan/devutilshub",
    githubIssues: "https://github.com/AzeeiimKhan/devutilshub/issues",
  },
  navigation: [
    { label: "Tools", href: "/#all-tools" },
    { label: "Categories", href: "/#categories" },
  ],
} as const;
