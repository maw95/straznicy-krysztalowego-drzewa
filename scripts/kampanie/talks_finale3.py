# Scenes told during a game in the finale campaign "The Song of the Stones" (format: talks.py).
from finale_common import plain

T = plain({
    'zgubiona-zwrotka': [
        (2, [
            ('foe', ('Koziołku, bez nas twoje stado pije piasek. Grzeczniej.', 'Little goat, without us your herd is drinking sand. Mind your manners.')),
            ('me', ('Za wodę dziękuję. A teraz się posuń, tam pod spodem może być piosenka mojego dziadka.', 'Thank you for the water. Now move over, my grandfather’s song may be under there.')),
            ('foe', ('Piosenka, której nikt nie pamięta, jest słaba. Po co wam coś słabego?', 'A song no one remembers is weak. What do you want with something weak?')),
            ('me', ('Cielęta też są słabe. Jakoś ich nie wyrzucamy.', 'Calves are weak too. Somehow we do not throw them away.')),
        ]),
        ('foe', [
            ('foe', ('Czy w tej waszej pieśni jest coś o nas?', 'Is there anything about us in that song of yours?')),
            ('me', ('Dziesięć zwrotek, dziesięć ludów. To chyba jest.', 'Ten verses, ten peoples. So I should think there is.')),
            ('foe', ('Nikt nas nigdy nie prosi, żebyśmy śpiewali.', 'No one ever asks us to sing.')),
            ('me', ('To zacznijcie ćwiczyć. Fałszować nauczę was za darmo.', 'Then start practising. I will teach you to sing off key for free.')),
        ]),
    ],
    'wydarta-karta': [
        (2, [
            ('foe', ('Dżinie, wytrzyj nogi, zanim wejdziesz do Kaplicy. Aha. No to chociaż ręce.', 'Djinn, wipe your feet before you enter the Chapel. Ah. Well, your hands, at least.')),
            ('me', ('Czy może być gość czystszy od tego, który nie dotyka podłogi?', 'Can there be a cleaner guest than one who does not touch the floor?')),
            ('foe', ('Może. Taki, który niczego nie wynosi.', 'There can. One who carries nothing off.')),
        ]),
        ('foe', [
            ('foe', ('Przez dziewięćset lat nic stąd nie zginęło. Tak nam się przynajmniej zdaje.', 'In nine hundred years nothing has gone missing from here. Or so we believe.')),
            ('me', ('Zdaje się?', 'You believe?')),
            ('foe', ('Od stu lat nikt tu nie zaglądał. Morze nie prowadzi spisu.', 'No one has looked in here for a hundred years. The sea does not take stock.')),
            (None, ('Dżin przycisnął Księgę do piersi. Z niepokojem odkrył, że naprawdę chce ją oddać w całości.', 'The Djinn clutched the Book to his chest. He was alarmed to find that he really wished to return it in one piece.')),
        ]),
    ],
    'pytanie-do-sfinksa': [
        (2, [
            ('foe', ('Odpowiedź to cenna rzecz. Szkoda, żeby się poniewierała po głowach. W szafie będzie bezpieczna.', 'An answer is a precious thing. A pity to leave it lying about in people’s heads. It will be safe in a cabinet.')),
            ('me', ('A będzie ją można wypożyczyć?', 'And will one be able to borrow it?')),
            ('foe', ('Ja przyjmuję. Nie wydaję.', 'I take things in. I do not give them out.')),
        ]),
        ('foe', [
            ('foe', ('Pytaj go, o co chcesz. Tylko zastanów się, czy chcesz to potem wiedzieć.', 'Ask him whatever you like. Only consider whether you want to know it afterwards.')),
            ('me', ('Nie chcę. Wolałabym spać.', 'I do not. I would rather sleep.')),
            ('foe', ('Widzisz, w gruncie rzeczy się zgadzamy. Najlepiej, żeby nic się nie zmieniało.', 'You see, at heart we agree. It is best if nothing ever changes.')),
            ('me', ('O nie. Ja lubię się obudzić i żeby było śniadanie.', 'Oh no. I like to wake up and find that there is breakfast.')),
        ]),
    ],
    'ktorzy-odeszli': [
        (2, [
            ('foe', ('Zawróćcie. W moim śniegu nikt nie ma żadnego interesu.', 'Turn back. No one has any business in my snow.')),
            ('me', ('Interesu nie mamy. Mamy drogę.', 'We have no business. We have a road.')),
            ('foe', ('Dokąd?', 'Leading where?')),
            ('me', ('Jak dojdziemy, to ci powiem. Kto stoi, ten gubi szlak.', 'When we get there, I will tell you. Who stands still loses the trail.')),
        ]),
        ('foe', [
            ('foe', ('Idźcie. Pod szczytem trzymajcie się lewej grani. Prawa się osypuje.', 'Go. Below the summit keep to the left ridge. The right one crumbles.')),
            ('me', ('Czemu mi to mówisz?', 'Why are you telling me this?')),
            ('foe', ('Bo nie chcę was potem odkopywać.', 'Because I do not want to have to dig you out later.')),
            (None, ('Jarl powiedział to bardzo chłodno. Ale powiedział.', 'The Jarl said it very coldly. But he said it.')),
        ]),
    ],
    'goniec-bez-glowy': [
        (2, [
            ('foe', ('Stój! Czego tu chcesz? Gadaj!', 'Halt! What do you want here? Speak up!')),
            (None, ('Jeździec grzecznie rozłożył ręce.', 'The Rider politely spread his hands.')),
            ('foe', ('Aha. Po głowę? Zapasowej nie mam!', 'Aha. After a head, are you? I have no spare!')),
            (None, ('Nie po głowę. Po torbę. Tylko jak to wytłumaczyć bez ust?', 'Not after a head. After a bag. But how do you explain that without a mouth?')),
        ]),
        ('foe', [
            ('foe', ('Ty naprawdę chcesz to tylko dowieźć? Żadnej zemsty, żadnego łupu?', 'You really just want to deliver it? No revenge, no loot?')),
            (None, ('Jeździec przytaknął całym tułowiem.', 'The Rider nodded with his whole body.')),
            ('foe', ('Sto lat roboty i nic z tego dla siebie. Dziwak.', 'A hundred years on the job and nothing in it for yourself. Weirdo.')),
            (None, ('Gniewosz długo patrzył w ślad za nim. Sam też od lat coś ze sobą nosi i wcale nie chce tego nigdzie dowieźć.', 'Gniewosz gazed after him for a long while. He too has been carrying something for years, and has no wish to deliver it anywhere.')),
        ]),
    ],
    'miraz-pokoju': [
        (2, [
            ('foe', ('Mamy akt kupna, z pieczęcią i trzema podpisami. Woda jest nasza od czwartku.', 'We have a deed of sale, with a seal and three signatures. The water has been ours since Thursday.')),
            ('me', ('A widzieliście, ile jej jest?', 'And have you seen how much of it there is?')),
            ('foe', ('W akcie stoi: „dużo”.', 'The deed says: “plenty”.')),
            ('me', ('To chodź, pokażę ci to „dużo”.', 'Then come, and I will show you that “plenty”.')),
        ]),
        ('foe', [
            ('foe', ('U nas zimno, u was sucho. A ja myślałem, że chociaż wody macie pod dostatkiem.', 'We are cold, you are dry. And I thought that water, at least, you had plenty of.')),
            ('me', ('Wszyscy tak myśleli. O to nam chodziło.', 'Everyone thought so. That was the idea.')),
            ('foe', ('Świetna robota. Nabraliście nawet tych, którzy mogliby wam pomóc.', 'Fine work. You fooled even those who might have helped you.')),
            (None, ('Królowa miała na to gotową odpowiedź. Przyjrzała się jej i wolała jej nie mówić.', 'The Queen had an answer ready. She took a look at it and chose not to say it.')),
        ]),
    ],
    'dziesiec-kamieni': [
        (2, [
            ('foe', ('Te kamienie są bardzo stare. Nie powinno się ich oglądać w biegu.', 'These stones are very old. One should not look at them at a run.')),
            ('me', ('To kamienie przy drodze. Kto ma je oglądać, jak nie ten, kto biegnie?', 'They are stones by the road. Who is to look at them, if not someone running?')),
            ('foe', ('Ktoś odpowiedzialny. Po złożeniu wniosku do druidów.', 'Someone responsible. After applying to the druids.')),
            ('me', ('Zanim napiszę wniosek, obiegnę jeszcze ze trzy kręgi.', 'By the time I have written that, I will have run round three more circles.')),
        ]),
        ('foe', [
            ('foe', ('Licz sobie do dziesięciu. Potem ktoś zechce to dziesiąte miejsce zająć. Chcesz tu byle kogo?', 'Count to ten if you like. Then someone will want to take that tenth place. Do you want just anyone here?')),
            ('me', ('U wodopoju nie ma byle kogo. Każdy, kto przychodzi, chce pić.', 'At a water hole there is no such thing as just anyone. Whoever comes is thirsty.')),
            ('foe', ('Jakie to proste. Takie stepowe.', 'How simple. How very steppe.')),
            (None, ('Miało zaboleć, ale Pędziwiatr wziął to za pochwałę.', 'It was meant to sting, but Pędziwiatr took it as praise.')),
        ]),
    ],
    'cala-piesn': [
        (2, [
            ('foe', ('Umarli jako chór? Z całym szacunkiem, Wasza Królewska Mość, brakuje wam płuc.', 'The dead as a choir? With all respect, Your Majesty, you lack lungs.')),
            ('me', ('Mamy za to czas na próby.', 'We do have time to rehearse.')),
            ('wardCaptain', ('I jednego barytona, panie. Prawie całego.', 'And one baritone, my lord. Almost all of him.')),
        ]),
        ('foe', [
            ('foe', ('„Zostaw miejsce”. Dziś jedno miejsce, a jutro obcy w połowie gaju. Tego chcesz?', '“Leave room.” One place today, and tomorrow strangers over half the grove. Is that what you want?')),
            ('me', ('A pojutrze może sąsiedzi.', 'And the day after, perhaps, neighbours.')),
            ('foe', ('Łatwo ci mówić. Ty nie masz nic do stracenia.', 'Easy for you to say. You have nothing to lose.')),
            ('me', ('Mam. Ta pieśń każe mi kiedyś odejść. Mimo to chcę ją śpiewać.', 'I have. This song tells me that one day I must go. I mean to sing it nonetheless.')),
        ]),
    ],
})
