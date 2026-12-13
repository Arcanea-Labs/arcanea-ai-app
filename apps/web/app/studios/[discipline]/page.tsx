import { notFound } from "next/navigation";
import { StudioFocus } from "../chapters";
const disciplines = ["world", "game", "story", "music", "cinema"];
export function generateStaticParams() {
  return disciplines.map((discipline) => ({ discipline }));
}
export default async function Studio({
  params,
}: {
  params: Promise<{ discipline: string }>;
}) {
  const { discipline } = await params;
  if (!disciplines.includes(discipline)) notFound();
  return <StudioFocus discipline={discipline} />;
}
