# Helpers of the finale campaigns' files: mirrored maps and typographic quotes in the English texts (written “like this” so that no escaping is needed).
RULES = ('Bohaterowie przychodzą tu dorośli: przynoszą doświadczenie, umiejętności, założone artefakty i czary z kampanii swoich frakcji i z wcześniejszych części finału.',
         'The heroes come here grown up: they bring the experience, skills, worn artifacts and spells from the campaigns of their factions and from the earlier parts of the finale.')

def mirror(star, *half):
    """A map from its left half (the last character of each row is the middle column); D turns into H on the right. `star` = (row, column) of the note tile."""
    rows = [list(h + h[-2::-1].replace('D', 'H')) for h in half]
    r, c = star
    assert rows[r][c] == '.', (star, ''.join(rows[r]))
    rows[r][c] = '*'
    return [''.join(x) for x in rows]

def plain(x):
    """The same data with straight quotes in the English texts (the second of each pair)."""
    if isinstance(x, tuple) and len(x) == 2 and all(isinstance(s, str) for s in x):
        return (x[0], x[1].replace('“', '"').replace('”', '"').replace('’', "'"))
    if isinstance(x, tuple): return tuple(plain(y) for y in x)
    if isinstance(x, list): return [plain(y) for y in x]
    if isinstance(x, dict): return {k: plain(v) for k, v in x.items()}
    return x
