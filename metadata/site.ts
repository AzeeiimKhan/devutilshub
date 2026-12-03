export const siteConfig = {
  name: "DevUtilsHub",
  // Deliberately independent of request hosts and Vercel deployment URLs.
  url: "https://devutilshub-gamma.vercel.app",
  tagline: "Developer tools that never leave your browser.",
  description:
    "Fast, privacy-first developer utilities that run entirely in your browser.",
  links: {
    github: "https://github.com/AzeeiimKhan/devutilshub",
  },
  navigation: [
    { label: "Tools", href: "/#all-tools" },
    { label: "Categories", href: "/#categories" },
  ],
} as const;
