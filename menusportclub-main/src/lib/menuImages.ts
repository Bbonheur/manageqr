import burger from "@/assets/menu/burger.jpg";
import pizza from "@/assets/menu/pizza.jpg";
import fish from "@/assets/menu/fish.jpg";
import brochettes from "@/assets/menu/brochettes.jpg";
import fries from "@/assets/menu/fries.jpg";
import salad from "@/assets/menu/salad.jpg";
import heineken from "@/assets/menu/heineken.jpg";
import primus from "@/assets/menu/primus.jpg";
import redwine from "@/assets/menu/redwine.jpg";
import whitewine from "@/assets/menu/whitewine.jpg";
import juice from "@/assets/menu/juice.jpg";
import coke from "@/assets/menu/coke.jpg";

const map: Record<string, string> = {
  burger,
  pizza,
  fish,
  brochettes,
  fries,
  salad,
  heineken,
  primus,
  redwine,
  whitewine,
  juice,
  coke,
};

export function resolveMenuImage(key: string | null | undefined): string | undefined {
  if (!key) return undefined;
  // Full URL (uploaded later via storage)
  if (key.startsWith("http")) return key;
  return map[key];
}
