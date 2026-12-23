# Scenes told during a game in the finale campaign "The Unopened Letter" (format: talks.py).
from finale_common import plain

T = plain({
    'poslancy': [
        (2, [
            ('foe', ('Trzy sakiewki i list jest twój. Za cztery dorzucę kopertę.', 'Three purses and the letter is yours. For four I will throw in the envelope.')),
            ('me', ('Nie zapłacimy za list, który był do nas.', 'We will not pay for a letter that was meant for us.')),
            ('foe', ('Sto lat przechowywania, kochany. Magazyn kosztuje.', 'A hundred years of storage, darling. A warehouse costs money.')),
            ('goblinShaman', ('Szefie, z tym magazynem to trochę ma rację...', 'Boss, about the warehouse, she does have a point...')),
        ]),
        ('foe', [
            ('foe', ('Myślisz, że handluję tym papierem dla zabawy? Mam pod dachem gromadę pysków i żaden nic nie zawinił.', 'Do you think I trade in that paper for fun? I have a houseful of mouths under my roof, and none of them did anything wrong.')),
            ('me', ('Moi przy tamtej drodze też nie.', 'Neither did my people by that road.')),
            ('foe', ('Jak to się rozniesie, ktoś przyjdzie po moich.', 'When this gets out, someone will come for mine.')),
            ('me', ('To stań przed nimi. Ja tak robię.', 'Then stand in front of them. That is what I do.')),
        ]),
    ],
    'sto-lat-wstydu': [
        (2, [
            ('foe', ('Sto lat mówiliście, że to my nie przyszliśmy! Teraz ja mówię!', 'For a hundred years you said it was we who did not come! Now I am talking!')),
            ('me', ('Słucham. Tylko po co ci do tego taran?', 'I am listening. But what do you need a battering ram for?')),
            ('foe', ('Bo bez tarana nikt u was nie słucha.', 'Because without a ram no one over there listens.')),
            (None, ('Król chciał zaprzeczyć. Przypomniał sobie, ile listów z zachodu przeczytał w życiu, i nie zaprzeczył.', 'The King wanted to deny it. Then he remembered how many letters from the west he had read in his life, and did not.')),
        ]),
        ('foe', [
            ('foe', ('Bronisz bramy, a sam wiesz, że racja jest po mojej stronie.', 'You defend the gate, though you know yourself that I am in the right.')),
            ('me', ('Wiem.', 'I know.')),
            ('foe', ('To otwórz.', 'Then open it.')),
            ('me', ('Twojej racji otworzę. Toporom nie.', 'To your grievance I will open it. To your axes I will not.')),
        ]),
    ],
    'cena-przeprosin': [
        (2, [
            ('foe', ('Kosmaty panie, tu nie ma winnych! Tu jest zupa, przeciąg i pięcioro moich młodych.', 'Shaggy sir, there is no one guilty here! There is soup, a draught and five young ones of mine.')),
            ('me', ('Przez tamten list straciłem kogoś bliskiego. Ktoś ma mi spojrzeć w oczy.', 'Because of that letter I lost someone dear to me. Someone is going to look me in the eye.')),
            ('foe', ('Młode mogą. One się tak gapią na każdego.', 'The little ones can do that. They stare at everybody like that.')),
        ]),
        ('foe', [
            ('foe', ('Przeprosić mogę od ręki. W rodzinie ćwiczymy to od stu lat. Tylko czy to ci kogoś odda?', 'I can say sorry right away. My family has been practising for a hundred years. But will it give you anyone back?')),
            ('me', ('Nie.', 'No.')),
            ('foe', ('To po co ci ta kara?', 'Then what do you want the punishment for?')),
            (None, ('Niedźwiedź miał na ten dzień gotową przemowę. Jakoś nie pasowała do połatanego kaftana.', 'The Bear had a speech ready for this day. Somehow it did not go with a patched coat.')),
        ]),
    ],
    'rachunek-za-glod': [
        (2, [
            ('foe', ('Ogrze, odłóż pięść. Przyślę wam tyle zboża, ile uznam za słuszne.', 'Ogre, put down your fist. I will send you as much grain as I see fit.')),
            ('me', ('A ile uznasz?', 'And how much will you see fit?')),
            ('foe', ('Rozważę to. Potem ogłoszę.', 'I shall consider it. Then I shall announce it.')),
            ('me', ('Ogr zna to „potem”. Dziadek ogra też czekał.', 'Ogre knows that “then”. Ogre’s grandfather waited too.')),
        ]),
        ('foe', [
            ('foe', ('Mój brat też zaczął od tego, że coś mu się należy.', 'My brother, too, began by saying that something was owed to him.')),
            ('me', ('A należało się?', 'And was it?')),
            ('foe', ('Nie wiem. Nie słuchałem do końca.', 'I do not know. I did not hear him out.')),
            (None, ('Złoty Smok sam się zdziwił, że to powiedział. Odleciał, zanim ogr zdążył zapytać o więcej.', 'The Golden Dragon was surprised to hear himself say it. He flew off before the ogre could ask anything more.')),
        ]),
    ],
    'krysztaly-po-raz-drugi': [
        (2, [
            ('foe', ('Znowu to Drzewo? Raz wam nie wystarczyło?', 'That Tree again? Was once not enough for you?')),
            ('me', ('Wystarczyło. Na jedną zimę.', 'It was enough. For one winter.')),
            ('foe', ('A za rok?', 'And next year?')),
            ('me', ('Za rok staniemy tu znowu. Mnie też się to nie podoba.', 'Next year we will be standing here again. I do not like it either.')),
        ]),
        ('foe', [
            ('foe', ('Moi zwiadowcy mówią, że twoja wataha nie zostawia rannych. To prawda?', 'My scouts say that your pack does not leave its wounded behind. Is it true?')),
            ('me', ('Prawda.', 'It is.')),
            ('foe', ('Szkoda. Łatwiej mi było was nie lubić.', 'A pity. It was easier to dislike you.')),
            (None, ('Niedźwiedź odszedł bez pożegnania, ale obejrzał się przez ramię.', 'The Bear left without a goodbye, but he looked back over his shoulder.')),
        ]),
    ],
    'pod-wulkanem': [
        (2, [
            ('foe', ('Obiekt waży na oko trzysta cetnarów, z czego połowa to złość. Bierzemy go do pieca.', 'The object weighs some three hundred hundredweight at a glance, half of it temper. It goes into our furnace.')),
            ('me', ('To nie jest ruda.', 'It is not ore.')),
            ('foe', ('Wszystko jest rudą, jeśli ma się dość duży piec.', 'Everything is ore if you have a big enough furnace.')),
            ('me', ('Ten piec by pękł. Razem z górą.', 'That furnace would crack. And the mountain with it.')),
        ]),
        ('foe', [
            ('foe', ('Zwijamy się. Powiedz tylko jedno: skąd ciągle wiesz, gdzie to coś uderzy?', 'We are packing up. Just tell me one thing: how do you always know where that thing will strike?')),
            ('me', ('Bo ja bym tam uderzył.', 'Because that is where I would strike.')),
            ('foe', ('Zanotuję: nie stawać między wami.', 'I shall make a note: do not stand between the two of you.')),
        ]),
    ],
    'dwa-smoki': [
        (2, [
            ('foe', ('Gadanie! Sto lat był spokój, a teraz im się na rozmowy zebrało!', 'Talk, talk! A hundred years of quiet, and now they feel like having a chat!')),
            ('me', ('To mój brat. Daj nam jeden wieczór.', 'He is my brother. Give us one evening.')),
            ('foe', ('Jak się dogadacie, to komu będzie potrzebny wódz?', 'If you two make it up, who will need a warlord?')),
            ('me', ('Hm. To akurat dobre pytanie.', 'Hm. Now that is a good question.')),
        ]),
        ('foe', [
            ('foe', ('Moi poszli za mną, bo obiecałem, że ktoś im zapłaci. Co ja im teraz powiem?', 'My people followed me because I promised that someone would pay them. What do I tell them now?')),
            ('me', ('Może to, co usłyszymy.', 'Perhaps what we are about to hear.')),
            ('foe', ('Słowami się nikt nie naje.', 'No one ever filled a belly with words.')),
            ('me', ('Nie. O jedzeniu też trzeba będzie porozmawiać.', 'No. We shall have to talk about food as well.')),
        ]),
    ],
    'ostatnia-kropla': [
        (2, [
            ('foe', ('Złodziej wraca na miejsce. Jakie to wzruszające. Zatrzymać go!', 'The thief returns to the scene. How very touching. Stop him!')),
            ('me', ('Przyniosłem to, co wziąłem.', 'I have brought back what I took.')),
            ('foe', ('Drzewo nie przyjmuje darów od byle kogo.', 'The Tree does not accept gifts from just anyone.')),
            ('me', ('A pytałeś je?', 'And have you asked it?')),
        ]),
        ('foe', [
            ('foe', ('Jeśli to się uda, będą mówić, że potwór zrobił dla Drzewa więcej niż druidzi.', 'If this works, they will say that a monster did more for the Tree than the druids.')),
            ('me', ('Tego się boisz?', 'Is that what you are afraid of?')),
            ('foe', ('A ty się nie boisz, że zgaśniesz?', 'And are you not afraid of going out yourself?')),
            ('me', ('Trochę. Ale jestem już bardzo zmęczony.', 'A little. But I am very tired by now.')),
        ]),
    ],
})
