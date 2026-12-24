
import type { ReactNode } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import {
  CONTACT_VISIBILITY_RULES,
  MEMBERSHIP_BENEFITS,
  type MembershipPlan,
} from "@/lib/membership";

function Block({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-card border border-line bg-canvas p-5 sm:p-6">

      <h2 className="flex items-center gap-2 font-sans text-sm font-semibold text-ink">

        <span aria-hidden className="text-primary">
          {icon}
        </span>

        {title}

      </h2>

      <div className="mt-3 text-sm text-body">
        {children}
      </div>

    </section>
  );
}

export function MembershipSummary(
  _props: { plan: MembershipPlan }
) {
  return (
    <div className="space-y-4">

      <Block
        icon={<Sparkles className="h-4 w-4" />}
        title="What your membership includes"
      >
        <ul className="list-disc space-y-1.5 pl-5">

          {MEMBERSHIP_BENEFITS.map((benefit) => (
            <li key={benefit}>{benefit}</li>
          ))}

        </ul>
      </Block>

      <Block
        icon={<ShieldCheck className="h-4 w-4" />}
        title="Contact details & privacy"
      >
        <ul className="list-disc space-y-1.5 pl-5">

          {CONTACT_VISIBILITY_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}

        </ul>
      </Block>

    </div>
  );
}
