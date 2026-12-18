import type { HistoryEvent, TimeSlice } from '../types';

/**
 * Generates a compact, crystal-clear, zero-omission study prompt for ChatGPT,
 * Gemini, or Claude covering every syllabus fact and visual anchor of an event.
 */
export function buildEventStudyPrompt(event: HistoryEvent, slice?: TimeSlice): string {
  const lines: string[] = [];

  lines.push(
    `Teach me "${event.title}" (${event.yearLabel}) as a VERY SHORT, crystal-clear, easy-to-grasp visual summary for APPSC Group 1 (Prelims & Mains), APPSC Group 2, and SSC CGL.`
  );
  lines.push('');
  lines.push('HOW TO PRESENT IT:');
  lines.push(
    '1. Very short & intuitive (~300–550 words of prose): Break the topic into 3–5 tight, story-driven micro-sections (Backdrop & Cause → Core Sequence → Turning Points & Legacy → AP/Telangana & Analytical Angle) using clear, connected sentences—never bloated, easy to revise in 2–3 minutes.'
  );
  lines.push(
    '2. Images/visuals right beside the text they represent: Pair EVERY micro-section with a visual directly depicting that specific idea, monument, route, battle, or person (generate clear educational illustrations/images where supported, or render crisp inline SVG diagrams/maps/timelines beside the text; never leave empty [image] placeholders or broken URLs).'
  );
  lines.push(
    '3. Zero omissions: Naturally weave EVERY ruler, dynasty/chronology sequence, date, treaty/act, site & true state, inscription/book, key term, AP/Telangana link, and Mains perspective from the Topic Blueprint below into your summary (clarify easily confused pairs naturally; do NOT add MCQs or quizzes at the end).'
  );

  const visualAnchors: string[] = [event.artCaption];
  if (event.battle) {
    visualAnchors.push(
      `${event.battle.attacker.name} vs ${event.battle.defender.name} (${event.battle.outcomeTag})`
    );
  }
  if (event.subBattles?.length) {
    visualAnchors.push(event.subBattles.map((sb) => `${sb.title} (${sb.year})`).join(', '));
  }
  if (event.routes?.length) {
    visualAnchors.push(event.routes.map((r) => r.label).join('; '));
  }
  if (event.markers?.length) {
    visualAnchors.push(
      event.markers
        .slice(0, 5)
        .map((m) => m.label)
        .join(', ')
    );
  }
  lines.push(`4. Specific visuals to depict: ${visualAnchors.join(' | ')}.`);
  lines.push('');
  lines.push('TOPIC BLUEPRINT (DO NOT MISS ANYTHING HERE):');

  if (slice) {
    lines.push(`• Period / Era Context: ${slice.headline} (${slice.periodLabel}) — ${slice.summary}`);
  }
  lines.push(`• Core Overview: ${event.teaser}`);
  lines.push(`• Suggested Visual Theme: ${event.artCaption}`);
  lines.push('');

  lines.push('Story & Analytical Core:');
  lines.push(`- Backdrop: ${event.story.backdrop}`);
  lines.push(`- What Happened: ${event.story.whatHappened}`);
  lines.push(`- Why It Matters: ${event.story.whyItMatters}`);
  if (event.story.andhraAngle) {
    lines.push(`- Andhra Pradesh, Telangana & Deccan Angle: ${event.story.andhraAngle}`);
  }
  if (event.story.mainsAngle) {
    lines.push(`- APPSC G1 Mains Analytical Perspective: ${event.story.mainsAngle}`);
  }

  if (event.battle) {
    lines.push('');
    lines.push('Battle / Conflict Snapshot:');
    lines.push(
      `- ${event.battle.attacker.name} (${event.battle.attacker.leader}) vs ${event.battle.defender.name} (${event.battle.defender.leader}) -> Outcome: ${event.battle.outcomeTag}`
    );
  }

  if (event.subBattles && event.subBattles.length > 0) {
    lines.push('');
    lines.push('Individual Clashes / Wars:');
    for (const sb of event.subBattles) {
      lines.push(
        `- ${sb.title} (${sb.year}): ${sb.attacker.name} [${sb.attacker.leader}] vs ${sb.defender.name} [${sb.defender.leader}] -> ${sb.outcomeTag}${sb.summary ? ` (${sb.summary})` : ''}`
      );
    }
  }

  if (event.routes && event.routes.length > 0) {
    lines.push('');
    lines.push('Routes & Campaigns (Represent on Visual Map/Timeline):');
    for (const r of event.routes) {
      const f = r.facts && r.facts.length > 0 ? ` | Facts: ${r.facts.join('; ')}` : '';
      lines.push(`- ${r.label}${r.detail ? `: ${r.detail}` : ''}${f}`);
    }
  }

  if (event.markers && event.markers.length > 0) {
    lines.push('');
    lines.push('Key Places, Sites & Institutions (Keep True States/Locations Accurate):');
    for (const m of event.markers) {
      const sub = m.sublabel ? ` (${m.sublabel})` : '';
      const facts = m.facts && m.facts.length > 0 ? ` | Key points: ${m.facts.join('; ')}` : '';
      const detail = m.detail ? ` — ${m.detail}` : '';
      lines.push(`- ${m.label}${sub}${detail}${facts}`);
    }
  }

  if (event.keyFacts.length > 0) {
    lines.push('');
    lines.push('High-Yield Exam Matrix (Cover All Items):');
    for (const kf of event.keyFacts) {
      lines.push(`- ${kf.label}: ${kf.value}`);
    }
  }

  if (event.visualBreakdown && event.visualBreakdown.items.length > 0) {
    lines.push('');
    lines.push(`Structured Breakdown (${event.visualBreakdown.title}):`);
    for (const item of event.visualBreakdown.items) {
      const badge = item.badge ? `[${item.badge}] ` : '';
      lines.push(`- ${badge}${item.heading}: ${item.detail}`);
    }
  }

  if (event.personalities.length > 0) {
    lines.push('');
    lines.push(`Key Personalities to Cover: ${event.personalities.join(', ')}`);
  }

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below handles iOS Safari / non-HTTPS / restricted contexts
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
