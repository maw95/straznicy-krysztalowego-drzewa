# Scenes told during the games of the campaign of the Desert Empire (format: see talks.py).
from finale_common import plain

T = plain({
    'mapa-studni': [
        (2, [
            ('goblinShaman', ('Ten obrus? Dobry obrus. Ma narysowane kółeczka pod kubki.', 'That tablecloth? A good tablecloth. It has little circles drawn on it for the mugs.')),
            ('bastia', ('To studnie.', 'Those are wells.')),
            ('goblinShaman', ('A te skreślone?', 'And the crossed-out ones?')),
            ('bastia', ('Tam nie stawiaj kubka.', 'Don’t put your mug there.')),
        ]),
        ('foe', [
            ('foe', ('U was podobno woda stoi wszędzie, na każdym horyzoncie. Żałujecie paru łyków?', 'They say there is water on every horizon in your land. Do you begrudge us a few gulps?')),
            ('bastia', ('A próbowaliście się z któregoś napić?', 'Have you tried drinking from one of them?')),
            ('foe', ('Trzy dni do niego idziemy.', 'We have been walking to one for three days.')),
            (None, ('Bastia przestała się oblizywać i przez dłuższą chwilę patrzyła w piasek.', 'Bastia stopped licking her paw and gazed at the sand for quite a while.')),
        ]),
    ],
    'dwadziescia-siedem': [
        (2, [
            ('youngAurochs', ('Ała! Coś mnie uszczypnęło w kopyto!', 'Ow! Something pinched my hoof!')),
            ('scorpionQueen', ('To było ostrzeżenie. Stoisz na moim dachu.', 'That was a warning. You are standing on my roof.')),
            ('youngAurochs', ('Pani mieszka w piasku? A gdzie ma pani okna?', 'You live in the sand? Where are your windows?')),
            ('scorpionQueen', ('Pij i idź, zanim się rozmyślę.', 'Drink and go, before I change my mind.')),
        ]),
        ('foe', [
            ('foe', ('Woda nie pyta, czyja jest. Kto ma pragnienie, ten idzie do niej.', 'Water does not ask whose it is. Who is thirsty walks to it.')),
            ('scorpionQueen', ('Woda nie pyta. Ja bym chciała, żeby ktoś zapytał.', 'The water does not. I would like someone to.')),
            ('foe', ('Zapytamy więc: można?', 'Then we are asking: may we?')),
            ('scorpionQueen', ('Teraz? Po bitwie?', 'Now? After the battle?')),
            (None, ('Królowa nie odpowiedziała „nie”. W jej wypadku to bardzo dużo.', 'The Queen did not say no. Coming from her, that is a great deal.')),
        ]),
    ],
    'slona-karawana': [
        (2, [
            ('tritonKing', ('Dżinie! Oddaj nam morze, a pójdziemy.', 'Djinn! Give us back our sea, and we will go.')),
            ('djinnVizier', ('Z całym szacunkiem, Wasza Mokrość, gdzie miałbym je trzymać? W rękawie?', 'With all respect, Your Wetness, where would I keep it? Up my sleeve?')),
            ('tritonKing', ('W lampie dżina różne rzeczy się mieszczą.', 'All sorts of things fit into a djinn’s lamp.')),
            ('djinnVizier', ('To nie ta lampa. W tej jest ciasno i gorąco.', 'This is not that kind of lamp. It is cramped and hot in there.')),
        ]),
        ('foe', [
            ('foe', ('Morze to nasza krewna. Jak się choruje w rodzinie, idzie się choćby przez piach.', 'The sea is our kin. When someone in the family is ill, you go, even across sand.')),
            ('djinnVizier', ('Rozumiem to lepiej, niż wypada mi przyznać.', 'I understand that better than it is proper for me to admit.')),
            ('foe', ('To czemu brama zamknięta?', 'Then why is the gate shut?')),
            (None, ('Dżin Wezyr szukał odpowiedzi w protokole. Protokół przewidywał tylko ukłon.', 'The Djinn Vizier searched the protocol for an answer. The protocol provided only for a bow.')),
        ]),
    ],
    'licytacja': [
        (2, [
            ('camelPrince', ('Droga Bastio, dla ciebie zniżka. Kropla gratis przy zakupie stu.', 'My dear Bastia, a discount for you. One drop free with every hundred.')),
            ('bastia', ('A czyja to woda?', 'And whose water is it?')),
            ('camelPrince', ('Tego, kto pyta? Nie. Tego, kto płaci.', 'The one who asks? No. The one who pays.')),
            (None, ('Bastia zapamiętała sobie dokładnie, gdzie Książę trzyma sakwę. Na później.', 'Bastia made a careful note of where the Prince kept his saddlebag. For later.')),
        ]),
        ('foe', [
            ('foe', ('Kupione legalnie! Pieczęć, data, dwóch świadków. Czego jeszcze trzeba?', 'Bought fair and square! Seal, date, two witnesses. What more is needed?')),
            ('bastia', ('Żeby sprzedawca to miał.', 'For the seller to own it.')),
            ('foe', ('Tego w umowie nie było.', 'That was not in the contract.')),
            ('bastia', ('A kuźnie bardzo gorące?', 'Are your forges running very hot?')),
            ('foe', ('Coraz zimniejsze. Ale chłodzić i tak trzeba.', 'Colder all the time. But they still need cooling.')),
        ]),
    ],
    'ten-ktory-pije': [
        (2, [
            ('greatAurochs', ('Królowo, kiedy to coś wylezie, zdepczemy je. Proszę się odsunąć.', 'Queen, when that thing crawls out, we will trample it. Kindly stand aside.')),
            ('scorpionQueen', ('Siedzę tu dłużej niż ty chodzisz. Sam się odsuń.', 'I have been sitting here longer than you have been walking. Stand aside yourself.')),
            ('greatAurochs', ('Pod moimi kopytami drży ziemia.', 'The earth trembles under my hooves.')),
            ('scorpionQueen', ('Właśnie. A ono słyszy.', 'Exactly. And it can hear.')),
        ]),
        ('foe', [
            ('foe', ('Pijemy z jednej wody, a bijemy się jak o dwie.', 'We drink from one water and fight as though there were two.')),
            ('scorpionQueen', ('Bo jedna to za mało na tyle gardeł.', 'Because one is not enough for so many throats.')),
            ('foe', ('Cielę, które dziś nie wypije, jutro nie wstanie. Pamiętaj o tym, gdy już będzie twoja.', 'A calf that does not drink today will not get up tomorrow. Remember that once the water is yours.')),
            (None, ('Królowa udała, że nie słucha. Kolec jednak opuściła.', 'The Queen pretended not to be listening. She did lower her sting, though.')),
        ]),
    ],
    'biale-namioty': [
        (2, [
            ('hordeWarlord', ('Wezyr! Wracaj do pałacu, zanim ci się ten turban zakurzy.', 'Vizier! Back to your palace before that turban gets dusty.')),
            ('djinnVizier', ('Czy wolno spytać, czego pan tak dzielnie strzeże?', 'May one ask what it is you are guarding so bravely?')),
            ('hordeWarlord', ('Wolno spytać. Nie wolno zajrzeć.', 'One may ask. One may not look.')),
            ('goblinShaman', ('Szefie, a my możemy? Bo to coś w środku chlupie.', 'Boss, can we? Only whatever is in there is sloshing.')),
        ]),
        ('foe', [
            ('foe', ('Płacą nam wodą. Za wodę pilnowalibyśmy nawet pustego worka.', 'We are paid in water. For water we would guard an empty sack.')),
            ('djinnVizier', ('A gdyby worek nie był pusty, tylko cudzy?', 'And if the sack were not empty, but someone else’s?')),
            ('foe', ('Spragniony nie czyta, co pisze na beczce.', 'The thirsty do not read what is written on the barrel.')),
            ('djinnVizier', ('Przez trzysta lat też starałem się nie czytać.', 'For three hundred years I, too, tried not to read.')),
        ]),
    ],
    'zagadka-sfinksa': [
        (2, [
            ('unicornKing', ('Przyszliście prosić o pomoc z wojskiem na kręgach?', 'You came to ask for help, and put an army on the stone circles?')),
            ('bastia', ('Pierwszy raz prosimy. Nie wiedziałam, ile osób się zabiera.', 'It is our first time asking. I did not know how many one brings along.')),
            ('unicornKing', ('Zwykle mniej.', 'Fewer, as a rule.')),
            ('bastia', ('Zwykle też mniej się przerywa w pół zdania.', 'As a rule one also gets interrupted less in the middle of a sentence.')),
        ]),
        ('foe', [
            ('foe', ('Chcemy wam tylko pomóc. Czemu to takie trudne?', 'We only want to help you. Why is that so difficult?')),
            ('bastia', ('A zapytaliście, w czym?', 'Did you ask with what?')),
            ('foe', ('Przecież widać. Nie macie wody, trzeba was stąd zabrać.', 'But it is plain to see. You have no water, so you must be moved.')),
            ('bastia', ('Widać też, że drzemie mi się najlepiej tutaj.', 'It is also plain to see that this is where I nap best.')),
        ]),
    ],
    'ostatni-miraz': [
        (2, [
            ('ironThane', ('Było was trzy tysiące. Liczyliśmy z góry.', 'There were three thousand of you. We counted from the hill.')),
            ('bastia', ('A ilu widzisz teraz?', 'And how many can you see now?')),
            ('ironThane', ('Kot, dzban z dymem i kilku chudych. Gdzie reszta?', 'A cat, a puff of smoke in a turban and a few skinny ones. Where are the rest?')),
            ('bastia', ('Tam, gdzie twoje ciepło. Nie ma i już.', 'Wherever your warmth has gone. Not here, and that is that.')),
        ]),
        ('foe', [
            ('foe', ('Zdjęliście miraże i staliście tak, na widoku? Kto tak robi?', 'You took down the mirages and just stood there in plain view? Who does that?')),
            ('bastia', ('Ktoś, komu chce się pić.', 'Someone who is thirsty.')),
            ('foe', ('My też pokazalibyśmy, jak u nas źle. Tylko kto by przyszedł pomóc?', 'We could show how bad things are with us, too. Only who would come to help?')),
            (None, ('Bastia otworzyła drugie oko, a tego nie robi dla byle kogo.', 'Bastia opened her other eye, something she does not do for just anyone.')),
        ]),
    ],
})
