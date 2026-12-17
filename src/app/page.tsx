import { LandingExperience } from "@/components/landing/LandingExperience";
import { SmoothScrollProvider } from "@/components/landing/SmoothScrollProvider";

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <LandingExperience />
    </SmoothScrollProvider>
  );
}
