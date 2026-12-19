import { Button } from "@/components/ui/button";
import { AuthFooterLink, AuthPanel } from "../auth-chrome";

type LandingStepProps = {
  onGetStarted: () => void;
  onSignIn: () => void;
};

export function LandingStep({ onGetStarted, onSignIn }: LandingStepProps) {
  return (
    <AuthPanel>
      <div className="space-y-8">
        <div className="space-y-4">
          <p className=" font-semibold text-primary-500">
            A private community for women
          </p>
          <h1 className="text-display-lg text-neutral-black">
            Join 2,000+ sisters building something together.
          </h1>
          <p className="text-body text-neutral-secondary">
            Faith, career, money and rest, in one place that is actually private.
          </p>
        </div>

        <div className="space-y-4">
          <Button className="w-full" size="lg" onClick={onGetStarted}>
            Get started
          </Button>
          <div className="text-center text-body-sm text-neutral-secondary">
            <AuthFooterLink
              prompt="already have an account?"
              actionLabel="sign in"
              onAction={onSignIn}
            />
          </div>
        </div>
      </div>
    </AuthPanel>
  );
}
