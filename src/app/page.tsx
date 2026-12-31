import { HomeExperience } from "@/components/HomeExperience";
import { getContactEmail } from "@/lib/config";

export default function Home() {
  return <HomeExperience contactEmail={getContactEmail()} />;
}
