# Scenes told during the games of the campaign of the Free Company (format: talks.py).
from finale_common import plain

T = plain({
    'zlecenie-pierwsze': [
        (2, [
            ('magpieThief', ('Bajdurko, tam leży łyżka. Srebrna!', 'Bajdurka, there is a spoon lying over there. A silver one!')),
            ('wildcatBajka', ('Przyszliśmy po Perłę. Tylko po Perłę.', 'We came for the Pearl. Only for the Pearl.')),
            ('magpieThief', ('Perła jest daleko. A łyżka błyszczy już teraz.', 'The Pearl is far away. The spoon is shining right now.')),
            ('wildcatBajka', ('Dobrze. Ale w rachunku będzie, że łyżka nas napadła.', 'All right. But the accounts will say the spoon attacked us.')),
        ]),
        ('foe', [
            ('foe', ('Wystarczyło przyjść i zapytać. Od dawna nikt do nas nie przychodzi z pytaniem.', 'You only had to come and ask. It has been a long time since anyone came to us with a question.')),
            ('wildcatBajka', ('Pytać? A to się opłaca?', 'Ask? Is there any money in that?')),
            ('foe', ('Czasem częstują zupą z wodorostów.', 'Sometimes you get offered seaweed soup.')),
            (None, ('Żbiczka obiecała sobie, że to przemyśli. Gdzieś daleko od zupy.', 'The Wildcat promised herself to think it over. Somewhere far from the soup.')),
        ]),
    ],
    'trzy-kladki': [
        (2, [
            ('otterSmuggler', ('Kruku, ogr pyta, czy myto można zapłacić w jajkach.', 'Raven, an ogre is asking whether the toll can be paid in eggs.')),
            ('ravenSeer', ('Co to za jajka?', 'What sort of eggs?')),
            ('otterSmuggler', ('Na razie niczyje. Siedzi na nich bardzo zła gęś.', 'No one’s, so far. There is a very angry goose sitting on them.')),
            ('ravenSeer', ('Widzę, jak to się skończy. Nie bierz jajek.', 'I see how this ends. Do not take the eggs.')),
        ]),
        ('foe', [
            ('foe', ('Dwa miedziaki od łba. A my mamy same łby i ani jednego miedziaka.', 'Two coppers a head. And we have nothing but heads, and not a single copper.')),
            ('ravenSeer', ('Wiem. Widzę, że nie kłamiesz.', 'I know. I can see you are not lying.')),
            ('foe', ('To czemu stoisz z tymi przy szlabanie?', 'Then why are you standing with the ones at the barrier?')),
            ('ravenSeer', ('Bo to moi. Głupi pomysł też można mieć razem.', 'Because they are mine. One can share a bad idea too.')),
        ]),
    ],
    'zlecenie-drugie': [
        (2, [
            ('beaverEngineer', ('Piękny tunel, Borsuku. Stemple równe, woda nie kapie.', 'A lovely tunnel, Badger. Props all even, not a drip of water.')),
            ('badgerSapper', ('Szkoda, że nikt go nie obejrzy.', 'A pity no one will ever see it.')),
            ('beaverEngineer', ('Najlepsza robota to taka, której nikt nie widzi.', 'The best work is the work no one sees.')),
            ('badgerSapper', ('Tak się mówi o fundamentach. O włamaniach trochę rzadziej.', 'They say that about foundations. Rather less often about burglaries.')),
        ]),
        ('foe', [
            ('foe', ('Fachowiec przysięgał, że tego zamka nie da się otworzyć!', 'The expert swore that lock could not be opened!')),
            ('badgerSapper', ('Bo się nie da. Od tej strony, co próbowaliście.', 'And it cannot. Not from the side you tried.')),
            ('foe', ('A z której się da?', 'And from which side can it?')),
            ('badgerSapper', ('To osobna usługa.', 'That is a separate service.')),
            (None, ('Zabrzmiało to gorzej, niż miało. Borsuk długo potem nie patrzył nikomu w oczy.', 'It sounded worse than he had meant. For a long while afterwards the Badger met no one’s eye.')),
        ]),
    ],
    'wszyscy-naraz': [
        (2, [
            ('foxCaptain', ('Bajdurko, wiesz już, jak to opowiemy?', 'Bajdurka, have you worked out how we will tell this?')),
            ('wildcatBajka', ('Broniliśmy karczmy przed tysiącem rycerzy.', 'We defended the tavern against a thousand knights.')),
            ('foxCaptain', ('Jest ich trzydziestu.', 'There are thirty of them.')),
            ('wildcatBajka', ('W drugiej zwrotce przyjdzie reszta.', 'The rest arrive in the second verse.')),
        ]),
        ('foe', [
            ('foe', ('Braliście od nas i od tamtych naraz. A my wam naprawdę ufaliśmy.', 'You took from us and from the others at the same time. And we truly trusted you.')),
            ('wildcatBajka', ('Ufaliście? Płaciliście z góry i liczyliście resztę.', 'Trusted? You paid in advance and counted your change.')),
            ('foe', ('Kto komuś nie ufa, ten nie płaci z góry.', 'No one pays in advance to somebody they do not trust.')),
            (None, ('Bajdurka szukała zabawnej odpowiedzi. Szukała bardzo długo.', 'Bajdurka searched for a funny answer. She searched for a very long time.')),
        ]),
    ],
    'skarbiec-ktory-gryzie': [
        (2, [
            ('otterSmuggler', ('Mówiłam, żeby rozłożyć to po kilku piwnicach.', 'I said we should spread it over several cellars.')),
            ('badgerSapper', ('Mówiłaś, żeby rozłożyć to po kilku kupcach.', 'You said we should spread it over several buyers.')),
            ('otterSmuggler', ('Kupiec to też piwnica, tylko z nogami.', 'A buyer is a cellar too, only with legs.')),
        ]),
        ('foe', [
            ('foe', ('U nas mówią: nie bierz na grzbiet więcej, niż uniesiesz. Zwłaszcza cudzego.', 'We have a saying: put no more on your back than you can carry. Least of all what is not yours.')),
            ('badgerSapper', ('Unieśliśmy wszystko. Potem postawiliśmy w jednym kącie.', 'We carried the lot. Then we put it all down in one corner.')),
            ('foe', ('Światło to nie siano. Nie układa się go w stóg.', 'Light is not hay. You do not pile it in a stack.')),
            (None, ('Borsuk znał się na magazynach. Na sianie, jak się okazało, wcale.', 'The Badger knew all about storerooms. About hay, as it turned out, nothing at all.')),
        ]),
    ],
    'zlecenie-trzecie': [
        (2, [
            ('martenSlasher', ('Trzeci raz ta sama Perła. Zaczynam ją lubić.', 'The same Pearl for the third time. I am growing fond of her.')),
            ('ravenSeer', ('Ona ma nas dosyć.', 'She has had enough of us.')),
            ('martenSlasher', ('Widzisz to w przyszłości?', 'Do you see that in the future?')),
            ('ravenSeer', ('Nie. Po prostu na jej miejscu też bym miał.', 'No. I simply would have, in her place.')),
        ]),
        ('foe', [
            ('foe', ('Od Klanu do nas, od nas do Klanu. Nawet przypływ nie chodzi tak często.', 'From the Clan to us, from us to the Clan. Not even the tide goes back and forth so often.')),
            ('ravenSeer', ('Płacą nam za każdy kurs.', 'We are paid for every trip.')),
            ('foe', ('A kto płaci tam, skąd ją akurat zabieracie?', 'And who pays in the place you happen to be taking her from?')),
            (None, ('Kruk widział wiele rzeczy, zanim się zdarzyły. Tej jednej wolał nie oglądać.', 'The Raven saw many things before they happened. This one he preferred not to look at.')),
        ]),
    ],
    'ksiega-zlecen': [
        (2, [
            ('magpieThief', ('Borsuku, po co nam stara księga? Nawet się nie błyszczy.', 'Badger, what do we want with an old book? It does not even shine.')),
            ('badgerSapper', ('Chcę wiedzieć, co moi robili sto lat temu.', 'I want to know what my folk were doing a hundred years ago.')),
            ('magpieThief', ('A jak coś wstydliwego?', 'And if it was something shameful?')),
            ('badgerSapper', ('To przynajmniej będzie wiadomo, po kim to mam.', 'Then at least we will know where I get it from.')),
        ]),
        ('foe', [
            ('foe', ('Tej księgi nie wolno nam otwierać. Starsi mówią, że lepiej nie wiedzieć.', 'We are not allowed to open that book. The elders say it is better not to know.')),
            ('badgerSapper', ('I nikt nie zajrzał? Przez sto lat?', 'And no one has peeked? In a hundred years?')),
            ('foe', ('Jesteśmy dobrze wychowani.', 'We were well brought up.')),
            (None, ('Borsuk nie był. Po raz pierwszy w życiu uznał to za szczęście.', 'The Badger was not. For the first time in his life he counted that as luck.')),
        ]),
    ],
    'za-barem': [
        (2, [
            ('wildcatBajka', ('Jak go nazwiemy? Proponuję: Wielki Przesławny Relikt Bajdurki.', 'What shall we call it? I suggest the Great and Glorious Relic of Bajdurka.')),
            ('badgerSapper', ('Nie zmieści się na szyldzie.', 'It will not fit on the sign.')),
            ('wildcatBajka', ('Zrobimy większy szyld.', 'We will make a bigger sign.')),
            ('badgerSapper', ('To nie zmieści się na karczmie.', 'Then it will not fit on the tavern.')),
        ]),
        ('foe', [
            ('foe', ('Po co wam własny Relikt? Nie macie nawet pola, które mogłoby uschnąć.', 'What do you want a Relic of your own for? You do not even have a field that could wither.')),
            ('wildcatBajka', ('Wszyscy mają, to my też chcemy.', 'Everyone has one, so we want one too.')),
            ('foe', ('U nas nie mieć znaczy marznąć, a nie zazdrościć.', 'Where we come from, to go without means to freeze, not to envy.')),
            (None, ('Bajdurka umiała każdą historię opowiedzieć tak, żeby wypaść dobrze. Przy tej się zacięła.', 'Bajdurka could tell any story so that she came off well. With this one she got stuck.')),
        ]),
    ],
})
