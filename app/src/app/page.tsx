import StepLayout from "@/components/StepLayout";

export default function Home() {
  return (
    <StepLayout
      step={1}
      title="Which services do you have?"
      help="Pick all that apply. No account needed."
    />
  );
}
