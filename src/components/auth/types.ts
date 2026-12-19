import type { MembershipPlanId } from "@/lib/auth/membership-plans";

export type SignupMethod = "email" | "phone";

export type SignupStep =
  | "methods"
  | "details"
  | "otp"
  | "handle"
  | "world"
  | "business"
  | "plans"
  | "welcome";

export type SigninStep = "methods" | "form" | "two-factor";

export type AuthData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  countryIso: string;
  countryCode: string;
  password: string;
  confirmPassword: string;
  handle: string;
  interests: string[];
  runsBusiness: boolean | null;
  selectedPlan: MembershipPlanId | null;
  signupMethod: SignupMethod;
};

export const INITIAL_AUTH_DATA: AuthData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  countryIso: "NG",
  countryCode: "+234",
  password: "",
  confirmPassword: "",
  handle: "",
  interests: [],
  runsBusiness: null,
  selectedPlan: null,
  signupMethod: "email",
};

/** Progress for post-account onboarding steps on signup */
export const SIGNUP_ONBOARDING_STEPS: SignupStep[] = [
  "handle",
  "world",
  "business",
];
