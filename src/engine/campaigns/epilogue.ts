// The slides of the epilogue (src/engine/epilogue.ts, docs/swiat/KAMPANIE_FINALOWE.md). Generated from the story data; English texts in src/i18n/en/campaign.ts.

import type { EpilogueSlide } from '../epilogue';

export const EPILOGUE: EpilogueSlide[] = [
  {
    id: "pekniecie",
    title: "Każdy sąsiadowi",
    land: 'dawn',
    parts: [
      { text: "Iskra pękła w czasie pieśni. Światło Reliktów spłynęło korzeniami do każdej krainy, po równo, a reszta rozsypała się w Odłamki i leżała w śniegu wokół Kręgu jak szron. Każdy lud wziął garść i od razu zaniósł ją sąsiadowi, do ziem pomiędzy, tam, gdzie była Szarość." },
      { text: "Drzewo nie świeci już najjaśniej ze wszystkiego. Za to świeci wszystko, po trochu." },
    ],
  },
  {
    id: "gaje",
    title: "Gaje",
    land: 'dawn',
    parts: [
      { campaign: "korzenie-switu", options: ["Pod Drzewem śpią dziś wilczęta. Nikt już nie liczy, czyje.", "Drzewo odżyło. Za rzeką ktoś do dziś pamięta, że go odesłano."] },
      { campaign: "piesn-kamieni", options: ["Dzieci w gajach uczą się w szkole, kto schował Przysięgę i kto w to uwierzył. Druidzi czerwienią się przy tej lekcji, ale jej nie skreślają.", "Dzieci w gajach śpiewają całą Przysięgę. Kiedy pytają, gdzie była przez sto lat, dorośli mówią: w szafie."] },
    ],
  },
  {
    id: "pola",
    title: "Popielne Pola",
    land: 'horde',
    parts: [
      { campaign: "glod-popiolu", options: ["Pierwszy chleb Hordy upiekł kupiec z portu, ten, któremu kiedyś zostawiono połowę zboża. Latarnia na skale znowu świeci.", "Horda ma pola i własny chleb. Statki omijają jej port, choć latarnia znowu świeci."] },
      { campaign: "nieotwarty-list", options: ["Na skraju pól stoi chata zwiadowcy z gajów, tego, którego puszczono wolno. Uczy wilczęta rozpoznawać ptaki.", "Przy wejściu do legowiska wciąż wisi łańcuch. Władca Wilkołaków zdejmie go, kiedy przestanie słyszeć, jak brzęczy."] },
    ],
  },
  {
    id: "step-i-morze",
    title: "Step i Morze",
    land: 'tides',
    parts: [
      { campaign: "wielka-wedrowka", options: ["Co wiosnę Bractwo wytycza Stadu bród kolorowymi muszlami. Pierwszą układa zawsze ten sam stary krab.", "Brody są otwarte i Stado przechodzi nimi co wiosnę, szybko i bez zatrzymywania się. Z drugiego brzegu nikt nie macha."] },
      { campaign: "piesn-glebin", options: ["Na jeziorze zostawionym korzeniom mieszkają teraz perkozy i dwie rodziny trytonów. Morze i Drzewo mają tam wspólny brzeg.", "Morze wróciło całe, co do kropli. Tam, gdzie usechł korzeń, trytoni postawili ławkę i czasem na niej milczą."] },
    ],
  },
  {
    id: "gora-i-lodowiec",
    title: "Góra i Lodowiec",
    land: 'clans',
    parts: [
      { campaign: "ostatnia-kuznia", options: ["Nad zasypanym szybem pasą się cielęta. Klan wpisał tę łąkę do ksiąg jako „żyłę trawy, bardzo wydajną”.", "Najlepsza żyła Klanu biegnie daleko pod step. Cielęta pasą się gdzie indziej i kowale czasem pytają, gdzie."] },
      { campaign: "skradzione-serce", options: ["Dwór Szronu zostawia bramę otwartą. Na granicy lodu stoi karczma: piec jest z Klanu, a lód do napojów ze Szronu.", "Brama Dworu jest solidna i zamknięta. Co zimę ktoś zostawia pod nią zapaloną lampę górniczą i nikt nie wie, po co."] },
    ],
  },
  {
    id: "oazy",
    title: "Oazy",
    land: 'sands',
    parts: [
      { campaign: "zagadka-bez-odpowiedzi", options: ["Na mapach Cesarstwa nie ma już miraży, a gości przybyło. Dżin Wezyr narzeka, że nie nadąża z herbatą, i jest bardzo szczęśliwy.", "Woda wróciła, a ceny zostały. Mapy Cesarstwa są dziś dokładne i bardzo drogie."] },
      { text: "Bastia Cienista śpi na schodach piramidy w najcieplejszym miejscu. Kto ją obudzi, żeby zadać pytanie, dostaje odpowiedź. Zwykle brzmi: „A po co mnie budzisz?”." },
    ],
  },
  {
    id: "pod-ziemia",
    title: "Pod Ziemią",
    land: 'swarm',
    parts: [
      { campaign: "szept-grzybni", options: ["Wioska na skraju stepu sama poprosiła Rój o grzybnię. Śniący Muchomor zapytał trzy razy, czy na pewno.", "Pola nad grzybnią rodzą jak nigdy, a wieśniacy stawiają tam płoty. Muchomor nie rozumie, przed kim."] },
      { campaign: "ostatnia-warta", options: ["Na kurhanach rosną kwiaty i nie ma już warty. Ci, których zwolniono pierwszych, mają najładniejsze.", "Na kurhanach rosną kwiaty. Kilku wartowników wciąż stoi między nimi: obudzono ich o jeden raz za dużo i nie umieją zasnąć."] },
    ],
  },
  {
    id: "kompania",
    title: "Pod Sową",
    land: 'free',
    parts: [
      { campaign: "dlug-poslancow", options: ["Szpital na wybrzeżu ma ciepło, a nad drzwiami wisi tabliczka: „Od przyjaciół, którzy woleli się nie podpisywać”.", "Szpital na wybrzeżu grzeje się sam, od niedawna. Kompania przechodzi obok niego szybko i patrzy pod nogi."] },
      { campaign: "wielkie-scalenie", options: ["Borsuk wykopał tunel z karczmy do szpitala, żeby zimą było bliżej. Jego piątka młodych wie już, że ojciec nie jest budowniczym. Są z niego dumni mimo to.", "Przy stole Kompanii jedno krzesło jest puste. Nikt o nim nie żartuje. Ja też nie."] },
      { text: "Mamy znowu torbę i skrzydło w herbie, a wytrych trzymamy w szufladzie, na wszelki wypadek." },
    ],
  },
  {
    id: "dwa-smoki",
    title: "Dwa Smoki",
    land: 'horde',
    parts: [
      { campaign: "ostatni-zjazd", options: ["Złoty Smok co rano pyta kogoś, czego mu trzeba. Czasem pyta mnie, a ja za każdym razem odpowiadam coś innego, żeby się nie znudził. Sędziwój pisze listy, na które nikt nie odpowiada.", "Złoty Smok pilnuje więźniów i grobu brata. Mówi, że to jedno i to samo. Rano pyta strażników, czego im trzeba. Więźniów też."] },
      { campaign: "szare-lato", options: ["Na grobie Czarnego Smoka zawsze leżą świeże kwiaty, polne i małe. Połowę przynosi obca wioska za miedzą, choć nikt jej o to nie prosił.", "Na grobie Czarnego Smoka zawsze leżą świeże kwiaty, polne i małe, takie, jakie teraz rosną na popiele. Wioska za miedzą zapaliła się jako jedna z ostatnich."] },
    ],
  },
  {
    id: "nasiono",
    title: "Za Beczkami",
    land: 'free',
    parts: [
      { text: "Wilczę i źrebię dorosły i mieszkają po sąsiedzku, po dwóch stronach brodu. Wieczorami opowiadają tę historię swoim dzieciom. Któreś zapytało, kto w takim razie rozbił Iskrę za pierwszym razem, na samym początku." },
      { text: "– Nikt – powiedział dorosły wilkołak. – To było nasiono. Takie, co nie pęknie, zostaje całe. I nic z niego nie ma." },
      { text: "– A skąd to wiecie? – Opowiadała nam taka jedna żbiczka – powiedziała dorosła jednorożczyca. – Za beczkami." },
    ],
  },
];
