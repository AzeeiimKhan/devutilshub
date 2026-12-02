import { HomePage } from "@/features/home/home-page";
import { homeTitle, pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";

export const metadata = pageMetadata(homeTitle, siteConfig.description, "/");

export default function Page() {
  return <HomePage />;
}
