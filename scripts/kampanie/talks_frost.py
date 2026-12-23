# Scenes told during the games of the campaign of the Court of Everfrost (format: see talks.py).
from finale_common import plain

T = plain({
    'slady-na-sniegu': [
        (2, [
            ('goblinShaman', ('Kotku, chcesz marchewkę? Została nam z bałwana.', 'Here, kitty, want a carrot? We had one left over from a snowman.')),
            ('snowLynx', ('Stoisz na tropie.', 'You are standing on the trail.')),
            ('goblinShaman', ('Na czym? To? Myślałem, że śnieg tak sam z siebie, w paski.', 'On the what? This? I thought snow just came like that, in stripes.')),
            (None, ('Ryś westchnął. Na Dworze wystarczało unieść jedną brew.', 'The Lynx sighed. At the Court raising one eyebrow was always enough.')),
        ]),
        ('foe', [
            ('foe', ('Dobra, idź za tym swoim śladem. Tylko powiedz: ten śnieg tu zostanie?', 'All right, go after your trail. Just tell me: will this snow stay?')),
            ('snowLynx', ('Nie. Odejdzie razem z tym, co go zostawiło.', 'No. It will go with whatever left it.')),
            ('foe', ('Szkoda. Młodzi dopiero co nauczyli się lepić.', 'A pity. The young ones have only just learned to build with it.')),
            ('snowLynx', ('Niech się pospieszą.', 'Then they had better hurry.')),
        ]),
    ],
    'gosc-ktory-nie-wychodzi': [
        (2, [
            ('youngAurochs', ('Muu. Proszę pani, czy to białe się je?', 'Moo. Excuse me, lady, can you eat the white stuff?')),
            ('marzanna', ('Nie. Wracaj do matki.', 'No. Go back to your mother.')),
            ('youngAurochs', ('A polizać można?', 'Can I lick it, then?')),
            ('marzanna', ('Raz.', 'Once.')),
        ]),
        ('foe', [
            ('foe', ('Zabierz ją stąd. Po mrozie trawa nie wstaje, a my nie mamy drugiej.', 'Take it away from here. Grass does not get up after a frost, and we have no other.')),
            ('marzanna', ('Nie słucha mnie. Ktoś zabrał to, czego słuchała.', 'It does not listen to me. Someone has taken what it used to listen to.')),
            ('foe', ('To idź i znajdź. Szybko. Kto zwleka w drodze, tego dogania pogoda.', 'Then go and find it. Quickly. Who dawdles on the road gets caught by the weather.')),
            (None, ('Akurat ta pogoda nie musiała Marzanny doganiać. Szła tuż przy nodze.', 'This particular weather had no need to catch Marzanna up. It was walking to heel.')),
        ]),
    ],
    'reklamacja': [
        (2, [
            ('battleSmith', ('Reklamacja? Formularz niebieski, w trzech egzemplarzach, z podpisem właściciela towaru.', 'A complaint? The blue form, in triplicate, signed by the owner of the goods.')),
            ('snowLynx', ('Właścicielem jest Dwór.', 'The owner is the Court.')),
            ('battleSmith', ('To proszę o dowód zakupu.', 'Then I will need proof of purchase.')),
            (None, ('Ryś przez chwilę bardzo dokładnie przyglądał się kałamarzowi, aż ten zamarzł.', 'The Lynx gazed very closely at the inkwell for a while, until it froze.')),
        ]),
        ('foe', [
            ('foe', ('Księgi się nie wynosi! W niej jest wszystko: kto ile winien, kto komu oddał.', 'You do not walk off with a ledger! Everything is in it: who owes what, who has paid whom.')),
            ('snowLynx', ('Potrzebuję jednej strony.', 'I need one page.')),
            ('foe', ('Stron się nie wyrywa.', 'One does not tear out pages.')),
            ('snowLynx', ('To biorę całość.', 'Then I am taking the lot.')),
        ]),
    ],
    'nie-nasza-sprawa': [
        (2, [
            ('hordeWarlord', ('Hej, w koronie! Otwieraj, bo sam otworzę!', 'Hey, you in the crown! Open up, or I will open it myself!')),
            ('frostJarl', ('Jest tabliczka.', 'There is a sign.')),
            ('hordeWarlord', ('Widzę. Moi też widzieli. I od tej tabliczki nagle wszyscy chcą iść ze mną.', 'I see it. So have my people. And since that sign they all suddenly want to follow me.')),
            (None, ('Jarl po raz pierwszy zaczął się zastanawiać, czy napis nie był za długi. Albo za krótki.', 'For the first time the Jarl began to wonder whether the sign had been too long. Or too short.')),
        ]),
        ('foe', [
            ('foe', ('Przejść chcieliśmy. Przejść! Nie mieszkać u ciebie w pokojach.', 'We wanted to pass. To pass! Not to move into your rooms.')),
            ('frostJarl', ('Każdy tak mówi przed bramą.', 'So says everyone at the gate.')),
            ('foe', ('A ilu ci się już przed nią zebrało?', 'And how many have you ever had at it?')),
            (None, ('Jarl przeliczył w pamięci. Wyszło, że to pierwsi od stu lat.', 'The Jarl counted back. These turned out to be the first in a hundred years.')),
        ]),
    ],
    'otwarta-szczelina': [
        (2, [
            ('tritonGuard', ('Pani z północy, to przez wasz lód nasze korale dostają kataru.', 'Lady of the North, it is because of your ice that our corals are catching cold.')),
            ('marzanna', ('Korale nie mają nosów.', 'Corals have no noses.')),
            ('tritonGuard', ('Morze to nasza matka. Jeśli matka mówi, że kicha, to kicha.', 'The sea is our mother. If mother says she is sneezing, she is sneezing.')),
            ('marzanna', ('To ją przeproś ode mnie. Robię, co mogę.', 'Then give her my apologies. I am doing what I can.')),
        ]),
        ('foe', [
            ('foe', ('Zamrozisz szczelinę, a kto nam zaręczy, że lód znów nie popłynie?', 'You will freeze the crevasse, but who can promise us the ice will not run again?')),
            ('marzanna', ('Nikt. Mogę przyjść i sprawdzić.', 'No one. I can come and look.')),
            ('foe', ('Ktoś z Dworu sam z siebie proponuje odwiedziny? Morze nie uwierzy.', 'Someone from the Court offering to pay a visit? The sea will never believe it.')),
            (None, ('Marzanna też była trochę zaskoczona.', 'Marzanna was a little surprised herself.')),
        ]),
    ],
    'zimowe-leze': [
        (2, [
            ('runeMatron', ('Jarlu, rachunek można rozłożyć na raty. Dwanaście albo dwadzieścia cztery.', 'Jarl, the bill can be paid in instalments. Twelve or twenty-four.')),
            ('frostJarl', ('Zero.', 'None.')),
            ('runeMatron', ('Takiej raty nie mamy w tabeli.', 'There is no such plan in our tables.')),
            ('frostJarl', ('To zróbcie nową tabelę. Macie długie wieczory.', 'Then draw up a new table. You have long evenings.')),
        ]),
        ('foe', [
            ('foe', ('Cło i przechowanie nie wzięły się z chciwości. Za te monety kupuje się węgiel na zimę.', 'The duty and storage fees are not greed. Those coins buy coal for the winter.')),
            ('frostJarl', ('Węgiel.', 'Coal.')),
            ('foe', ('Piece stoją. Dzieci śpią w butach. A węgiel drogi, odkąd każdy marznie.', 'The furnaces are still. The children sleep in their boots. And coal is dear now that everyone is cold.')),
            (None, ('Jarl nie odpowiedział. Kazał za to przymknąć drzwi, żeby z sieni nie wiało.', 'The Jarl did not answer. He did, however, have the door pulled to, to stop the draught.')),
        ]),
    ],
    'swiety-las': [
        (2, [
            ('elfDruid', ('Pani, ten las ma tysiąc lat. Proszę uważać, gdzie pani mrozi.', 'My lady, this forest is a thousand years old. Please be careful where you freeze.')),
            ('marzanna', ('Uważam. A wiesz, czego tu bronisz?', 'I am careful. Do you know what you are defending here?')),
            ('elfDruid', ('Świątyni.', 'The temple.')),
            ('marzanna', ('A w świątyni?', 'And inside the temple?')),
            (None, ('Elf otworzył usta, zamknął je i obejrzał się na drzwi.', 'The elf opened his mouth, closed it and looked round at the door.')),
        ]),
        ('foe', [
            ('foe', ('Są rzeczy, o których lepiej nie pamiętać. Dla spokoju wszystkich.', 'Some things are better not remembered. For everyone’s peace of mind.')),
            ('marzanna', ('Spokój znam. Mieliśmy go bardzo dużo.', 'I know peace of mind. We have had a great deal of it.')),
            ('foe', ('I źle wam było?', 'And was that so bad?')),
            (None, ('Marzanna pomyślała o sali tronowej, w której kapie z sufitu.', 'Marzanna thought of the throne hall with its dripping ceiling.')),
        ]),
    ],
    'tron-z-lodu': [
        (2, [
            ('goldDragon', ('Jarlu, proszę to przemyśleć. Kto dopilnuje Serca, gdy wam się znów odechce?', 'Jarl, please think it over. Who will look after the Heart when you lose interest again?')),
            ('frostJarl', ('My.', 'We will.')),
            ('goldDragon', ('A jeśli zaśniecie na następne sto lat?', 'And if you doze off for another hundred years?')),
            ('frostJarl', ('Zapukajcie. Brama ma kołatkę.', 'Then knock. The gate has a knocker.')),
        ]),
        ('foe', [
            ('foe', ('Zima to nie jest zabawka. Od niej zależą zbiory w każdej dolinie.', 'Winter is not a toy. The harvest in every valley depends on it.')),
            ('frostJarl', ('Wiem.', 'I know.')),
            ('foe', ('Wiedzieć to mało. Trzeba czasem zejść i zapytać, czy komuś nie za mroźno.', 'Knowing is not enough. Someone has to come down now and then and ask if anyone is too cold.')),
            (None, ('Jarl długo ważył tę radę. Od wroga, ale niegłupia.', 'The Jarl weighed this advice for a long time. It came from an enemy, but it was not foolish.')),
        ]),
    ],
})
