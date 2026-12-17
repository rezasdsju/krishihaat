import Banner from "@/components/homepage/Banner";
import FarmerCommunitySection from "@/components/homepage/FarmerCommunitySection";
import HowKrishiHaatWorksSection from "@/components/homepage/HowKrishiHaatWorksSection";
import LatestBatchesSection from "@/components/homepage/LatestBatchesSection";

export default function Home() {
  return (
    <main>
      <Banner />
      <LatestBatchesSection />
      <HowKrishiHaatWorksSection />
      <FarmerCommunitySection />
    </main>
  );
}
