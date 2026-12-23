# Scenes told during the games of the campaign of the Forest Swarm (format: talks.py).
from finale_common import plain

T = plain({
    'dzien-dobry': [
        (2, [
            ('beetleGuard', ('Goliacie, oni strzelają.', 'Goliath, they are shooting.')),
            ('goliathBeetle', ('My widzimy. Może oni tak mówią „dzień dobry”.', 'We can see. Perhaps that is how they say “good morning”.')),
            ('beetleGuard', ('To my też im odpowiadamy?', 'So do we answer them?')),
            ('goliathBeetle', ('Odpowiadamy. Ale grzecznie. I nie za mocno.', 'We answer. But politely. And not too hard.')),
        ]),
        ('foe', [
            ('foe', ('Ten gaj sadzili nasi dziadkowie. Drzewko po drzewku. Po co tu leziecie?', 'Our grandparents planted this grove. Sapling by sapling. Why are you crawling into it?')),
            ('goliathBeetle', ('My pamiętamy. Oni śpiewali przy sadzeniu i trochę fałszowali.', 'We remember. They sang while they planted, a little out of tune.')),
            ('foe', ('Skąd wy to wiecie?', 'How could you know that?')),
            (None, ('Było to pierwsze pytanie, jakie ktoś z Przymierza zadał Rojowi. Rój bardzo się wzruszył.', 'It was the first question anyone of the Alliance had ever asked the Swarm. The Swarm was deeply moved.')),
        ]),
    ],
    'kto-wierci': [
        (2, [
            ('firefly', ('Królowo, tu jest głośno i ciemno. My trochę się boimy.', 'Queen, it is loud and dark here. We are a little afraid.')),
            ('mantisQueen', ('My się nie boimy. Ty się boisz. To co innego.', 'We are not afraid. You are afraid. That is another thing.')),
            ('firefly', ('A możemy się bać za twoimi plecami?', 'May we be afraid behind you?')),
            ('mantisQueen', ('Za plecami wolno. Tylko nie świeć mi w oczy.', 'Behind me you may. Only do not shine in my eyes.')),
        ]),
        ('foe', [
            ('foe', ('Jeden korzeń. Drzewo ma ich tysiące. Policzyliśmy, nic mu nie będzie.', 'One root. The Tree has thousands of them. We did the sums, it will come to no harm.')),
            ('mantisQueen', ('Masz dziesięć palców. My bierzemy jeden. Nic ci nie będzie.', 'You have ten fingers. We take one. You will come to no harm.')),
            ('foe', ('Tak się tego nie liczy.', 'That is not how one counts it.')),
            ('mantisQueen', ('Korzeń tak to liczy.', 'That is how the root counts it.')),
        ]),
    ],
    'ogien-na-grzybni': [
        (2, [
            ('sporeling', ('Larwy się budzą i pytają, czy to już lato, bo tak ciepło.', 'The larvae are waking and asking whether it is summer already, it is so warm.')),
            ('elderMycelium', ('My mówimy im, że to tylko ogniska. I że mogą jeszcze pospać.', 'We tell them it is only campfires. And that they may sleep a little longer.')),
            ('sporeling', ('Pytają też, kto przy tych ogniskach siedzi.', 'They also ask who is sitting by those fires.')),
            ('elderMycelium', ('Ktoś głodny. Śpijcie.', 'Someone hungry. Sleep now.')),
        ]),
        ('foe', [
            ('foe', ('Grzyb na polu to u nas koniec pola. Tak było zawsze. To po co czekać z pochodnią?', 'A mushroom in a field means the end of the field. It has always been so. Why wait with the torch?')),
            ('elderMycelium', ('A po spaleniu coś tam rośnie?', 'And after the burning, does anything grow there?')),
            ('foe', ('Nie.', 'No.')),
            (None, ('Muchomor nic więcej nie powiedział. Czasem pytanie musi chwilę poleżeć w ziemi.', 'The Toadstool said nothing more. Sometimes a question has to lie in the soil for a while.')),
        ]),
    ],
    'dobra-ziemia': [
        (2, [
            ('armoredSnail', ('My już jesteśmy przy kamieniach.', 'We have reached the stones.')),
            ('elderMycelium', ('Którzy my? Widzimy tylko pustą ścieżkę.', 'Which of us? We see only an empty path.')),
            ('armoredSnail', ('My, ślimak. Jesteśmy przy pierwszym kamieniu. Zaraz. Prawie. W czwartek.', 'We, the snail. We are at the first stone. Soon. Nearly. On Thursday.')),
        ]),
        ('foe', [
            ('foe', ('U nas mówią: co wyrosło przez noc, tego rano nie jedz.', 'We have a saying: what grew overnight, do not eat in the morning.')),
            ('elderMycelium', ('My rośniemy głównie nocą.', 'We grow mostly at night.')),
            ('foe', ('No właśnie.', 'Exactly.')),
            ('elderMycelium', ('To zjedzcie w południe.', 'Then eat it at noon.')),
        ]),
    ],
    'glodny-korzen': [
        (2, [
            ('mycoMother', ('Królowo, my pamiętamy ten korzeń. Był cienki jak nitka.', 'Queen, we remember this root. It was as thin as a thread.')),
            ('mantisQueen', ('Nitek się nie pamięta.', 'One does not remember threads.')),
            ('mycoMother', ('Nosiłaś mu rosę.', 'You used to bring it dew.')),
            ('mantisQueen', ('Raz. No, codziennie. To bez znaczenia. Naprzód.', 'Once. Well, every day. It is of no importance. Forward.')),
        ]),
        ('foe', [
            ('foe', ('Morze to nasza rodzina. Kiedy coś wypija ci krewnego, nie pytasz, czy miało trudne dzieciństwo.', 'The sea is our family. When something is drinking your kin, you do not ask whether it had a hard childhood.')),
            ('mantisQueen', ('Korzeń to nasza rodzina.', 'The root is our family.')),
            ('foe', ('I co teraz? Dwie rodziny i coraz mniej wody.', 'And what now? Two families, and less water every day.')),
            (None, ('Modliszka uznała, że to słabe pytanie. Potem całą drogę szukała na nie odpowiedzi.', 'The Mantis decided it was a weak question. Then she looked for an answer to it the whole way.')),
        ]),
    ],
    'za-duzo-nas': [
        (2, [
            ('sporeling', ('Goliacie, tamci my mówią, że my to nie my.', 'Goliath, the we over there say that we are not we.')),
            ('goliathBeetle', ('A kto?', 'Then who?')),
            ('sporeling', ('Nie wiedzą. Dlatego tak głośno krzyczą.', 'They do not know. That is why they are shouting so loud.')),
            ('goliathBeetle', ('To my podchodzimy bliżej. Z daleka nie da się przytulić.', 'Then we go closer. No one can hug from far away.')),
        ]),
        ('foe', [
            ('foe', ('Od tygodnia śpię w butach, bo co je zdejmę, to coś w nich rośnie.', 'I have been sleeping in my boots for a week, because whenever I take them off something grows in them.')),
            ('goliathBeetle', ('My przepraszamy. To my, ale my tego nie chcemy.', 'We are sorry. It is us, but we do not want it.')),
            ('foe', ('Jak to: wy, ale nie chcecie?', 'What do you mean, it is you but you do not want it?')),
            (None, ('Goliat tłumaczył bardzo długo. W końcu usłyszał: „Dobra, rozumiem. Mój brzuch też tak ma po kiszonej kapuście”.', 'Goliath explained at great length. In the end he heard: “All right, I understand. My belly does the same after sauerkraut.”')),
        ]),
    ],
    'glosy-z-dolu': [
        (2, [
            ('mushroomSeer', ('My widzimy przyszłość. Będzie bardzo gorąco.', 'We see the future. It is going to be very hot.')),
            ('elderMycelium', ('To widzimy wszyscy. Już jest gorąco.', 'We can all see that. It is hot already.')),
            ('mushroomSeer', ('Ale my to widzieliśmy wcześniej.', 'Yes, but we saw it first.')),
        ]),
        ('foe', [
            ('foe', ('Tego, co się śni pod tą górą, nie słucha się bez pytania.', 'What is dreamed beneath this mountain is not to be listened to without asking.')),
            ('elderMycelium', ('My pytamy. Czy wolno posłuchać?', 'We are asking. May we listen?')),
            ('foe', ('Nie.', 'No.')),
            ('elderMycelium', ('A czy ktoś tam na dole chciałby, żeby go wreszcie usłyszano?', 'And might someone down there wish to be heard at last?')),
            (None, ('Na to odpowiedzi nie było. Było tylko długie, zmęczone westchnienie.', 'To that there was no answer. There was only a long, tired sigh.')),
        ]),
    ],
    'matecznik': [
        (2, [
            ('beeQueen', ('Na mojej łące wszystko kwitnie. Przyniosłam miód dla tych, co zapominają.', 'Everything is in flower on my meadow. I have brought honey for those who are forgetting.')),
            ('goliathBeetle', ('Czy od miodu się pamięta?', 'Does honey help one remember?')),
            ('beeQueen', ('Nie wiem. Ale pamięta się, że ktoś go przyniósł.', 'I do not know. But one remembers that somebody brought it.')),
        ]),
        ('foe', [
            ('foe', ('Odłamki trzymają przy życiu gaje. A robactwo sobie poradzi, tak się u nas mówi.', 'The Shards keep the groves alive. And vermin will manage, so we say at home.')),
            ('goliathBeetle', ('My sobie nie radzimy. W środku jest ciemno.', 'We are not managing. It is dark inside.')),
            ('foe', ('Nikt nam nie mówił, że u was też może być ciemno.', 'No one told us it could grow dark for you too.')),
            (None, ('Goliat mógł odpowiedzieć, że nikt nie pytał. Był na to za grzeczny.', 'Goliath could have answered that no one had asked. He was too polite for that.')),
        ]),
    ],
})
