import glass from "../assets/glass.png";
import metal from "../assets/metal.png";
import paper from "../assets/paper.png";
import plastic from "../assets/plastic.png";
import lighting from "../assets/lighting.png";
import ewaste from "../assets/e-waste.png";

const iconMap: Record<string, string> = {
  glass: glass,
  metals: metal,
  paper: paper,
  plastics: plastic,
  batteries: ewaste,
  "portable batteries": ewaste,
  "ict equipment": ewaste,
  lamps: lighting,
  "electric mobility devices": ewaste,
  "large household appliances": ewaste,
  "non-regulated products": ewaste,
};

export function getWasteIcon(name: string): string {
  const key = name.toLowerCase();
  return iconMap[key] ?? ewaste;
}