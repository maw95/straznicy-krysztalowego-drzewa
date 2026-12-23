from finale_common import plain

T = plain({
    'zawalona-sztolnia': [
        (2, [
            ('shieldDwarf', ('Strażniczko, ten strop trzyma się na jednym stemplu.', 'Warden, this roof is resting on a single prop.')),
            ('passWarden', ('Czyim?', 'Whose?')),
            ('shieldDwarf', ('Naszym. Jest podpis prapradziadka.', 'One of ours. My great-great-grandfather signed it.')),
            ('passWarden', ('To wytrzyma. Tylko nie kichaj.', 'Then it will hold. Just do not sneeze.')),
        ]),
        ('foe', [
            ('foe', ('Po co wam ten młot? Macie młotów pełną górę.', 'What do you want that hammer for? You have a mountain full of hammers.')),
            ('passWarden', ('Tym rozpalono pierwszy ogień.', 'The first fire was lit with this one.')),
            ('foe', ('A my nie mamy czym rozpalić następnego.', 'And we have nothing to light the next one with.')),
            (None, ('Strażniczka znała na pamięć wiele tabel. W żadnej nie było, co się na to odpowiada.', 'The Warden knew many tables by heart. None of them said what one answers to that.')),
        ]),
    ],
    'straznica-przeleczy': [
        (2, [
            ('shieldDwarf', ('Policzyłem rogi. Dwieście czternaście.', 'I have counted the horns. Two hundred and fourteen.')),
            ('passWarden', ('To sto siedem bawołów.', 'That makes a hundred and seven buffalo.')),
            ('shieldDwarf', ('Albo dwieście czternaście jednorogich.', 'Or two hundred and fourteen with one horn each.')),
            ('passWarden', ('Trzymaj tarczę i przestań mnie straszyć.', 'Hold your shield and stop frightening me.')),
        ]),
        ('foe', [
            ('foe', ('Nie chcemy waszych domów. Z tyłu się pali, a cielęta nie umieją zawracać.', 'We do not want your homes. There is fire behind us, and calves do not know how to turn back.')),
            ('passWarden', ('Za przełęczą śpią dzieci.', 'There are children asleep beyond the pass.')),
            ('foe', ('To czemu nikt nam nie pokazał innej drogi?', 'Then why did no one show us another way?')),
            ('passWarden', ('Bo nikt od nas nie schodzi na dół. Jest druga, w lewo za suchą sosną.', 'Because none of us ever goes down. There is another: turn left past the dead pine.')),
        ]),
    ],
    'szlak-bursztynowy': [
        (2, [
            ('battleSmith', ('Tanie, kupiec chce za śledzia tyle co za kilof.', 'Thane, the merchant wants as much for a herring as for a pickaxe.')),
            ('ironThane', ('Dobry ten śledź?', 'Is it a good herring?')),
            ('battleSmith', ('Nie. Ale ostatni. Mówi tak od trzech dni.', 'No. But it is the last one. He has been saying so for three days.')),
            ('ironThane', ('Zajmiemy faktorię, to znajdzie się przedostatni.', 'Once we take the trading post, a second to last one will turn up.')),
        ]),
        ('foe', [
            ('foe', ('U nas cena jest jak fala: raz wyżej, raz niżej. Dzięki temu każdy coś ugra.', 'With us a price is like a wave: now higher, now lower. That way everyone gets something out of it.')),
            ('ironThane', ('U nas cena jest wybita na blasze i przykręcona do ściany.', 'With us a price is stamped on a plate and screwed to the wall.')),
            ('foe', ('A jak się świat zmieni?', 'And when the world changes?')),
            ('ironThane', ('Przykręcamy nową. Po naradzie. Narada trwa rok.', 'We screw on a new one. After a council. The council takes a year.')),
        ]),
    ],
    'runy-w-lodzie': [
        (2, [
            ('battleSmith', ('Matko Run, przyłożyłem ucho do lodu. Coś tam stuka. Powoli, raz na długo.', 'Rune Matron, I put my ear to the ice. Something is knocking in there. Slowly, once in a long while.')),
            ('runeMatron', ('Lód pracuje.', 'The ice is working.')),
            ('battleSmith', ('Lód nie pracuje tak równo. To my tak pracujemy.', 'Ice does not work that evenly. That is how we work.')),
            ('runeMatron', ('To rąb delikatnie.', 'Then cut gently.')),
        ]),
        ('foe', [
            ('foe', ('Dzwonki w tym lesie grają, odkąd pamiętam. Odkąd kujecie lód, grają fałszywie.', 'The chimes in this forest have played for as long as I remember. Since you started hacking at the ice, they play out of tune.')),
            ('runeMatron', ('To runy. Runa fałszuje, kiedy przed czymś ostrzega.', 'Those are runes. A rune goes out of tune when it is warning of something.')),
            ('foe', ('Przed czym?', 'Of what?')),
            ('runeMatron', ('Jeszcze nie wiem. Wy też nie, skoro pytasz.', 'I do not know yet. Nor do you people, if you are asking.')),
        ]),
    ],
    'kolos-z-glebin': [
        (2, [
            ('shieldDwarf', ('Tanie, w księdze stoi: Kolosa budzić tylko za pisemną zgodą trzech mistrzów.', 'Thane, the book says: the Colossus is to be woken only with the written consent of three masters.')),
            ('ironThane', ('Ktoś wyraził zgodę?', 'Did anyone give it?')),
            ('shieldDwarf', ('Dwóch nie żyje, a trzeci twierdzi, że spał.', 'Two are dead, and the third says he was asleep.')),
            ('ironThane', ('To bijemy go bez formularza.', 'Then we fight it without the form.')),
        ]),
        ('foe', [
            ('foe', ('Wam stygnie jedna kuźnia i już lament. Nasze są zimne, odkąd je postawiliśmy.', 'One of your forges cools and you all start wailing. Ours have been cold since the day we built them.')),
            ('ironThane', ('A umiecie takie serce obsadzić? Źle włożone rozsadza piec.', 'And do you know how to seat a heart like that? Put in wrong, it blows the furnace apart.')),
            ('foe', ('To przyślij kogoś, kto umie.', 'Then send us someone who does.')),
            (None, ('Tan zapisał to w notesie pod „bezczelność”. Potem skreślił i przeniósł na stronę „do przemyślenia”.', 'The Thane noted it down under “cheek”. Then he crossed it out and moved it to the page marked “to think about”.')),
        ]),
    ],
    'wojna-o-rude': [
        (2, [
            ('shieldDwarf', ('Tanie, bawoły patrzą, jak kopiemy szaniec.', 'Thane, the buffalo are watching us dig the rampart.')),
            ('ironThane', ('Przeszkadzają?', 'Are they in the way?')),
            ('shieldDwarf', ('Nie. Jeden co chwila kręci łbem. Chyba uważa, że źle trzymam łopatę.', 'No. One keeps shaking its head. I think it believes I am holding the shovel wrong.')),
            ('ironThane', ('Trzymasz źle.', 'You are.')),
        ]),
        ('foe', [
            ('foe', ('A co będziecie jeść, jak już wyjmiecie spod stepu całe żelazo?', 'And what will you eat once you have taken all the iron from under the steppe?')),
            ('ironThane', ('Chleb. Kupimy od tych, co mają pola.', 'Bread. We will buy it from those who have fields.')),
            ('foe', ('Pole bez trawy wokół wywieje wiatr, a trawa nie lubi dziur.', 'A field with no grass round it blows away, and grass does not care for holes.')),
            ('ironThane', ('Zapiszę to.', 'I will write that down.')),
            ('foe', ('Zapisz. Tylko trawa nie umie czytać.', 'Do. Only grass cannot read.')),
        ]),
    ],
    'klatwa-runy': [
        (2, [
            ('battleSmith', ('Matko Run, ktoś zostawił pod drzewem świeży miód. Karmią ten kamień?', 'Rune Matron, someone has left fresh honey under a tree. Do they feed that stone?')),
            ('runeMatron', ('Może to dla pszczół. A może ze zwyczaju. Czasem robi się coś tak długo, że nikt nie pamięta dla kogo.', 'It may be for the bees. Or it is habit. Sometimes a thing is done so long that no one remembers whom it is for.')),
            ('battleSmith', ('Jak u nas z młotkiem nad drzwiami?', 'Like our little hammer over the door?')),
            ('runeMatron', ('Młotka nad drzwiami nie ruszaj.', 'You leave the hammer over the door alone.')),
        ]),
        ('foe', [
            ('foe', ('Sto lat ten kamień nikomu nie wadził.', 'For a hundred years that stone troubled no one.')),
            ('runeMatron', ('Wadził jednemu sercu. Pękło.', 'It troubled one heart. The heart cracked.')),
            ('foe', ('Serce z brązu. Czy to się liczy?', 'A heart in a bronze body. Does that count?')),
            ('runeMatron', ('A drzewo? Też nie ma tętna, a chodzicie koło niego na palcach.', 'And a tree? It has no pulse either, yet you tiptoe round it.')),
            (None, ('Długo nie było odpowiedzi. Potem cichutko zadzwonił któryś z dzwonków.', 'No answer came for a long time. Then one of the chimes rang, very softly.')),
        ]),
    ],
    'serce-gory': [
        (2, [
            ('shieldDwarf', ('Tanie, dzieci w halach pytają, czy można już zdjąć futra.', 'Thane, the children in the halls are asking if they can take their furs off yet.')),
            ('ironThane', ('Powiedz, że jutro.', 'Tell them tomorrow.')),
            ('shieldDwarf', ('Wczoraj też powiedziałem, że jutro.', 'I told them tomorrow yesterday.')),
            ('ironThane', ('To się pospieszmy, żeby choć raz wyszło na twoje.', 'Then let us hurry, so that you are right for once.')),
        ]),
        ('foe', [
            ('foe', ('Wy chcecie tym napalić w piecu. My chcemy, żeby coś urosło.', 'You want to stoke a furnace with it. We want something to grow.')),
            ('ironThane', ('U nas w środku Góry nic nie rośnie.', 'Nothing grows where we live, inside the Mountain.')),
            ('foe', ('To wiesz, jak to jest.', 'Then you know what it is like.')),
            (None, ('Tan długo gładził brodę. Do tej pory sądził, że akurat to ich różni.', 'The Thane stroked his beard for a long time. Until then he had thought that was just where they differed.')),
        ]),
    ],
})
