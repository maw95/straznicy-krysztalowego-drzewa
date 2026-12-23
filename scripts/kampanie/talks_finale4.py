# Scenes told during the game of the fourth finale campaign, the Great Merging (format: see talks.py).
from finale_common import plain

T = plain({
    'dar-dla-wszystkich': [
        (2, [
            ('runeMatron', ('Smok przysłał kosz pomarańczy. Na zgodę.', 'The Dragon has sent a basket of oranges. As a peace offering.')),
            ('ironThane', ('Zważyć, spisać i odesłać. Co do jednej.', 'Weigh them, list them and send them back. Every last one.')),
            ('runeMatron', ('Jedną już zjadł młody kowal.', 'A young smith has already eaten one.')),
            ('ironThane', ('To pestki też odesłać.', 'Then send back the pips too.')),
        ]),
        ('foe', [
            ('foe', ('Czemu walczycie? Niczego wam nie zabieram. U mnie ogień będzie bezpieczniejszy.', 'Why do you fight? I am not taking anything from you. Your fire will be safer with me.')),
            ('ironThane', ('Bezpieczniejszy przed kim?', 'Safer from whom?')),
            ('foe', ('Przed wami. Przed wszystkimi.', 'From you. From everyone.')),
            (None, ('Tan chciał to zapisać, ale pióro stanęło mu nad kartką. Nie wiedział, w której rubryce.', 'The Thane meant to write that down, but his pen stopped above the page. He did not know which column it belonged in.')),
        ]),
    ],
    'morze-pod-straza': [
        (2, [
            ('sirenSinger', ('Śpiewałam morzu, żeby wracało do siebie. Słuchało grzecznie i poszło w drugą stronę.', 'I sang to the sea to go back where it belongs. It listened politely and went the other way.')),
            ('tritonKing', ('Gniewa się na mnie?', 'Is it angry with me?')),
            ('sirenSinger', ('Gorzej. Pyta, kim jesteś.', 'Worse. It is asking who you are.')),
        ]),
        ('foe', [
            ('foe', ('Oddaliście mi ją sami. Pamiętam, jak się cieszyliście.', 'You gave it to me yourselves. I remember how glad you were.')),
            ('tritonKing', ('Cieszyliśmy się. Dar można też poprosić z powrotem.', 'We were glad. But one may ask for a gift back.')),
            ('foe', ('A jeśli oddam Perłę tobie, to co powiem pozostałym?', 'And if I give you back the Pearl, what shall I tell the others?')),
            (None, ('Król nie umiał mu pomóc. Sam dopiero układał, co powie własnemu ludowi.', 'The King could not help him there. He was still working out what to tell his own people.')),
        ]),
    ],
    'zima-na-zadanie': [
        (2, [
            ('hordeWarlord', ('Pani od mrozu! Kup pani kawałek zimy, tanio. Świeża, z wczoraj.', 'Frost lady! Buy a bit of winter, going cheap. Fresh, only from yesterday.')),
            ('marzanna', ('To moja zima.', 'That is my winter.')),
            ('hordeWarlord', ('Była twoja. Masz na nią kwit?', 'It was yours. Got a receipt for it?')),
            ('marzanna', ('Mam tysiąc lat sopli. Policz sobie.', 'I have a thousand years of icicles. Go and count them.')),
        ]),
        ('foe', [
            ('foe', ('Ty ją chcesz po to, żeby schować. Ja przynajmniej bym jej używał.', 'You only want it to put it away. I at least would use it.')),
            ('marzanna', ('Do straszenia.', 'To frighten people.')),
            ('foe', ('A do czego jeszcze jest zima?', 'And what else is winter for?')),
            ('marzanna', ('Do spania. Pod śniegiem ziemia odpoczywa. Nawet twoja.', 'For sleeping. Under the snow the ground takes its rest. Even yours.')),
        ]),
    ],
    'proba-scalenia': [
        (2, [
            ('camelPrince', ('Czcigodna Matko, ile za okruszki z kowadła? Płacę od sztuki.', 'Honoured Matron, how much for the crumbs off your anvil? I pay by the piece.')),
            ('runeMatron', ('To nie towar. To dowód.', 'That is not merchandise. It is evidence.')),
            ('camelPrince', ('Czyż dowód nie jest towarem, za który ktoś bardzo dobrze zapłaci, żeby go nikt nie zobaczył?', 'Is evidence not merchandise that someone will pay very well for, so that no one ever sees it?')),
            (None, ('Matka Run przestawiła kowadło bliżej siebie.', 'The Rune Matron moved her anvil a little closer.')),
        ]),
        ('foe', [
            ('foe', ('A jeśli masz rację? Czy wiesz, ile będzie kosztowała woda, gdy zostanie tylko jedno źródło światła?', 'And if you are right? Do you know what water will cost when only one source of light is left?')),
            ('runeMatron', ('Nie będzie wody.', 'There will be no water.')),
            ('foe', ('Żadnej? Nawet mojej?', 'None at all? Not even mine?')),
            (None, ('Książę pierwszy raz tego dnia o niczym się nie targował. Poszedł policzyć beczki.', 'For the first time that day the Prince did not haggle over anything. He went off to count his barrels.')),
        ]),
    ],
    'bunt-uczciwych': [
        (2, [
            ('dawnSage', ('Mój drogi, zmarzłeś pewnie w drodze. Wracaj do domu, my tu wszystkim się zajmiemy.', 'My dear fellow, you must be cold after your journey. Go home, we shall take care of everything here.')),
            ('frostJarl', ('Nie zmarzłem.', 'I am not cold.')),
            ('dawnSage', ('Naturalnie. To czego właściwie chcesz?', 'Naturally. Then what exactly is it that you want?')),
            (None, ('Jarl długo szukał słów. Arcydruid nie czekał i życzył mu miłego wieczoru.', 'The Jarl was a long while looking for words. The Archdruid did not wait and wished him a pleasant evening.')),
        ]),
        ('foe', [
            ('foe', ('Dziwne. Przez tysiąc lat nic was nie obchodziło. Z takimi sąsiadami było bardzo wygodnie.', 'How strange. For a thousand years you cared about nothing. You were most comfortable neighbours.')),
            ('frostJarl', ('Wiem.', 'I know.')),
            ('foe', ('I kto cię tak odmienił? Krasnoludy?', 'And who has changed you so? The dwarves?')),
            ('frostJarl', ('Ktoś nam pomógł. Nic nie chciał.', 'Someone helped us. Wanted nothing.')),
        ]),
    ],
    'piesn-bez-echa': [
        (2, [
            ('satyrPiper', ('(pisze patykiem na piasku) WĄŻ, ODDAJ WODĘ.', '(writing in the sand with a stick) SNAKE, GIVE BACK THE WATER.')),
            ('seaSerpent', ('(pisze ogonem) NIE WĄŻ. ŻMIJ.', '(writing with its tail) NOT A SNAKE. A WYRM.')),
            ('satyrPiper', ('ŻMIJU, ODDAJ WODĘ.', 'WYRM, GIVE BACK THE WATER.')),
            (None, ('Żmij chciał odpisać, że sam ma wody ledwie po brzuch, ale skończył mu się piasek.', 'The Wyrm meant to write back that it was barely wet to the belly itself, but it ran out of sand.')),
        ]),
        ('foe', [
            ('foe', ('(z bardzo bliska, prosto do ucha) Głośno gram, a sam siebie nie słyszę. Myślałem, że to przez was.', '(very close, straight into its ear) I am playing loud and cannot hear myself. I thought it was your doing.')),
            ('seaSerpent', ('My myśleliśmy, że przez was.', 'We thought it was yours.')),
            ('foe', ('Czyli walczymy, bo nikt nie dosłyszał?', 'So we are fighting because nobody could hear?')),
            (None, ('Żmij pokiwał łbem. Sam zdążył się już obrazić za trzy rzeczy, których nikt nie powiedział.', 'The Wyrm nodded. It had already taken offence at three things that no one had said.')),
        ]),
    ],
    'ostatni-wolny-relikt': [
        (2, [
            ('ancientBear', ('Stój, mały. Oddaj to po dobroci. Mam chore łapy i nie chcę cię gonić.', 'Stop, little one. Hand it over nicely. My paws are sore and I do not want to chase you.')),
            ('snowLynx', ('To nie goń.', 'Then do not chase me.')),
            ('ancientBear', ('Smok mówi, że jak zbierze wszystko, nikt już nie zginie w żadnej wojnie.', 'The Dragon says that once he has gathered everything, no one will die in any war again.')),
            ('snowLynx', ('A mówił, co będzie z zimą?', 'And did he say what becomes of winter?')),
        ]),
        ('foe', [
            ('foe', ('Idź. Nie widziałem, w którą stronę.', 'Go. I did not see which way.')),
            ('snowLynx', ('Widziałeś.', 'You did.')),
            ('foe', ('Jestem stary. Oczy mam słabe, kiedy chcę.', 'I am old. My eyes are weak when I want them to be.')),
            (None, ('Ryś obejrzał się jeszcze raz. Niedźwiedź siedział w śniegu i patrzył całkiem gdzie indziej.', 'The Lynx looked back once more. The Bear was sitting in the snow, looking somewhere else entirely.')),
        ]),
    ],
    'korona-jednej-iskry': [
        (2, [
            ('goldDragon', ('Strażniczko, przepuść mnie. Robię to także dla ciebie. Odpoczęłabyś.', 'Warden, let me pass. I do this for you as well. You could rest.')),
            ('passWarden', ('Nie prosiłam.', 'I did not ask.')),
            ('goldDragon', ('Nie trzeba prosić. Sam widzę, czego komu brakuje.', 'There is no need to ask. I can see for myself what each one lacks.')),
            ('passWarden', ('Tak? To jaki mam numer buta?', 'Can you? Then what size are my boots?')),
        ]),
        ('foe', [
            ('foe', ('Widziałem sto wojen. Po każdej ktoś mi mówił, że była ostatnia.', 'I have seen a hundred wars. After each one someone told me it was the last.')),
            ('passWarden', ('I dlatego bierzesz wszystkim?', 'And that is why you take from everyone?')),
            ('foe', ('Dlatego nie mogę patrzeć na następną.', 'That is why I cannot bear to watch the next one.')),
            (None, ('Strażniczce zrobiło się go żal. Ze ścieżki nie zeszła.', 'The Warden felt sorry for him. She did not step off the path.')),
        ]),
    ],
})
