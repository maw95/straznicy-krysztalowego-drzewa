// The epilogue of the whole story: slides told after the last finale campaign. The first and the last are always the same; the ones between them depend on
// what the player chose in the campaigns (docs/swiat/KAMPANIE_FINALOWE.md, section 14). The texts are in campaigns/epilogue.ts.

import { campaignById, type StorySlide } from './campaign';
import type { FactionId } from './data';
import { EPILOGUE } from './campaigns/epilogue';

/** A paragraph of a slide: a fixed one, or one of two by the option the player took in a campaign. */
export type EpiloguePart = { text: string } | { campaign: string; options: [string, string] };

export interface EpilogueSlide {
  id: string;
  title: string;
  /** Whose land stands in for the picture until it is painted. */
  land: FactionId;
  parts: EpiloguePart[];
}

/** The slides for a player's choices (by campaign id, then scenario id). A choice never made (a campaign finished before the choices came) counts as option 0, the way the novel tells it. */
export function epilogueSlides(choices: (campaignId: string) => Record<string, number>): Array<StorySlide & { id: string; land: FactionId }> {
  const taken = (id: string): 0 | 1 => {
    const scenario = campaignById(id)?.scenarios.find((s) => s.choice);
    return scenario && choices(id)[scenario.id] === 1 ? 1 : 0;
  };
  return EPILOGUE.map((s) => ({ id: s.id, title: s.title, land: s.land, text: s.parts.map((p) => ('text' in p ? p.text : p.options[taken(p.campaign)])) }));
}
