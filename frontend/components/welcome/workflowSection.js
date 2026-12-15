import {
  Inbox,
  CopyCheck,
  Database,
  BrainCircuit,
  CheckCircle2,
} from "lucide-react";
import { commonStyles } from "../common/commonStyles";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Multi-Channel Citizen Intake",
    description:
      "Requests enter seamlessly from the public Web Form, Walk-in Counter logs, or Phone calls in either English or Malti.",
    icon: Inbox,
  },
  {
    step: "02",
    title: "Semantic Embedding & Deduplication",
    description:
      "Each message is converted into a 768-dimension vector and compared via pgvector against recent council cases to group duplicate reports.",
    icon: CopyCheck,
  },
  {
    step: "03",
    title: "Council Facts & Private RAG Lookup",
    description:
      "The engine fetches live Local Council schedules and national utility contacts alongside hybrid search over official PDF policy guides.",
    icon: Database,
  },
  {
    step: "04",
    title: "Grounded AI Triage & Citation",
    description:
      "Our local LLM classifies intent, priority, and external agencies (such as Enemalta or WSC) while drafting a source-cited bilingual reply.",
    icon: BrainCircuit,
  },
  {
    step: "05",
    title: "Deterministic Routing & Resolution",
    description:
      "Verified FAQs receive immediate cited answers, while actionable service tickets route to council staff with live status tracking for residents.",
    icon: CheckCircle2,
  },
];

export default function WorkflowSection() {
  return (
    <section
      id="how-it-works"
      className={`min-h-screen border-t border-slate-200 bg-white ${commonStyles.sectionSpacing}`}
    >
      <div className={commonStyles.pageContainer}>
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">
            System Architecture &amp; Workflow
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            How Kunsill AI Resolves Every Request
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            From raw citizen message to verified council action in five
            privacy-preserving stages.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon }) => (
            <div key={step} className={commonStyles.cardSurface}>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-800">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold tracking-widest text-slate-400">
                  STEP {step}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
