# Scenes told during the game of the fifth finale campaign, the Last Gathering (format: see talks.py).
from finale_common import plain

T = plain({
    'latarnia': [
        (2, [
            ('lanternWraith', ('Proszę się nie pchać. Światła starczy dla każdego, nóg przed panem też.', 'Kindly do not push. There is light enough for all, and feet in front of you too, sir.')),
            ('shieldDwarf', ('Daleko jeszcze?', 'Is it far yet?')),
            ('lanternWraith', ('Prowadziłam już takich, co szli trzysta lat.', 'I have led some who walked for three hundred years.')),
            ('shieldDwarf', ('A my dojdziemy szybciej?', 'And will we be quicker?')),
        ]),
        ('foe', [
            ('foe', ('Zawsze lubiłam patrzeć, jak inni marzną. Ciekawe to było.', 'I always liked watching others freeze. It was interesting.')),
            ('lanternWraith', ('A teraz?', 'And now?')),
            ('foe', ('Teraz nie ma na co patrzeć. Ciemno. I coś mnie boli w palcach.', 'Now there is nothing to watch. It is dark. And something hurts in my fingers.')),
            ('lanternWraith', ('To właśnie to, moja droga. Niech pani chucha.', 'That is exactly it, my dear. Do blow on them.')),
        ]),
    ],
    'pierwsza-goscina': [
        (2, [
            ('werewolfLord', ('Źrebięta pytają, czy w nocy zjemy którąś z druidek.', 'The foals are asking whether we will eat one of the druids in the night.')),
            ('ancientBear', ('A zjecie?', 'Will you?')),
            ('werewolfLord', ('Jest zupa. Cienka, ale dla wszystkich.', 'There is soup. Thin, but there is some for everyone.')),
            (None, ('Niedźwiedź powąchał kocioł dwa razy. Potem usiadł tak, żeby mieć za plecami ścianę, i wyciągnął miskę.', 'The Bear sniffed the cauldron twice. Then it sat down with its back to the wall and held out a bowl.')),
        ]),
        ('foe', [
            ('foe', ('Niedźwiedziu, od lat nie znosisz Hordy. A wilkołaków nagle bronisz?', 'Bear, you have hated the Horde for years. And suddenly you defend werewolves?')),
            ('ancientBear', ('Bronię drzwi.', 'I am defending a door.')),
            ('foe', ('Bez wrogów nie będzie wiadomo, kto jest kto. Kim ja wtedy będę?', 'Without enemies no one will know who is who. What will I be then?')),
            (None, ('Niedźwiedź nie znał odpowiedzi. Zdziwił się tylko, że w tym pytaniu słychać strach.', 'The Bear had no answer. It was only surprised to hear fear in the question.')),
        ]),
    ],
    'droga-pod-ziemia': [
        (2, [
            ('mantisQueen', ('Dwunożni hałasują. Dwunożni potykają się. Czy wy nie macie czułków?', 'Two-legs are noisy. Two-legs trip. Have you no feelers?')),
            ('shieldDwarf', ('Nie mamy. Mamy kaski.', 'We have not. We have helmets.')),
            ('mantisQueen', ('My rozumiemy. To wiele tłumaczy.', 'We understand. That explains a lot.')),
            (None, ('Królowa szła odtąd trochę wolniej. Oczywiście przypadkiem.', 'From then on the Queen walked a little more slowly. By pure chance, of course.')),
        ]),
        ('foe', [
            ('foe', ('Czyż owad może komuś zarzucać, że sprzedaje drogę? Co ty dostajesz za przewodnictwo?', 'Can an insect blame anyone for selling a road? What do you get for being their guide?')),
            ('mantisQueen', ('Nic.', 'Nothing.')),
            ('foe', ('Nic? To skąd będziesz wiedziała, ile ci są winni?', 'Nothing? Then how will you know how much they owe you?')),
            ('mantisQueen', ('My nie będziemy wiedzieć. To nowe. Trochę łaskocze.', 'We will not know. That is new. It tickles a little.')),
        ]),
    ],
    'brod': [
        (2, [
            ('planetnik', ('Przejście płatne! Miedziak od nogi. Stonogi proszę o kontakt osobisty.', 'Toll crossing! A copper a leg. Centipedes, please apply in person.')),
            ('sefiran', ('A ode mnie ile? Nie mam nóg.', 'And how much from me? I have no legs.')),
            ('planetnik', ('To od metra.', 'Then by the yard.')),
            ('sefiran', ('To ja się zwinę.', 'Then I will coil up.')),
        ]),
        ('foe', [
            ('foe', ('Wiecie, ile chmur wyżyje dziś bez światła? Jedna. Moja. Też mam kogo karmić.', 'Do you know how many clouds can live without light these days? One. Mine. I have mouths to feed too.')),
            ('sefiran', ('Chmurę się karmi?', 'You feed a cloud?')),
            ('foe', ('Mgłą, dwa razy dziennie. Schudła, biedna.', 'On mist, twice a day. She has grown thin, poor thing.')),
            (None, ('Sefiran obiecał, że zapyta nad rzeką o trochę mgły. Sam się zdziwił, że obiecał.', 'Sefiran promised to ask along the river for a little mist. He was surprised at himself for promising.')),
        ]),
    ],
    'most-z-tarcz': [
        (2, [
            ('hordeWarlord', ('Krasnale! Ile bierzecie za stanie w przeciągu?', 'Hey, dwarves! What do you charge for standing in a draught?')),
            ('ironThane', ('Nic.', 'Nothing.')),
            ('hordeWarlord', ('Klan i nic? Nie ze mną te numery. Czego chcecie naprawdę?', 'The Clan, and nothing? Pull the other one. What do you really want?')),
            ('ironThane', ('Żeby ostatni przeszedł.', 'For the last one to get across.')),
        ]),
        ('foe', [
            ('foe', ('Gdyby oni zawrócili, znów byłaby wojna. Na wojnie mnie słuchają.', 'If they turned back, there would be war again. In a war people listen to me.')),
            ('ironThane', ('Twój ogr stoi u mnie w murze.', 'Your ogre is standing in my wall.')),
            ('foe', ('Który?', 'Which one?')),
            (None, ('Gniewosz patrzył długo. Znał tego ogra od dziecka. Nigdy nie widział, żeby stał tak spokojnie.', 'Gniewosz looked for a long while. He had known that ogre since it was little. He had never seen it stand so calmly.')),
        ]),
    ],
    'ktorzy-nie-przyszli': [
        (2, [
            ('dawnSage', ('Dziecko, kto uwierzy komuś, kto opowiadał, że ma w rodzinie trzy królowe i jednego wieloryba?', 'Child, who will believe someone who has been saying there are three queens and a whale in the family?')),
            ('wildcatBajka', ('Dwie królowe. Nie przekręcaj.', 'Two queens. Do not twist my words.')),
            ('dawnSage', ('No właśnie. Nikt cię nie posłucha, maleńka.', 'There you are. No one will listen to you, little one.')),
            (None, ('Bajdurce zrobiło się nieswojo. To akurat mogła być prawda.', 'Bajdurka felt uneasy. That part might well be true.')),
        ]),
        ('foe', [
            ('foe', ('Myślisz, że oni chcą wiedzieć? Przez sto lat spali spokojnie, bo wiedzieli, kto jest potworem.', 'Do you think they want to know? For a hundred years they slept soundly because they knew who the monster was.')),
            ('wildcatBajka', ('Spali marnie. Pytałam. Ja ze wszystkimi gadam.', 'They slept badly. I asked. I talk to everybody.')),
            ('foe', ('Ze wszystkimi?', 'To everybody?')),
            (None, ('Arcydruid zamilkł. Przez całe życie z połową z nich nie zamienił ani słowa.', 'The Archdruid fell silent. In all his life he had not said a word to half of them.')),
        ]),
    ],
    'rozmowa-na-szczycie': [
        (2, [
            ('goldDragon', ('Schudłeś.', 'You have grown thin.')),
            ('blackDragon', ('Sto lat bez obiadu z tobą.', 'A hundred years without dinner with you.')),
            ('goldDragon', ('Siadaj i ogrzej się przy Iskrze. Tylko o nic nie pytaj.', 'Sit down and warm yourself by the Spark. Only ask me nothing.')),
            ('blackDragon', ('Zawsze tak było. Ty dawałeś koc, a ja miałem być cicho.', 'It was always like that. You gave me the blanket, and I was to keep quiet.')),
        ]),
        ('foe', [
            ('foe', ('Ty uderzyłeś w Drzewo. Kto jak kto, ale ty nie będziesz mnie uczył.', 'You struck the Tree. You of all dragons are not going to teach me.')),
            ('blackDragon', ('Uderzyłem. Byłem pewien, że wiem, co się stało. Znasz to?', 'I struck it. I was sure I knew what had happened. Sound familiar?')),
            (None, ('Złoty Smok chciał powiedzieć, że to co innego. Otworzył pysk i szukał, co w tym było innego.', 'The Golden Dragon meant to say that this was different. He opened his mouth and searched for what was different about it.')),
        ]),
    ],
    'pekniecie': [
        (2, [
            ('hareHerbalist', ('Smoku, nie jadłeś od tygodnia. Czego ci trzeba?', 'Dragon, you have not eaten for a week. What do you need?')),
            ('goldDragon', ('Mnie?', 'Me?')),
            ('hareHerbalist', ('Widzisz tu innego smoka, który niesie cały świat w łapach?', 'Do you see another dragon here carrying the whole world in his paws?')),
            ('goldDragon', ('Żeby ktoś szedł obok. Boję się, że po drodze zmienię zdanie.', 'Someone to walk beside me. I am afraid I will change my mind on the way.')),
        ]),
        ('foe', [
            ('foe', ('Rozbijesz ją i co? Za sto lat znowu się pobiją, a ciebie nikt nie będzie pamiętał.', 'You break it, and then what? In a hundred years they will be fighting again, and no one will remember you.')),
            ('goldDragon', ('Może. Wtedy znowu będzie Zjazd.', 'Perhaps. Then there will be another Gathering.')),
            ('foe', ('A jak ktoś nie przyjdzie?', 'And if someone does not come?')),
            ('goldDragon', ('To ktoś po niego pójdzie. Po ciebie też.', 'Then someone will go and fetch them. You too.')),
        ]),
    ],
})
