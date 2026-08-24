import { Container } from "@/src/components/ui/container";

const questions = [
  ["What does VAULTED sell?", "The current catalog contains 117 published products across card protection, graded storage, binder systems, comic protection, and coin and stamp storage."],
  ["Do you sell collectibles or random packs?", "No. VAULTED lists protection and storage supplies only. It does not display or sell collectibles, random packs, blind boxes, raffles, breaks or chance products."],
  ["How should I choose a size?", "Compare the dimensions, capacity and compatibility on the product page with the item or existing holder you intend to protect."],
  ["How long does delivery take?", "Orders are normally processed in 1–3 business days. Estimated carrier transit is 3–8 business days after processing."],
  ["What is the return window?", "Eligible return requests must be submitted within 7 calendar days after delivery. Review Returns & Refunds for condition, shipping and refund details."],
] as const;

export default function FaqPage() {
  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
        <header>
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Help</p>
          <h1 className="mt-4 text-6xl leading-[0.95] tracking-[-0.045em] md:text-8xl">Frequently asked questions</h1>
        </header>
        <div className="border-t border-[var(--archive-line)]">
          {questions.map(([question, answer], index) => (
            <details key={question} open={index === 0} className="group border-b border-[var(--archive-line)] py-6">
              <summary className="cursor-pointer list-none text-xl font-bold">{question}</summary>
              <p className="mt-4 max-w-2xl leading-7 text-[var(--graphite)]">{answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </main>
  );
}
