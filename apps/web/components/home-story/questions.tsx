import { FACTS } from "@/lib/facts";
import { cn } from "@/lib/utils";
import { Plus } from "@/lib/phosphor-icons";
import { BODY, DISPLAY, FOCUS_RING } from "./story-data";

const QUESTIONS = [
  {
    q: "What does it cost to start?",
    a: "An account is free. Chat runs on your own provider key and world drafts run on your Gemini key, so you pay the provider directly and Arcanea adds no markup. Image generation in Imagine uses account credits.",
  },
  {
    q: "What does Arcanea remember?",
    a: "When you save a world, its characters, places, laws and events are stored in your account and stay attached to that world between sessions. Signed-in chats are saved too. An unsaved draft stays in your browser and downloads as JSON.",
  },
  {
    q: "What is a Luminor?",
    a: `An AI specialist with one craft and its own instructions: a storyteller, a composer, a systems architect. Chat offers ${FACTS.luminors} of them.`,
  },
  {
    q: "Where do my provider keys go?",
    a: "They are saved in your browser, outside your Arcanea account. Each request carries the key through Arcanea's servers to the provider you chose.",
  },
  {
    q: "Can I sell what I create?",
    a: "Yes. You own what you make, and Arcanea takes no share of it. There is no built-in storefront for creators yet; the roadmap lists what is planned.",
  },
];

export function Questions() {
  return (
    <section
      aria-labelledby="questions-title"
      className="px-5 py-20 md:px-10 md:py-28 lg:px-16"
    >
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12">
        <h2
          id="questions-title"
          className={cn(DISPLAY, "text-5xl md:text-6xl")}
        >
          Before you start.
        </h2>
        <div>
          {QUESTIONS.map((item) => (
            <details key={item.q} className="group border-b border-white/10">
              <summary
                className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-lg font-medium leading-snug text-white/90 transition-colors hover:text-white [&::-webkit-details-marker]:hidden ${FOCUS_RING}`}
              >
                {item.q}
                <Plus
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-white/70 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <p className={cn(BODY, "max-w-2xl pb-6")}>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
