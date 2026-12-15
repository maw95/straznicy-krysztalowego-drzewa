# Generates src/engine/campaigns/<faction>.ts and src/i18n/en/campaign.ts from the campaign data files (PL/EN pairs), checking every map.
import importlib, json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FILES = ['dawn', 'horde', 'herds', 'clans', 'tides', 'undead', 'frost', 'sands', 'swarm', 'free']
SIZE = {'expedition': 'medium', 'kingdom': 'long', 'economy': 'veryLong', 'realm': 'veryLong', 'empire': 'huge'}
q = lambda x: json.dumps(x, ensure_ascii=False)

def nb(r, c):
    out = [(r, c - 1), (r, c + 1)]
    out += [(r - 1, c - 1), (r - 1, c), (r + 1, c - 1), (r + 1, c)] if r % 2 == 0 else [(r - 1, c), (r - 1, c + 1), (r + 1, c), (r + 1, c + 1)]
    return out

en = {}
def pl(pair):
    p, e = pair
    if p in en and en[p] != e: print('  conflicting EN for', p[:60])
    en[p] = e
    return p

def slide(d):
    """A story slide: dict(title=(pl, en), text=[(pl, en), ...])."""
    return f"{{ title: {q(pl(d['title']))}, text: [{', '.join(q(pl(x)) for x in d['text'])}] }}"

def extras(s):
    """The optional parts of a scenario: the player's faction, the speaker, the slide before it and the choice after it."""
    out = ''
    if s.get('faction'): out += f"\n      faction: '{s['faction']}',"
    if s.get('speaker'): out += f"\n      speaker: '{s['speaker']}',"
    if s.get('slide'): out += f"\n      slide: {slide(s['slide'])},"
    if s.get('choice'):
        c = s['choice']
        opts = ', '.join('{ label: ' + q(pl(o['label'])) + ', after: ' + q(pl(o['after'])) + (f", cost: {o['cost']}" if o.get('cost') else '') + ' }' for o in c['options'])
        out += f"\n      choice: {{ text: {q(pl(c['text']))}, options: [{opts}] }},"
    return out

problems = 0
present = [f for f in FILES if os.path.exists(os.path.join(os.path.dirname(__file__), f + '.py'))]
for f in present:
    C = importlib.import_module(f).C
    out = []
    ids = set()
    for i, s in enumerate(C['scenarios']):
        rows = s['rows']
        star = [(r, c) for r, row in enumerate(rows) for c, ch in enumerate(row) if ch == '*']
        rows = [row.replace('*', '.') for row in rows]
        land = {(r, c) for r, row in enumerate(rows) for c, ch in enumerate(row) if ch in '.=TDH'}
        start = next(iter(land)); seen = {start}; stack = [start]
        while stack:
            x = stack.pop()
            for n in nb(*x):
                if n in land and n not in seen: seen.add(n); stack.append(n)
        prob = []
        if len(seen) != len(land): prob.append('disconnected')
        for ch in 'TDH':
            if ''.join(rows).count(ch) != 1: prob.append('count ' + ch)
        if len({len(r) for r in rows}) != 1: prob.append('widths')
        if len(star) != sum(1 for n in s['notes'] if n[0] == '*'): prob.append('stars')
        if s['id'] in ids: prob.append('dup id')
        ids.add(s['id'])
        print(f"  {f:6} {i+1} {s['id']:22} {len(rows)}x{len(rows[0])} {s['tier']:10} {s['obj']:9} {s['hero']:14} vs {s['enemy']:6} {' '.join(prob)}")
        problems += len(prob)
        me = 'horde' if s.get('second') else 'dawn'
        notes = []
        for j, (trig, fl, title, text) in enumerate(s['notes']):
            when = []
            if trig == '*':
                r, c = star.pop(0)
                when.append(f'enter: [{r}, {c}]')
            else:
                when.append(f'round: {trig}')
            if fl == 'me': when.append(f"faction: '{me}'")
            notes.append(f"        {{ id: {q(s['id'] + '-' + str(j + 1))}, title: {q(pl(title))}, text: {q(pl(text))}, when: {{ {', '.join(when)} }} }},")
        rws = ''.join(f'          {q(r)},\n' for r in rows)
        out.append(f"""    {{
      id: {q(s['id'])},{chr(10) + f"      balance: {s['balance']}," if s.get('balance') else ''}
      title: {q(pl(s['title']))},
      tagline: {q(pl(s['tagline']))},
      intro: [{', '.join(q(pl(x)) for x in s['intro'])}],
      win: [{', '.join(q(pl(x)) for x in s['win'])}],
      lose: [{', '.join(q(pl(x)) for x in s['lose'])}],
      tier: '{s['tier']}',
      objective: '{s['obj']}',
      hero: '{s['hero']}',
      enemy: '{s['enemy']}',{chr(10) + "      second: true," if s.get('second') else ''}{extras(s)}
      size: '{s.get('size', SIZE[s['tier']])}',
      map: {{
        id: {q('kampania-' + C['id'] + '-' + str(i + 1))},
        name: {q(pl(s['title']))},
        summary: {q(pl(s['summary']))},
        campaign: true,
        rows: [
{rws}        ],
        story: [
{chr(10).join(notes)}
        ],
      }},
    }},""")
    # Campaigns without slides of their own: the description (but its last paragraph, on the rules) and the first paragraph of the ending.
    body = f"""// The campaign of {C['faction']} (src/engine/campaign.ts, docs/KAMPANIA.md). Generated from the story data; English texts in src/i18n/en/campaign.ts.

import type {{ Campaign }} from '../campaign';

export const {C['var']}: Campaign = {{
  id: {q(C['id'])},
  faction: '{C['faction']}',
  name: {q(pl(C['name']))},
  tagline: {q(pl(C['tagline']))},
  description: [{', '.join(q(pl(x)) for x in C['description'])}],
  ending: [{', '.join(q(pl(x)) for x in C['ending'])}],
  opening: {slide(C.get('opening') or dict(title=C['name'], text=C['description'][:-1]))},
  closing: {slide(C.get('closing') or dict(title=C['name'], text=C['ending'][:1]))},{chr(10) + f"  finale: {C['finale']}," if C.get('finale') else ''}
  scenarios: [
{chr(10).join(out)}
  ],
}};
"""
    open(os.path.join(ROOT, 'src/engine/campaigns', f + '.ts'), 'w').write(body)

UI = [
    ('Kampania', 'Campaign'),
    ('Kampanie', 'Campaigns'),
    ('Wybierz kampanię', 'Choose a campaign'),
    ('Każda frakcja ma własną kampanię: osiem scenariuszy na ręcznie rysowanych mapach. Bohaterowie zachowują doświadczenie, umiejętności, artefakty i czary między scenariuszami.', 'Every faction has a campaign of its own: eight scenarios on hand-drawn maps. Heroes keep their experience, skills, artifacts and spells between scenarios.'),
    ('Kampania frakcji: {0}', 'Campaign of the faction: {0}'),
    ('{0} z {1} scenariuszy', '{0} of {1} scenarios'),
    ('Ukończona', 'Completed'),
    ('Ukończony', 'Completed'),
    ('Do zagrania', 'Ready to play'),
    ('Zablokowany', 'Locked'),
    ('Rozdział {0}', 'Chapter {0}'),
    ('Rozdział {0} z {1}', 'Chapter {0} of {1}'),
    ('Scenariusze', 'Scenarios'),
    ('Koniec kampanii.', 'The end of the campaign.'),
    ('← Kampanie', '← Campaigns'),
    ('← O kampanii', '← About the campaign'),
    ('Zacznij kampanię od nowa', 'Start the campaign again'),
    ('Twoje imię', 'Your name'),
    ('Imię, którym podpisujesz to przejście kampanii: stoi przy stole i na tablicy sławy.', 'The name you sign this run of the campaign with: it stands at the table and in the hall of fame.'),
    ('Wpisz imię', 'Write your name'),
    ('Podpisz się, żeby wyruszyć.', 'Sign your name to set out.'),
    ('Najpierw wpisz swoje imię (po lewej).', 'Write your name first (on the left).'),
    ('Punkty za scenariusz', 'Points for the scenario'),
    ('Zwycięstwo {0} · Szybkość {1} · Bohater {2} · Armia {3}', 'Victory {0} · Speed {1} · Hero {2} · Army {3}'),
    (' · trudność ×{0}', ' · difficulty ×{0}'),
    ('Kampania razem: {0} pkt (liczy się najlepszy wynik każdego scenariusza).', 'Campaign total: {0} pts (the best result of each scenario counts).'),
    ('Kampania: {0} pkt na tablicy sławy.', 'Campaign: {0} pts in the hall of fame.'),
    ('{0} pkt', '{0} pts'),
    ('Tablica sławy', 'Hall of fame'),
    ('Na tym urządzeniu', 'On this device'),
    ('Wszyscy gracze (online)', 'All players (online)'),
    ('Jeszcze nikt. Wygraj scenariusz, żeby się tu wpisać.', 'No one yet. Win a scenario to get your name here.'),
    ('Jeszcze nikt. Zaloguj się, a wygrane scenariusze trafią też tutaj.', 'No one yet. Log in, and your won scenarios will come here too.'),
    ('Twoja decyzja', 'Your decision'),
    ('W następnym scenariuszu bohater wroga zacznie z większym doświadczeniem.', 'In the next scenario the enemy hero will start with more experience.'),
    ('Najpierw podejmij decyzję.', 'Make your decision first.'),
    ('Zakończenie →', 'The ending →'),
    ('Finał historii', 'The finale of the story'),
    ('Ukończ kampanie wszystkich frakcji, żeby poznać dalszy ciąg.', 'Finish the campaigns of all factions to learn what happens next.'),
    ('Ukończ poprzednią kampanię finałową.', 'Finish the finale campaign before this one.'),
    ('Wyrusz', 'Set out'),
    ('Rozkazy', 'Orders'),
    ('Cel', 'Goal'),
    ('Poziom', 'Level'),
    ('Mapa', 'Map'),
    ('Wróg', 'Enemy'),
    ('Bohater', 'Hero'),
    ('Trudność', 'Difficulty'),
    ('Komputer w kampanii: Łatwy daje mu słabszą grę, Trudny lepszą. Zmiana działa od następnego scenariusza.', 'The computer in the campaign: Easy makes it play weaker, Hard better. The change applies from the next scenario.'),
    ('Wróg zaczyna z doświadczeniem: {0} PD.', 'The enemy starts with experience: {0} XP.'),
    ('poziom {0}', 'level {0}'),
    ('{0} · poziom {1}', '{0} · level {1}'),
    (' (do poziomu {0} w tym rozdziale)', ' (up to level {0} in this chapter)'),
    ('do poziomu {0} w tym rozdziale', 'up to level {0} in this chapter'),
    ('Pierwszy raz w kampanii: zaczyna od nowa.', 'First time in the campaign: starts fresh.'),
    ('Bohater zaczyna od poziomu 1.', 'The hero starts at level 1.'),
    ('Brakujące umiejętności wybierzesz na początku gry.', 'You will choose the missing skills at the start of the game.'),
    ('Umiejętności: {0}', 'Skills: {0}'),
    ('Artefakty: {0}', 'Artifacts: {0}'),
    ('Czary: {0}', 'Spells: {0}'),
    ('Ty grasz drugą rolę celu: {0}.', 'You play the second role of the goal: {0}.'),
    ('rytuał przy Drzewie', 'the ritual at the Tree'),
    ('fale atakujące Drzewo', 'the waves attacking the Tree'),
    ('{0}: zwycięstwo', '{0}: victory'),
    ('{0}: porażka', '{0}: defeat'),
    ('Do menu', 'To the menu'),
    ('Do kampanii', 'To the campaign'),
    ('Zagraj jeszcze raz', 'Play again'),
    ('Następny scenariusz →', 'Next scenario →'),
    ('Bohater zabiera ze sobą', 'The hero takes along'),
    ('Bohaterowie zabierają ze sobą', 'The heroes take along'),
    ('Rozkazy na tę bitwę', 'Orders for this battle'),
    ('Wybierz scenariusz po lewej, żeby zobaczyć rozkazy.', 'Choose a scenario on the left to see the orders.'),
    ('Pięć frakcji, pięć opowieści po osiem scenariuszy. Bohaterowie zachowują doświadczenie, umiejętności, artefakty i czary między scenariuszami.', 'Five factions, five stories of eight scenarios each. Heroes keep their experience, skills, artifacts and spells between scenarios.'),
    ('Łatwy', 'Easy'), ('Normalny', 'Normal'), ('Trudny', 'Hard'),
    # Used elsewhere too (training, settlements, data): kept from the old campaign file.
    ('Gryfie Gniazdo', "The Griffin's Nest"), ('Doświadczenie', 'Experience'), ('Flagi', 'Flags'), ('Osady', 'Settlements'),
]
lines = ['// English texts of the story campaigns (src/engine/campaigns/*.ts, generated) and their screens (CampaignScreen.tsx).', "import { register } from '../translate';", '', 'register({']
for p, e in UI: lines.append(f'  {q(p)}: {q(e)},')
for p, e in en.items(): lines.append(f'  {q(p)}: {q(e)},')
lines.append('});')
open(os.path.join(ROOT, 'src/i18n/en/campaign.ts'), 'w').write('\n'.join(lines) + '\n')
print('campaigns:', present, 'texts:', len(en), 'problems:', problems)
