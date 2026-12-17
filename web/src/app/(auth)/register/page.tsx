import type { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Join KrishiHaat as a buyer to pre-order fresh harvests, or register your farmer group as an operator to sell directly without middlemen.",
  alternates: { canonical: "/register" },
  openGraph: {
    title: "Join KrishiHaat — Create an account",
    description:
      "Create a buyer account or register your farmer group to sell harvests directly on KrishiHaat.",
    url: "/register",
  },
};

export default function RegisterPage() {
  return <RegisterForm />;
}
