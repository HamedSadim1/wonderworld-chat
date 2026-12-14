import { Architecture } from "./sections/Architecture";
import { Counters } from "./sections/Counters";
import { Districts } from "./sections/Districts";
import { Documents } from "./sections/Documents";
import { Facts } from "./sections/Facts";
import { Hero } from "./sections/Hero";
import { HowItWorks } from "./sections/HowItWorks";
import { Questions } from "./sections/Questions";
import { SourcesContact } from "./sections/SourcesContact";

type LandingPageProps = {
  onAsk: (prompt?: string) => void;
};

export const LandingPage = ({ onAsk }: LandingPageProps) => {
  return (
    <div className="bg-paper">
      <Hero onAsk={onAsk} />
      <Facts />
      <Questions onAsk={onAsk} />
      <Counters />
      <Documents />
      <Districts />
      <HowItWorks />
      <Architecture />
      <SourcesContact />
    </div>
  );
};
