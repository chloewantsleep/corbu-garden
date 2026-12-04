import { loadGenres, readVoice } from "../lib/poetry-gem/content";
import { DELIVERY_LABELS, MATERIAL_LABELS, PACK_LABELS, PACKS } from "../lib/poetry-gem/options";
import BotPage from "./_garden/BotPage.jsx";

export const dynamic = "force-dynamic";

// The catalog (prompt texts, pack voice notes, labels) is read here, on the server, and handed to BotPage.
export default function Home() {
  const genres = loadGenres();
  const catalog = {
    prompts: Object.fromEntries(genres.map((g) => [g.id, g.prompt])),
    promptLabels: Object.fromEntries(genres.map((g) => [g.id, g.label])),
    voices: Object.fromEntries(PACKS.map((p) => [p, p === "none" ? "" : readVoice(p)])),
    packLabels: PACK_LABELS,
    materialLabels: Object.fromEntries(Object.entries(MATERIAL_LABELS).map(([k, v]) => [k, v.label])),
    deliveryLabels: Object.fromEntries(Object.entries(DELIVERY_LABELS).map(([k, v]) => [k, v.label])),
  };
  return (
    <div className="reset-plain">
      <BotPage catalog={catalog} />
    </div>
  );
}
