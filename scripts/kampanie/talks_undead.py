# Scenes told during the games of the campaign of the Barrow Kingdom (format: see talks.py).
from finale_common import plain

T = plain({
    'serce-dzwonu': [
        (2, [
            ('wardCaptain', ('Najjaśniejszy panie, mogę chwilowo zastąpić serce dzwonu. Stanę na wieży i będę wołał „bim”.', 'My liege, I can stand in for the clapper for a while. I will go up the tower and shout “ding”.')),
            ('barrowKing', ('A „bam”?', 'And the “dong”?')),
            ('wardCaptain', ('„Bam” też. Tylko ktoś musiałby mi przypominać kolejność.', 'The “dong” too. Only someone would have to remind me which comes first.')),
            ('barrowKing', ('Dziękuję, kapitanie. Najpierw jednak spróbujmy odzyskać oryginał.', 'Thank you, Captain. But first let us try to get the original back.')),
        ]),
        ('foe', [
            ('foe', ('To tylko kawał żelaza. Wy już nie orzecie, nie gotujecie. Na co wam on?', 'It is only a lump of iron. You do not plough, you do not cook. What do you need it for?')),
            ('barrowKing', ('Do wołania gości.', 'To call our guests.')),
            ('foe', ('Gości? Na takim bezludziu? A dacie im chociaż jeść?', 'Guests? Out in this wasteland? Will you at least feed them?')),
            (None, ('Król bardzo się zmieszał. O jedzeniu nie pomyślał od kilkuset lat.', 'The King was greatly embarrassed. He had not given food a thought for several hundred years.')),
        ]),
    ],
    'kamienie-drogi': [
        (2, [
            ('satyrPiper', ('Ej, ty bez głowy! Jak ty w ogóle widzisz, dokąd jedziesz?', 'Hey, you without a head! How can you even see where you are going?')),
            (None, ('Jeździec poklepał konia po szyi.', 'The Rider patted his horse on the neck.')),
            ('satyrPiper', ('Aha, koń widzi. A jak koń pobłądzi?', 'I see, the horse can see. And if the horse gets lost?')),
            (None, ('Koń spojrzał na satyra tak, że ten od razu przeprosił.', 'The horse gave the satyr such a look that he apologised at once.')),
        ]),
        ('foe', [
            ('foe', ('Kto idzie nocą, ten płoszy stado. Tak się u nas mówi.', 'Whoever walks by night frightens the herd. That is what we say.')),
            (None, ('Jeździec wskazał zapalony kamień, potem następny, a potem śpiące cielęta.', 'The Rider pointed at a lit stone, then at the next one, and then at the sleeping calves.')),
            ('foe', ('Żeby nikt nie zginął po ciemku? A czy te kamienie prowadzą do wody?', 'So that no one gets lost in the dark? And do these stones lead to water?')),
            (None, ('Jeździec pokazał szczyt. Pamiętał, że kiedyś było ją tam słychać.', 'The Rider pointed at the summit. He remembered that one could once hear it there.')),
        ]),
    ],
    'dobre-checi': [
        (2, [
            ('dawnSage', ('Przynieśliśmy poduszki. Z lawendą. Żeby wam się lepiej zasypiało.', 'We have brought pillows. With lavender. So that you fall asleep more easily.')),
            ('lanternWraith', ('To bardzo miło. Ale my nie mamy bezsenności. My mamy wartę.', 'That is very kind. But we are not sleepless. We are on watch.')),
            ('dawnSage', ('Tak mówi każdy, kto jest przemęczony.', 'So says everyone who is overtired.')),
            ('lanternWraith', ('Poduszki proszę zostawić przy bramie. Gasidła raczej zabrać.', 'Please leave the pillows by the gate. The snuffers you had better take back.')),
        ]),
        ('foe', [
            ('foe', ('Nie rozumiem. Kto by nie chciał wreszcie odpocząć?', 'I do not understand. Who would not want to rest at last?')),
            ('lanternWraith', ('Może i chcemy. Ale jeszcze nie dziś i nie dlatego, że ktoś tak postanowił za nas.', 'Perhaps we do. But not today, and not because someone has decided it for us.')),
            ('foe', ('Myśleliśmy, że to pomoc.', 'We thought we were helping.')),
            (None, ('Latarniczka odprowadziła gości światłem aż do mostu, bo było ciemno, a to jednak goście.', 'The Lantern lit the guests’ way as far as the bridge, for it was dark and they were, after all, guests.')),
        ]),
    ],
    'ksiega-gosci': [
        (2, [
            ('tritonGuard', ('Stać! Ta kaplica sto lat leżała w morzu. Czyje w wodzie, tego z wodą.', 'Halt! This chapel has lain in the sea for a hundred years. What lies in the water belongs to the water.')),
            ('lanternWraith', ('A przedtem sześćset lat stała na suchym.', 'And before that it stood on dry land for six hundred.')),
            ('tritonGuard', ('Tego nie widzieliśmy.', 'We did not see that.')),
            ('lanternWraith', ('Ja widziałam. Świeciłam gościom przy drzwiach, żeby nie potknęli się o próg.', 'I did. I held the light at the door so the guests would not trip on the step.')),
        ]),
        ('foe', [
            ('foe', ('Morze oddaje, co chce i kiedy chce. Jutro może wrócić po tę księgę.', 'The sea gives back what it likes, when it likes. Tomorrow it may come back for that book.')),
            ('lanternWraith', ('Dlatego zabieram ją dzisiaj. Chcę tylko przeczytać, kto u nas bywał.', 'That is why I am taking it today. I only want to read who used to visit us.')),
            ('foe', ('A jeśli są tam i nasi?', 'And if our people are in it?')),
            ('lanternWraith', ('To zapraszamy. Przyjdziecie, przeczytamy razem.', 'Then you are invited. Come, and we will read it together.')),
        ]),
    ],
    'gosc-w-piwnicy': [
        (2, [
            ('lich', ('Na pana miejscu nie schodziłbym niżej. Stamtąd nic ciekawego nie ma do wyniesienia.', 'In your place I would not go any lower. There is nothing interesting to bring back from there.')),
            (None, ('Jeździec pokazał na palcach trzy razy po dziesięć. Tyle latarni zgasło od rana.', 'The Rider held up ten fingers three times. That many lanterns had gone out since the morning.')),
            ('lich', ('Trzydzieści dwie.', 'Thirty-two.')),
            (None, ('Jeździec nie pamiętał, żeby ktokolwiek je liczył. Zszedł niżej.', 'The Rider did not remember anyone counting them. He went lower.')),
        ]),
        ('foe', [
            ('foe', ('To światło ogrzałoby nam trzy hale. Trzy! Umarłym przecież nie jest zimno.', 'That light would warm three halls for us. Three! The dead are not cold, after all.')),
            (None, ('Jeździec uniósł zgaszoną latarnię. Zimno mu nie było. Bez światła zapominał, kim jest.', 'The Rider raised a lantern that had gone out. He was not cold. Without the light he was forgetting who he was.')),
            ('foe', ('A my bez niego nie czujemy palców. Kiepski z tego rachunek, dla obu stron.', 'And we cannot feel our fingers without it. A poor sum, for both sides.')),
            (None, ('Koń trącił pokonanego pyskiem i odstąpił mu kawałek derki.', 'The horse nudged the defeated one with its muzzle and gave up a piece of its blanket.')),
        ]),
    ],
    'rzepa-na-kurhanach': [
        (2, [
            ('goblinShaman', ('Panie nieboszczyku, możemy się dogadać. Wy macie noc, my dzień. Po równo.', 'Mister Deceased, sir, we can come to terms. You get the night, we get the day. Half each.')),
            ('barrowKing', ('A kto będzie hałasował w nocy?', 'And who will be making noise at night?')),
            ('goblinShaman', ('Tylko dzieci. I kozy. I ten jeden, co gra na garnku.', 'Only the children. And the goats. And that one who drums on a pot.')),
            ('barrowKing', ('Obawiam się, że to prawie wszyscy.', 'I fear that is nearly everyone.')),
        ]),
        ('foe', [
            ('foe', ('Tylko tutaj cokolwiek wschodzi. Wszędzie indziej szaro po kolana.', 'This is the only place where anything comes up. Everywhere else it is grey to the knees.')),
            ('barrowKing', ('Można było zapukać.', 'You might have knocked.')),
            ('foe', ('Do grobu?', 'On a grave?')),
            (None, ('Król przyznał w duchu, że kołatki faktycznie nigdzie nie zamontował.', 'The King admitted to himself that he had indeed never put a knocker anywhere.')),
        ]),
    ],
    'lancuch-latarni': [
        (2, [
            ('runeMatron', ('Każda wasza latarnia to u nas jeden zimny piec. Mam to w księdze, z datami.', 'Each of your lanterns means a cold furnace in our halls. I have it in the ledger, with dates.')),
            ('lanternWraith', ('Te latarnie są na parę nocy. Żeby goście nie pospadali w przepaść.', 'These lanterns are only for a few nights. So that the guests do not fall off a cliff.')),
            ('runeMatron', ('Jacy goście? Kto przyjdzie?', 'What guests? Who is coming?')),
            (None, ('Latarniczka bardzo chciała wymienić choć jednego z imienia.', 'The Lantern dearly wished she could name even one.')),
        ]),
        ('foe', [
            ('foe', ('Gdyby chodziło o jedną latarnię, moglibyśmy się umówić.', 'If it were a matter of one lantern, we could come to an arrangement.')),
            ('lanternWraith', ('Jedna nie pokaże drogi. Musi być widać następną.', 'One will not show the way. You must be able to see the next.')),
            ('foe', ('To zmierzcie chociaż, ile biorą. Nikt tego u was nie pilnuje?', 'Then at least measure how much they take. Does no one over there keep an eye on it?')),
            (None, ('Latarniczka obiecała, że się dowie. Umarli nie zapominają obietnic, dopóki mają czym świecić.', 'The Lantern promised to find out. The dead do not forget a promise while they still have light to see by.')),
        ]),
    ],
    'pusty-stol': [
        (2, [
            ('wardCaptain', ('Najjaśniejszy panie, a może oni jednak przyszli na Zjazd? Jest ich sporo.', 'My liege, perhaps they have come to the Gathering after all? There are plenty of them.')),
            ('barrowKing', ('Z taranem, kapitanie?', 'With a battering ram, Captain?')),
            ('wardCaptain', ('Różne są zwyczaje.', 'Customs differ.')),
            ('barrowKing', ('Proszę zostawić jedno krzesło odsunięte. Gdyby któryś chciał jednak usiąść.', 'Leave one chair pulled out. In case one of them would like to sit down after all.')),
        ]),
        ('foe', [
            ('foe', ('Po co czekać przy stole, do którego nikt nie siada?', 'Why wait at a table no one sits down to?')),
            ('barrowKing', ('A po co iść tak daleko, żeby zabrać z niego światło?', 'And why march so far to take the light away from it?')),
            ('foe', ('Bo tam, skąd idziemy, światło komuś się przyda.', 'Because where we come from, someone can make use of it.')),
            ('barrowKing', ('Tu też. Proszę usiąść, porozmawiamy. Krzesła są odkurzone.', 'Here too. Please sit down and let us talk. The chairs have been dusted.')),
        ]),
    ],
})
