# Scenes told during a game (windows of the narrator and of the characters, src/engine/story.ts): scenario id -> [(trigger, [(who, (pl, en)), ...]), ...].
#   trigger  a round number, 'foe' (the enemy hero has just fallen in a battle between heroes) or 'me' (the player's hero has)
#   who      a unit id (its name and portrait are shown), 'me' / 'foe' = the hero of that side in this very game, None = the narrator
# The enemy hero is drawn from the whole faction (unless the scenario has `foe`), so the lines of 'foe' must suit each of them.
# House rules: two or three short lines each side, plain words, a little humour, no rules of the game (those are the notes of the scenario).
from finale_common import plain

T = plain({
    # --- Korzenie Świtu ---
    'zwiedly-lisc': [
        (2, [
            ('elfDruid', ('Niedźwiedziu, nareszcie! Budzimy cię od trzech tygodni. Raz nawet trąbą.', 'Bear, at last! We have been trying to wake you for three weeks. Once we even used a trumpet.')),
            ('ancientBear', ('Słyszałem. Myślałem, że to komar.', 'I heard it. I thought it was a mosquito.')),
            ('elfDruid', ('Kryształy leżą w lesie, a Horda już ich szuka. Co robimy?', 'The crystals are lying in the forest, and the Horde is already looking for them. What do we do?')),
            ('ancientBear', ('Idziemy. Zjem coś po drodze.', 'We go. I will eat something on the way.')),
        ]),
        ('foe', [
            ('foe', ('U nas śnieg pada szary. Potrzebujemy tego ciepła bardziej niż wy.', 'Where we live the snow falls grey. We need this warmth more than you do.')),
            ('ancientBear', ('Trzeba było poprosić.', 'You should have asked.')),
            ('foe', ('A otworzylibyście nam drzwi?', 'And would you have opened the door?')),
            (None, ('Niedźwiedź chciał odpowiedzieć od razu, że tak. Nie odpowiedział.', 'The Bear wanted to say yes at once. He said nothing.')),
        ]),
    ],
    'serce-korzenia': [
        (2, [
            ('windAntelope', ('Stój, futrzaku! Skąd idziesz i czemu tak wolno?', 'Halt, furry one! Where do you come from, and why so slowly?')),
            ('ancientBear', ('Z północy. Szukam Serca Korzenia. Drzewo bez niego usycha.', 'From the north. I am looking for the Heart of the Root. The Tree is withering without it.')),
            ('windAntelope', ('A my bez niego nie mamy trawy. Od stu lat nie padało. Widziałeś kiedyś cielę, które pyta, co to deszcz?', 'And without it we have no grass. It has not rained for a hundred years. Have you ever seen a calf that asks what rain is?')),
            (None, ('Niedźwiedź nie widział. Zapamiętał to pytanie na długo.', 'The Bear had not. He remembered that question for a long time.')),
        ]),
        ('foe', [
            ('foe', ('Weź Serce, jeśli musisz. Tylko powiedz mi, co mam dać stadu jutro rano.', 'Take the Heart if you must. Only tell me what I am to give the herd tomorrow morning.')),
            ('ancientBear', ('Zakopię je z powrotem, tam gdzie rosło. Trawa wróci. Wszędzie, nie tylko w obozie.', 'I will bury it again where it grew. The grass will come back. Everywhere, not only in the camp.')),
            ('foe', ('Skąd wiesz?', 'How do you know?')),
            ('ancientBear', ('Jestem stary. Widziałem już ten step zielony.', 'I am old. I have seen this steppe green before.')),
        ]),
    ],
    'plonaca-puszcza': [
        (2, [
            ('nymph', ('Królu, źrebięta są już za rzeką. Policzyłam je dwa razy i za każdym razem brakuje jednego.', 'My King, the foals are across the river. I counted them twice, and each time one is missing.')),
            ('unicornKing', ('Tego z dzwonkiem?', 'The one with the bell?')),
            ('nymph', ('Tego z dzwonkiem. Wróciło po żabę.', 'The one with the bell. It went back for a frog.')),
            (None, ('Król Jednorożców wszedł w dym i po chwili wyszedł ze źrebięciem i z żabą. Oboje byli obrażeni.', 'The Unicorn King walked into the smoke and soon came out with the foal and the frog. Both were offended.')),
        ]),
        ('foe', [
            ('unicornKing', ('Po co podpaliliście las? Przecież wy też nie macie gdzie mieszkać.', 'Why did you set the forest on fire? You have nowhere to live either.')),
            ('foe', ('Ogień rozpaliliśmy na noc, bo dzieci marzły. Wiatr zrobił resztę.', 'We lit a fire for the night because the children were cold. The wind did the rest.')),
            (None, ('Nikt z Przymierza nie zapisał tej odpowiedzi w kronice. Król ją zapamiętał.', 'No one from the Alliance wrote that answer down in the chronicle. The King remembered it.')),
        ]),
    ],
    'proba-rogow': [
        (2, [
            ('satyrHornlord', ('Zasady są proste, Wasza Wysokość. Stoicie przy wodopoju, my was spychamy, wszyscy dobrze się bawią.', 'The rules are simple, Your Majesty. You stand by the water hole, we push you off, everyone has a good time.')),
            ('unicornKing', ('A jeśli ktoś ucierpi?', 'And if someone gets hurt?')),
            ('satyrHornlord', ('Wtedy gram coś smutnego.', 'Then I play something sad.')),
        ]),
        ('foe', [
            ('foe', ('Dobrze! W stadzie nikt nie stanął mi na drodze od trzech wiosen.', 'Good! No one in the herd has stood in my way for three springs.')),
            ('unicornKing', ('Czy to znaczy, że próba skończona?', 'Does that mean the trial is over?')),
            ('foe', ('Skończona? Dopiero zaczęło mi się podobać.', 'Over? I have only just begun to enjoy it.')),
        ]),
    ],
    'slone-korzenie': [
        (2, [
            ('tritonKing', ('Smoku! Ten potwór pływa w naszej zatoce, więc jest nasz.', 'Dragon! That monster swims in our bay, so it is ours.')),
            ('goldDragon', ('Dusi korzeń Drzewa. Zajmę się nim. Dla wszystkich.', 'It is strangling a root of the Tree. I will deal with it. For everyone.')),
            ('tritonKing', ('Zawsze tak mówisz. A pytałeś kiedyś tych wszystkich?', 'You always say that. Have you ever asked that everyone?')),
            (None, ('Złoty Smok uznał, że to żart, i grzecznie się uśmiechnął.', 'The Golden Dragon took it for a joke and smiled politely.')),
        ]),
        ('foe', [
            ('foe', ('Walczymy ze sobą, a tamto w zatoce rośnie. Widzisz to?', 'We fight each other, and that thing in the bay keeps growing. Do you see it?')),
            ('goldDragon', ('Widzę. Zejdźcie mi z drogi, to skończę szybciej.', 'I do. Get out of my way, and I will finish sooner.')),
            ('foe', ('Albo pomóż nam, to skończymy razem.', 'Or help us, and we will finish together.')),
            (None, ('Smok się zastanowił. Krótko, bo się spieszył.', 'The Dragon thought about it. Briefly, for he was in a hurry.')),
        ]),
    ],
    'brama-klanu': [
        (2, [
            ('runeMatron', ('Złoty Smoku, przysłałeś wojsko bez listu. U nas najpierw przychodzi list.', 'Golden Dragon, you sent an army without a letter. Here a letter comes first.')),
            ('goldDragon', ('Wasze wiertła ranią korzeń. Zatrzymajcie je.', 'Your drills are wounding the root. Stop them.')),
            ('runeMatron', ('Bez soku Kuźnia zgaśnie w dziewięć dni. Bez Kuźni zamarzniemy w dwanaście. Policzyłam to trzy razy. Masz lepszy rachunek?', 'Without the sap the Forge will go out in nine days. Without the Forge we will freeze in twelve. I worked it out three times. Do you have a better sum?')),
            (None, ('Nie miał. Powiedział, że się tym zajmie później.', 'He had not. He said he would see to it later.')),
        ]),
        ('foe', [
            ('foe', ('Wygrałeś bitwę, ale zapisz sobie w księdze: Klan nie wiercił ze złości.', 'You have won the battle, but enter this in your book: the Clan did not drill out of spite.')),
            ('goldDragon', ('A z czego?', 'Then out of what?')),
            ('foe', ('Z zimna.', 'Out of cold.')),
        ]),
    ],
    'lza-drzewa': [
        (2, [
            ('dawnOwl', ('Uhu. Leciałam nad kaplicą. Ktoś tam zamiata.', 'Whoo. I flew over the chapel. Someone is sweeping there.')),
            ('unicornKing', ('W ruinach? Na ziemi Hordy?', 'In the ruins? On the Horde’s land?')),
            ('dawnOwl', ('Mały, włochaty, z miotłą większą od siebie. Zostawił kwiatki i uciekł.', 'Someone small and furry, with a broom bigger than himself. He left some flowers and ran away.')),
            (None, ('Król przez całą drogę zastanawiał się, po co komuś zamiatać ruiny.', 'All the way there the King wondered why anyone would sweep a ruin.')),
        ]),
        ('foe', [
            ('foe', ('Tę Łzę zabrano, kiedy u nas zgasło wszystko. Świeciła dzieciom w nocy.', 'That Tear was taken when everything had gone dark in our land. It was a night light for the children.')),
            ('unicornKing', ('Przymierze mówi, że Smok ją wypił.', 'The Alliance says the Dragon drank it.')),
            ('foe', ('Przymierze dużo mówi.', 'The Alliance says a lot.')),
        ]),
    ],
    'korona-switu': [
        (2, [
            ('unicornKing', ('Z tej wysokości nie widać granic. Zauważyłeś?', 'From this height you cannot see any borders. Have you noticed?')),
            ('goldDragon', ('Widzę Drzewo, które trzeba uleczyć.', 'I see a Tree that must be healed.')),
            ('unicornKing', ('A po zachodniej stronie? Tam ktoś stoi w popiele i patrzy na nas.', 'And on the western side? Someone is standing in the ash there, looking at us.')),
            ('goldDragon', ('To mój brat. Nie patrz tam.', 'That is my brother. Do not look there.')),
        ]),
        ('foe', [
            ('foe', ('Drzewo świeci dla was od stu lat. Nam wystarczyłoby jedno ognisko.', 'The Tree has shone for you for a hundred years. One fire would be enough for us.')),
            ('goldDragon', ('Kiedy Drzewo ozdrowieje, będzie świecić wszystkim.', 'When the Tree is well again, it will shine for everyone.')),
            ('foe', ('Do nas to światło nigdy nie dochodziło. Nie wiedziałeś?', 'That light has never reached us. Did you not know?')),
            (None, ('Złoty Smok nie wiedział. Powinien był zapytać.', 'The Golden Dragon had not known. He should have asked.')),
        ]),
    ],

    # --- Głód Popiołu ---
    'wilcza-zamiec': [
        (2, [
            ('goblinShaman', ('Szefie, wilczęta pytają, czy to daleko.', 'Boss, the cubs are asking if it is far.')),
            ('werewolfLord', ('Zostały w legowisku. Jak mogą pytać?', 'They stayed in the den. How can they be asking?')),
            ('goblinShaman', ('Jedno schowało mi się do torby. Mówi, że jest prowiantem.', 'One of them hid in my bag. He says he is provisions.')),
            (None, ('Władca zajrzał do torby. Prowiant pomachał mu łapką.', 'The Lord looked into the bag. The provisions waved a paw at him.')),
        ]),
        ('foe', [
            ('foe', ('Gasicie Drzewo! Czy wy w ogóle rozumiecie, co robicie?', 'You are putting the Tree out! Do you even understand what you are doing?')),
            ('werewolfLord', ('Grzejemy dzieci.', 'We are warming our children.')),
            ('foe', ('Jakie dzieci?', 'What children?')),
            (None, ('W Przymierzu nikt nie wiedział, że Horda ma dzieci. Jakoś nie wypadało o to pytać.', 'No one in the Alliance knew that the Horde had children. Somehow it had never seemed proper to ask.')),
        ]),
    ],
    'zboze-z-morza': [
        (2, [
            ('ironFistOgre', ('Czuję chleb.', 'I smell bread.')),
            ('werewolfLord', ('Szukamy księgi, nie chleba. Księga pokaże, gdzie jest go więcej.', 'We are looking for a book, not for bread. The book will show us where there is more.')),
            ('ironFistOgre', ('Ty szukaj księgi. Ja znajdę chleb. Podzielimy się pracą.', 'You look for the book. I will find the bread. That way we share the work.')),
        ]),
        ('foe', [
            ('foe', ('To zboże płynęło do szpitala i do trzech portów. Też mają tam głodnych.', 'That grain was on its way to a hospital and three ports. They have hungry people there too.')),
            ('werewolfLord', ('To czemu nikt nigdy nie płynął do nas?', 'Then why did no one ever sail to us?')),
            ('foe', ('Bo na mapach w tym miejscu jest napisane „nic”.', 'Because on the maps that place is marked “nothing”.')),
        ]),
    ],
    'przelecz-piesci': [
        (2, [
            ('passWarden', ('Stój. Myto. Ogr płaci jak za dwa woły.', 'Halt. Toll. An ogre pays as much as two oxen.')),
            ('ironFistOgre', ('Ogr nie ma pieniędzy. Ogr ma pięść.', 'Ogre has no money. Ogre has a fist.')),
            ('passWarden', ('Pięści nie ma w cenniku.', 'Fists are not on the price list.')),
            ('ironFistOgre', ('To dopisz.', 'Then add them.')),
        ]),
        ('foe', [
            ('foe', ('Ta przełęcz stoi tysiąc lat. Bez myta nie byłoby drogi, a bez drogi nie byłoby was tutaj.', 'This pass has stood for a thousand years. Without the toll there would be no road, and without the road you would not be here.')),
            ('ironFistOgre', ('Moi idą trzeci dzień. Mali też. Na boso.', 'My people have been walking for three days. The little ones too. Barefoot.')),
            (None, ('W cenniku nie było nic o małych na boso. Ktoś z Klanu sprawdził to potem w księdze. Dwa razy.', 'There was nothing on the price list about little ones, barefoot. Someone from the Clan looked it up in the book afterwards. Twice.')),
        ]),
    ],
    'oblezenie-gaju': [
        (2, [
            ('hordeWarlord', ('Za tym mostem jest wszystko, co wam zabrali! Naprzód!', 'Everything they took from you is beyond that bridge! Forward!')),
            ('ironFistOgre', ('Co nam zabrali?', 'What did they take from us?')),
            ('hordeWarlord', ('Wszystko.', 'Everything.')),
            ('ironFistOgre', ('To dużo. Trzeba będzie iść parę razy.', 'That is a lot. We will have to make a few trips.')),
        ]),
        ('foe', [
            ('foe', ('Zostawcie gaj. Tu nie ma nic dla was, tylko drzewo.', 'Leave the grove. There is nothing here for you, only a tree.')),
            ('ironFistOgre', ('Jest ciepło.', 'It is warm.')),
            (None, ('Ogr przyłożył do pnia wielką dłoń i stał tak przez chwilę. Wojownicy czekali. Nikt go nie poganiał.', 'The Ogre laid his great hand on the trunk and stood like that for a while. The warriors waited. No one hurried him.')),
        ]),
    ],
    'wielkie-lowy': [
        (2, [
            ('greatAurochs', ('Wilku. To nasz step i nasza bestia.', 'Wolf. This is our steppe, and our beast.')),
            ('werewolfLord', ('Zjadła wam cielęta?', 'Did it eat your calves?')),
            ('greatAurochs', ('Dziewięć.', 'Nine of them.')),
            ('werewolfLord', ('Nam czterech młodych. To może być też nasza bestia.', 'Four of our young ones. It may be our beast too.')),
        ]),
        ('foe', [
            ('foe', ('Dobrze walczysz jak na kogoś, kto nie jadł od wczoraj.', 'You fight well for someone who has not eaten since yesterday.')),
            ('werewolfLord', ('Od przedwczoraj.', 'Since the day before yesterday.')),
            (None, ('Po stronie Stada ktoś położył na kamieniu worek suszonych jagód i odszedł, zanim ktokolwiek zdążył zapytać kto.', 'On the Herd’s side someone laid a sack of dried berries on a stone and left before anyone could ask who it was.')),
        ]),
    ],
    'skrzydla-nad-gorami': [
        (2, [
            ('werewolfLord', ('Smoku, spałeś sto lat. Masz jakieś rozkazy?', 'Dragon, you have slept for a hundred years. Any orders?')),
            ('blackDragon', ('Pługi. Potrzebne są pługi.', 'Ploughs. We need ploughs.')),
            ('werewolfLord', ('Myślałem, że powiesz „miecze”.', 'I thought you would say “swords”.')),
            ('blackDragon', ('Miecza nie da się zjeść. Pługa też nie, ale to, co po nim wyrośnie, już tak.', 'You cannot eat a sword. You cannot eat a plough either, but you can eat what grows behind it.')),
        ]),
        ('foe', [
            ('foe', ('Mogłeś złożyć zamówienie. Robimy świetne pługi.', 'You could have placed an order. We make excellent ploughs.')),
            ('blackDragon', ('Czym mieliśmy zapłacić? Popiołem?', 'What were we supposed to pay with? Ash?')),
            ('foe', ('Popiół też się do czegoś nadaje. Nikt nie pytał.', 'Ash is good for something too. No one asked.')),
            (None, ('Smok zapamiętał te słowa. Wiosną okazało się, że to prawda.', 'The Dragon remembered those words. In spring they turned out to be true.')),
        ]),
    ],
    'krol-bez-korony': [
        (2, [
            ('hordeWarlord', ('Po co nam kamienie? Bierzmy wszystko aż po morze.', 'What do we need stones for? Let us take everything, all the way to the sea.')),
            ('blackDragon', ('Kamień mówi: dotąd jest moje, a dalej twoje. Kto stawia kamień, ten chce kiedyś przestać walczyć.', 'A stone says: this much is mine, and beyond it is yours. Whoever sets up a stone wants to stop fighting one day.')),
            ('hordeWarlord', ('A kto nie chce?', 'And whoever does not?')),
            (None, ('Czarny Smok spojrzał na niego uważnie i nic nie powiedział. Trzeba było.', 'The Black Dragon gave him a careful look and said nothing. He should have spoken.')),
        ]),
        ('foe', [
            ('foe', ('W gajach mówią, że chcecie spalić świat.', 'In the groves they say you want to burn the world.')),
            ('blackDragon', ('Chcemy pola. Trzy, cztery. Z płotem.', 'We want fields. Three or four. With a fence.')),
            ('foe', ('Tylko tyle?', 'Is that all?')),
            ('blackDragon', ('I żeby nikt nie wołał „potwory”, kiedy idziemy po wodę.', 'And for no one to shout “monsters” when we go to fetch water.')),
        ]),
    ],
    'relikt-popiolu': [
        (2, [
            ('goblinShaman', ('Smoku, a jak już zapalimy ten Żar, to co będzie?', 'Dragon, once we light that Ember, what will happen?')),
            ('blackDragon', ('Ciepło. A potem trawa.', 'Warmth. And then grass.')),
            ('goblinShaman', ('Widziałem raz trawę. W książce. Z obrazkiem.', 'I saw grass once. In a book. There was a picture.')),
            (None, ('Czarny Smok też widział ją dawno, ale nie w książce. Przyspieszył kroku.', 'The Black Dragon had seen it long ago too, though not in a book. He quickened his step.')),
        ]),
        ('foe', [
            ('foe', ('Bez tych Odłamków Drzewo może nie przetrwać zimy.', 'Without these Shards the Tree may not live through the winter.')),
            ('blackDragon', ('A mój lud nie przetrwa jej bez Żaru. Odłamków jest za mało dla obu.', 'And without the Ember my people will not. There are too few Shards for both.')),
            ('foe', ('Kto to tak policzył?', 'Who worked that out?')),
            (None, ('Dobre pytanie. Padło w środku bitwy, więc nikt na nie nie odpowiedział.', 'A good question. It was asked in the middle of a battle, so no one answered it.')),
        ]),
    ],
})
