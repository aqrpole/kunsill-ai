/*export default function WelcomePage() {
  return (
    <div className="p-6 text-slate-900">
      <h1 className="text-xl font-semibold">Hello from welcome (home page.js)</h1>
    </div>
  );
}*/
import HeroSection     from "@/components/welcome/heroSection";
import WorkflowSection from "@/components/welcome/workflowSection";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <WorkflowSection />
    </main>
  );
}
