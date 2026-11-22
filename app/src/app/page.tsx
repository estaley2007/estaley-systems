import StepLayout from "@/components/StepLayout";
import { SERVICES } from "@/lib/services";

export default function Home() {
  return (
    <StepLayout
      step={1}
      title="Which services do you have?"
      help="Pick all that apply. No account needed."
    >
      <ul>
        {SERVICES.map((service) => (
          <li
            key={service}
            className="mb-2 flex items-center justify-between rounded-lg border-[1.5px] border-line bg-white px-4 py-[13px] font-sans"
          >
            {service}
            <span className="text-sm text-muted">Add</span>
          </li>
        ))}
      </ul>
    </StepLayout>
  );
}
