// The error line under an onboarding form. role="alert" makes screen readers announce it.
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-[15px] text-destructive">
      {message}
    </p>
  );
}
