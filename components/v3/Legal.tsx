// Draft legal pages for the v3 preview. The wording is a placeholder pending legal review;
// only facts already confirmed for the store appear here.

import { BRAND, FLOW } from "./config";
import { Shell } from "./Final";
import { PageHeader } from "./PageHeader";
import { I, T } from "./ui";

export type Doc = { title: string; intro: string; sections: [string, string][] };

export const DOCS: Record<"terms" | "privacy" | "researchUse", Doc> = {
  terms: {
    title: "Terms of Service",
    intro: "These terms will govern use of the Zythex Labs store. The full text is being prepared.",
    sections: [
      ["Who can buy", `You must be ${FLOW.minAge} or older to enter the site and place an order.`],
      ["Research use only", "Every product is sold for laboratory research use only. It is not for human or veterinary use, and it is not a drug, food or cosmetic."],
      ["Orders and payment", "Orders, pricing, offers and payment terms will be set out here before the store opens."],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "This policy will explain what Zythex Labs collects and why. The full text is being prepared.",
    sections: [
      ["Verification", "The entry screen checks your age and research-use confirmation. Your date of birth and answers are not stored. Your browser keeps one flag saying you confirmed, and it is cleared when you close the browser."],
      ["Everything else", "How order, account and newsletter information is handled will be described here before the store opens."],
    ],
  },
  researchUse: {
    title: "Research Use Policy",
    intro: "Zythex Labs supplies compounds to qualified researchers for in vitro and laboratory research.",
    sections: [
      ["Intended use", "Products are for laboratory research use only. They are not for human or veterinary use, diagnosis, treatment or consumption."],
      ["Your confirmation", "By entering the site you confirm that you are a researcher purchasing for laboratory research only."],
    ],
  },
};

export function Legal({ doc }: { doc: Doc }) {
  return (
    <Shell>
      <PageHeader icon={I.shield} eyebrow="Draft: pending legal review" title={doc.title} sub={doc.intro} compact />
      <article className="mx-auto mt-10 max-w-[760px] px-4">
        <div className="rounded-[28px] bg-white p-6 sm:p-10" style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.06)" }}>
          {doc.sections.map(([h, b], i) => (
            <section key={h} className={i ? "mt-8" : ""}>
              <h2 className="text-[20px] font-extrabold tracking-[-0.02em]" style={{ color: T.ink }}>{h}</h2>
              <p className="mt-2 text-[16px] leading-relaxed" style={{ color: T.muted }}>{b}</p>
            </section>
          ))}
          <p className="mt-10 border-t pt-6 text-[14px]" style={{ borderColor: T.line, color: T.muted }}>The full text is being prepared and will replace this draft. Questions: <a className="font-semibold underline" style={{ color: T.teal }} href={`mailto:${BRAND.email}`}>{BRAND.email}</a></p>
        </div>
      </article>
    </Shell>
  );
}
