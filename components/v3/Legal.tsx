// Draft legal pages for the v3 preview. The wording is a placeholder pending legal review;
// only facts already confirmed for the store appear here.

import { BRAND, FLOW, LINKS } from "./config";
import { Logo, T } from "./ui";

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
    <div className="v3 min-h-[100dvh] font-[family-name:var(--font-jakarta)]" style={{ background: T.mist, color: T.ink }}>
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:py-16">
        <a href={LINKS.home} aria-label="Zythex Labs home"><Logo className="h-7 w-auto" /></a>
        <p className="mt-10 inline-flex rounded-full px-3 py-1.5 text-[12.5px] font-bold" style={{ background: "#FFF4E5", color: "#8A4B00" }}>Draft: pending legal review</p>
        <h1 className="mt-4 text-[clamp(32px,8vw,48px)] font-extrabold leading-[1.04] tracking-[-0.045em]">{doc.title}</h1>
        <p className="mt-4 text-[16px] leading-relaxed" style={{ color: T.muted }}>{doc.intro}</p>
        {doc.sections.map(([h, b]) => (
          <section key={h} className="mt-8">
            <h2 className="text-[20px] font-extrabold tracking-[-0.02em]">{h}</h2>
            <p className="mt-2 text-[16px] leading-relaxed" style={{ color: T.muted }}>{b}</p>
          </section>
        ))}
        <p className="mt-12 border-t pt-6 text-[14px]" style={{ borderColor: T.line, color: T.muted }}>Questions: <a className="font-semibold underline" href={`mailto:${BRAND.email}`}>{BRAND.email}</a></p>
      </main>
    </div>
  );
}
