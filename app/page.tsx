import type { Metadata } from "next";
import Microsite from "./microsite";
import { siteContent } from "./site-content";

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await siteContent();
  return { title: `${copy.title} | ${copy.schoolName}`, description: copy.description };
}

export default async function Home() {
  const { copy, images } = await siteContent();
  return <Microsite english={copy} images={images} />;
}
