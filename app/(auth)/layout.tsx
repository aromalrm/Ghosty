import { Screen } from "@/components/brand/screen";

// Sign-in and sign-up share the dark app look. Each page draws its own top bar: sign-up
// shows its step, sign-in the mascot (features/auth/components/auth-page.tsx).
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <Screen>{children}</Screen>;
}
