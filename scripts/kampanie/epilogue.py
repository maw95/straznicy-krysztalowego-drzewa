# The epilogue of the whole story (docs/swiat/POWIESC.md, Epilog; docs/swiat/KAMPANIE_FINALOWE.md, section 14): ten slides told by Bajdurka. The first and the last are
# always the same; the others are built of paragraphs that depend on one choice each (options: [what was given up, what was kept]).
from finale_common import plain

E = plain([
    dict(id='pekniecie', title=('Każdy sąsiadowi', 'Each to a Neighbour'), land='dawn', parts=[
        dict(text=('Iskra pękła w czasie pieśni. Światło Reliktów spłynęło korzeniami do każdej krainy, po równo, a reszta rozsypała się w Odłamki i leżała w śniegu wokół Kręgu jak szron. Każdy lud wziął garść i od razu zaniósł ją sąsiadowi, do ziem pomiędzy, tam, gdzie była Szarość.',
                   'The Spark cracked during the song. The light of the Relics flowed down the roots to every land in equal measure, and the rest scattered into Shards and lay in the snow around the Circle like frost. Every people took a handful and carried it at once to a neighbour, to the lands between, where the Greyness was.')),
        dict(text=('Drzewo nie świeci już najjaśniej ze wszystkiego. Za to świeci wszystko, po trochu.', 'The Tree no longer shines the brightest of all. Instead everything shines, a little.')),
    ]),
    dict(id='gaje', title=('Gaje', 'The Groves'), land='dawn', parts=[
        dict(campaign='korzenie-switu', options=[
            ('Pod Drzewem śpią dziś wilczęta. Nikt już nie liczy, czyje.', 'Wolf cubs sleep beneath the Tree today. No one counts whose they are any more.'),
            ('Drzewo odżyło. Za rzeką ktoś do dziś pamięta, że go odesłano.', 'The Tree has revived. Across the river someone still remembers being sent away.')]),
        dict(campaign='piesn-kamieni', options=[
            ('Dzieci w gajach uczą się w szkole, kto schował Przysięgę i kto w to uwierzył. Druidzi czerwienią się przy tej lekcji, ale jej nie skreślają.', 'Children in the groves learn at school who hid the Oath and who believed the lie. The druids blush at that lesson, but they do not cross it out.'),
            ('Dzieci w gajach śpiewają całą Przysięgę. Kiedy pytają, gdzie była przez sto lat, dorośli mówią: w szafie.', 'Children in the groves sing the whole Oath. When they ask where it was for a hundred years, the grown-ups say: in a cabinet.')]),
    ]),
    dict(id='pola', title=('Popielne Pola', 'The Fields of Ash'), land='horde', parts=[
        dict(campaign='glod-popiolu', options=[
            ('Pierwszy chleb Hordy upiekł kupiec z portu, ten, któremu kiedyś zostawiono połowę zboża. Latarnia na skale znowu świeci.', 'The Horde’s first bread was baked by a merchant from the port, the one who was once left half of his grain. The lighthouse on the rock is shining again.'),
            ('Horda ma pola i własny chleb. Statki omijają jej port, choć latarnia znowu świeci.', 'The Horde has fields and bread of its own. Ships avoid its port, though the lighthouse is shining again.')]),
        dict(campaign='nieotwarty-list', options=[
            ('Na skraju pól stoi chata zwiadowcy z gajów, tego, którego puszczono wolno. Uczy wilczęta rozpoznawać ptaki.', 'At the edge of the fields stands the hut of a scout from the groves, the one who was let go. He teaches the cubs to tell birds apart.'),
            ('Przy wejściu do legowiska wciąż wisi łańcuch. Władca Wilkołaków zdejmie go, kiedy przestanie słyszeć, jak brzęczy.', 'A chain still hangs by the entrance to the den. The Werewolf Lord will take it down when he stops hearing it clink.')]),
    ]),
    dict(id='step-i-morze', title=('Step i Morze', 'The Steppe and the Sea'), land='tides', parts=[
        dict(campaign='wielka-wedrowka', options=[
            ('Co wiosnę Bractwo wytycza Stadu bród kolorowymi muszlami. Pierwszą układa zawsze ten sam stary krab.', 'Every spring the Brotherhood marks the ford for the Herd with coloured shells. The first is always laid by the same old crab.'),
            ('Brody są otwarte i Stado przechodzi nimi co wiosnę, szybko i bez zatrzymywania się. Z drugiego brzegu nikt nie macha.', 'The fords are open, and the Herd crosses them every spring, quickly and without stopping. No one waves from the other bank.')]),
        dict(campaign='piesn-glebin', options=[
            ('Na jeziorze zostawionym korzeniom mieszkają teraz perkozy i dwie rodziny trytonów. Morze i Drzewo mają tam wspólny brzeg.', 'On the lake that was left to the roots live grebes now, and two families of tritons. The sea and the Tree share a shore there.'),
            ('Morze wróciło całe, co do kropli. Tam, gdzie usechł korzeń, trytoni postawili ławkę i czasem na niej milczą.', 'The sea came back whole, to the last drop. Where the root withered the tritons have put a bench, and sometimes they sit on it in silence.')]),
    ]),
    dict(id='gora-i-lodowiec', title=('Góra i Lodowiec', 'The Mountain and the Glacier'), land='clans', parts=[
        dict(campaign='ostatnia-kuznia', options=[
            ('Nad zasypanym szybem pasą się cielęta. Klan wpisał tę łąkę do ksiąg jako „żyłę trawy, bardzo wydajną”.', 'Calves graze above the filled-in shaft. The Clan has entered the meadow in its books as “a vein of grass, very productive”.'),
            ('Najlepsza żyła Klanu biegnie daleko pod step. Cielęta pasą się gdzie indziej i kowale czasem pytają, gdzie.', 'The Clan’s best vein runs far out beneath the steppe. The calves graze elsewhere, and sometimes the smiths ask where.')]),
        dict(campaign='skradzione-serce', options=[
            ('Dwór Szronu zostawia bramę otwartą. Na granicy lodu stoi karczma: piec jest z Klanu, a lód do napojów ze Szronu.', 'The Court of Everfrost leaves its gate open. On the edge of the ice stands an inn: the stove is from the Clan, and the ice for the drinks from the Frost.'),
            ('Brama Dworu jest solidna i zamknięta. Co zimę ktoś zostawia pod nią zapaloną lampę górniczą i nikt nie wie, po co.', 'The Court’s gate is solid and shut. Every winter someone leaves a lit miner’s lamp beneath it, and no one knows why.')]),
    ]),
    dict(id='oazy', title=('Oazy', 'The Oases'), land='sands', parts=[
        dict(campaign='zagadka-bez-odpowiedzi', options=[
            ('Na mapach Cesarstwa nie ma już miraży, a gości przybyło. Dżin Wezyr narzeka, że nie nadąża z herbatą, i jest bardzo szczęśliwy.', 'There are no mirages on the Empire’s maps any more, and there are more guests. The Djinn Vizier complains that he cannot keep up with the tea, and is very happy.'),
            ('Woda wróciła, a ceny zostały. Mapy Cesarstwa są dziś dokładne i bardzo drogie.', 'The water came back, and the prices stayed. The Empire’s maps are accurate now, and very expensive.')]),
        dict(text=('Bastia Cienista śpi na schodach piramidy w najcieplejszym miejscu. Kto ją obudzi, żeby zadać pytanie, dostaje odpowiedź. Zwykle brzmi: „A po co mnie budzisz?”.', 'Bastia the Shadowy sleeps on the steps of the pyramid, in the warmest spot. Whoever wakes her to ask a question gets an answer. Usually it is: “And why did you wake me?”')),
    ]),
    dict(id='pod-ziemia', title=('Pod Ziemią', 'Under the Ground'), land='swarm', parts=[
        dict(campaign='szept-grzybni', options=[
            ('Wioska na skraju stepu sama poprosiła Rój o grzybnię. Śniący Muchomor zapytał trzy razy, czy na pewno.', 'The village on the edge of the steppe asked the Swarm for its mycelium of its own accord. The Dreaming Toadstool asked three times whether they were sure.'),
            ('Pola nad grzybnią rodzą jak nigdy, a wieśniacy stawiają tam płoty. Muchomor nie rozumie, przed kim.', 'The fields above the mycelium bear as never before, and the villagers put up fences there. The Toadstool does not understand against whom.')]),
        dict(campaign='ostatnia-warta', options=[
            ('Na kurhanach rosną kwiaty i nie ma już warty. Ci, których zwolniono pierwszych, mają najładniejsze.', 'Flowers grow on the barrows, and there is no watch any more. Those who were released first have the prettiest ones.'),
            ('Na kurhanach rosną kwiaty. Kilku wartowników wciąż stoi między nimi: obudzono ich o jeden raz za dużo i nie umieją zasnąć.', 'Flowers grow on the barrows. A few sentries still stand among them: they were called up once too often and cannot fall asleep.')]),
    ]),
    dict(id='kompania', title=('Pod Sową', 'At the Owl'), land='free', parts=[
        dict(campaign='dlug-poslancow', options=[
            ('Szpital na wybrzeżu ma ciepło, a nad drzwiami wisi tabliczka: „Od przyjaciół, którzy woleli się nie podpisywać”.', 'The hospital on the coast is warm, and over its door hangs a plaque: “From friends who preferred not to sign.”'),
            ('Szpital na wybrzeżu grzeje się sam, od niedawna. Kompania przechodzi obok niego szybko i patrzy pod nogi.', 'The hospital on the coast heats itself, since recently. The Company walks past it quickly and looks at its feet.')]),
        dict(campaign='wielkie-scalenie', options=[
            ('Borsuk wykopał tunel z karczmy do szpitala, żeby zimą było bliżej. Jego piątka młodych wie już, że ojciec nie jest budowniczym. Są z niego dumni mimo to.', 'The Badger dug a tunnel from the tavern to the hospital, to make it closer in winter. His five little ones know by now that their father is not a builder. They are proud of him all the same.'),
            ('Przy stole Kompanii jedno krzesło jest puste. Nikt o nim nie żartuje. Ja też nie.', 'At the Company’s table one chair is empty. No one jokes about it. Nor do I.')]),
        dict(text=('Mamy znowu torbę i skrzydło w herbie, a wytrych trzymamy w szufladzie, na wszelki wypadek.', 'We have the bag and the wing on our crest again, and we keep the lockpick in a drawer, just in case.')),
    ]),
    dict(id='dwa-smoki', title=('Dwa Smoki', 'Two Dragons'), land='horde', parts=[
        dict(campaign='ostatni-zjazd', options=[
            ('Złoty Smok co rano pyta kogoś, czego mu trzeba. Czasem pyta mnie, a ja za każdym razem odpowiadam coś innego, żeby się nie znudził. Sędziwój pisze listy, na które nikt nie odpowiada.', 'Every morning the Golden Dragon asks someone what they need. Sometimes he asks me, and each time I give a different answer, so that he does not get bored. Sendivoy writes letters that no one answers.'),
            ('Złoty Smok pilnuje więźniów i grobu brata. Mówi, że to jedno i to samo. Rano pyta strażników, czego im trzeba. Więźniów też.', 'The Golden Dragon guards the prisoners and his brother’s grave. He says it is one and the same thing. In the morning he asks the guards what they need. The prisoners too.')]),
        dict(campaign='szare-lato', options=[
            ('Na grobie Czarnego Smoka zawsze leżą świeże kwiaty, polne i małe. Połowę przynosi obca wioska za miedzą, choć nikt jej o to nie prosił.', 'There are always fresh flowers on the Black Dragon’s grave, small wild ones. Half of them are brought by the strangers’ village next door, though no one asked it to.'),
            ('Na grobie Czarnego Smoka zawsze leżą świeże kwiaty, polne i małe, takie, jakie teraz rosną na popiele. Wioska za miedzą zapaliła się jako jedna z ostatnich.', 'There are always fresh flowers on the Black Dragon’s grave, small wild ones, like those that now grow on the ash. The village next door was one of the last to light up again.')]),
    ]),
    dict(id='nasiono', title=('Za Beczkami', 'Behind the Barrels'), land='free', parts=[
        dict(text=('Wilczę i źrebię dorosły i mieszkają po sąsiedzku, po dwóch stronach brodu. Wieczorami opowiadają tę historię swoim dzieciom. Któreś zapytało, kto w takim razie rozbił Iskrę za pierwszym razem, na samym początku.', 'The wolf cub and the foal grew up and live next door to each other, on two sides of the ford. In the evenings they tell this story to their children. One of them asked who it was, then, that broke the Spark the first time, at the very beginning.')),
        dict(text=('– Nikt – powiedział dorosły wilkołak. – To było nasiono. Takie, co nie pęknie, zostaje całe. I nic z niego nie ma.', '“No one,” said the grown-up werewolf. “It was a seed. One that does not crack stays whole. And nothing comes of it.”')),
        dict(text=('– A skąd to wiecie? – Opowiadała nam taka jedna żbiczka – powiedziała dorosła jednorożczyca. – Za beczkami.', '“And how do you know that?” “A certain wildcat used to tell us,” said the grown-up unicorn. “Behind the barrels.”')),
    ]),
])
