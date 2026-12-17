import type { Metadata } from "next";
import AboutContent from "@/components/about/AboutContent";

export const metadata: Metadata = {
  title: "About — How KrishiHaat Works",
  description:
    "Learn how KrishiHaat connects verified Bangladeshi farmer groups directly with city buyers through harvest pre-orders, transparent pricing and secure payments.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About KrishiHaat — A shorter journey from soil to supper",
    description:
      "A farm-to-home harvest pre-order platform built around fair farmer income, traceable produce and fresher food.",
    url: "/about",
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
