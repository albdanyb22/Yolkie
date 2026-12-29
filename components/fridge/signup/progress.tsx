export function OnboardingProgress({ value }: { value: number }) {
  const fill = `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
  return (
    <div aria-hidden="true" className="signup-progress-pad">
      <div className="signup-progress-track">
        <div className="signup-progress-fill" style={{ width: fill }} />
      </div>
    </div>
  );
}
