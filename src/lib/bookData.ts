// Numbered topics in the four supplied tables of contents.
// Stable requirement and video IDs keep progress independent of catalogue order.
type Entry = [title: string, requirements: string[], films: string[]];
export const bookData: [grade: number, chapter: string, topics: Entry[]][] = [
  [
    1,
    "Badania przyrodnicze",
    [
      [
        "Metodyka badań biologicznych",
        ["bp-1-1", "bp-1-2", "bp-1-3", "bp-1-4", "bp-1-5"],
        ["oh4ZblHqb-I", "46YIHqZKB1s"],
      ],
      ["Obserwacje mikroskopowe", ["bp-1-6"], ["SSIQrH-OIZU"]],
    ],
  ],
  [
    1,
    "Chemiczne podstawy życia",
    [
      [
        "Skład chemiczny organizmów",
        ["bp-2-1", "bp-2-2", "bp-2-3"],
        ["aJpw-nDYhCw", "VicFLtnaULk"],
      ],
      ["Budowa i funkcje sacharydów", ["bp-2-4", "bp-2-5", "bp-2-6"], ["9VzbZ8VY_eo"]],
      ["Budowa i funkcje lipidów", ["bp-3-6", "bp-3-7"], ["BWNKPYlbOSc"]],
      [
        "Aminokwasy. Budowa i funkcje białek",
        ["bp-3-1", "bp-3-2", "bp-3-3", "bp-3-4", "bp-3-5"],
        ["S9qfWXUCKyk", "5wCmb_qwqkU"],
      ],
      [
        "Budowa i funkcje nukleotydów oraz kwasów nukleinowych",
        ["bp-3-8", "bp-3-9"],
        ["_GO4X9GLeVQ"],
      ],
    ],
  ],
  [
    1,
    "Komórka – podstawowa jednostka życia",
    [
      [
        "Budowa i funkcje komórki. Rodzaje komórek",
        ["bp-4-6", "bp-4-7", "bp-6-4"],
        ["br7wFEYyAA0", "Ix7-DpxEak0"],
      ],
      ["Błony biologiczne", ["bp-4-1"], ["XGqv8fi4_II"]],
      [
        "Transport przez błony biologiczne",
        ["bp-4-2", "bp-4-3", "bp-4-4", "bp-4-5"],
        ["RZnEHXZ0oZo", "McgQlR2SaBw"],
      ],
      ["Jądro komórkowe. Cytozol", ["bp-5-1", "bp-6-5"], ["pu_jFH2-Coo", "Dp5mFiqsXro"]],
      [
        "Mitochondria i plastydy. Teoria endosymbiozy",
        ["bp-6-1", "bp-6-2", "bp-6-3"],
        ["-qdoETgNxHQ", "AcfM8UQIg0c"],
      ],
      [
        "Struktury komórkowe otoczone jedną błoną i rybosomy",
        ["bp-5-2", "bp-5-3"],
        ["wJwl1zbrlZM", "sxuvZsnrj84"],
      ],
      ["Ściana komórkowa", ["bp-5-4", "bp-6-6", "bp-6-7"], ["94MX9YJqCjs"]],
      [
        "Cykl komórkowy. Mitoza",
        ["bp-7-1", "bp-7-2", "bp-7-3", "bp-7-4", "bp-7-7"],
        ["TfHaAPbJiEc", "3p98u36Aq2k", "_kKnykkaMj8"],
      ],
      ["Mejoza", ["bp-7-5", "bp-7-6"], ["yLw7lUKOy5Y"]],
    ],
  ],
  [
    1,
    "Metabolizm",
    [
      [
        "Podstawowe zasady metabolizmu",
        ["bp-8-1", "bp-8-2", "bp-8-9", "bp-8-10", "bp-9-1"],
        [
          "VXsCpGX2ZH8",
          "2FUMOtWvIYA",
          "7BxkP8xYraY",
          "7XB2A9Lvz98",
          "Z4sI5cAWEgE",
          "SJAwZbsGiJE",
          "r__OUGCehY0",
          "N18XMS1plDU",
          "ZPUNIf7pzUI",
          "5ZNc-4I5zgY",
        ],
      ],
      ["Budowa i działanie enzymów", ["bp-8-3", "bp-8-4"], ["OovW1CkcBvc", "wtOvvvndOqw"]],
      ["Regulacja aktywności enzymów", ["bp-8-5", "bp-8-6", "bp-8-7", "bp-8-8"], ["7RF3NB57UUc"]],
      [
        "Autotroficzne odżywianie się organizmów – fotosynteza",
        ["bp-21-1", "bp-21-2", "bp-21-3", "bp-21-4", "bp-21-5"],
        [
          "gOGjR-r-yiA",
          "Jesyr2s6f90",
          "o-jVkZ2SBGs",
          "eMNtRXa2cms",
          "qYmhl3DSLbk",
          "0IVsyiFxQrM",
          "1r6ch1iCCUs",
        ],
      ],
      [
        "Autotroficzne odżywianie się organizmów – chemosynteza",
        ["bp-21-7"],
        ["UkgqiviBIZU", "1-6P_gjTpEk"],
      ],
      ["Oddychanie komórkowe. Oddychanie tlenowe", ["bp-9-2", "bp-9-3", "bp-9-4"], ["P_rs3bLAXqY"]],
      ["Procesy beztlenowego uzyskiwania energii", ["bp-10-1", "bp-10-2"], ["1-6P_gjTpEk"]],
      ["Inne procesy metaboliczne", ["bp-10-3"], ["QOx4GjwI9-g", "aK8T1ScwPVI"]],
    ],
  ],
  [
    2,
    "Bezkomórkowe czynniki zakaźne",
    [
      [
        "Wirusy – molekularne pasożyty",
        ["bp-11-1", "bp-11-2", "bp-11-3", "bp-11-4", "bp-11-5", "bp-11-6", "bp-31-3"],
        ["s_aKCiRLL-8", "TB8xuSyGOAo", "WUjUVrz7-wc", "uPsccmv-2no"],
      ],
      ["Wiroidy i priony – swoiste czynniki infekcyjne", [], ["jXAYZOeC6_k", "9eq5h2bZkX0"]],
    ],
  ],
  [
    2,
    "Różnorodność prokariontów, protistów, grzybów i porostów",
    [
      [
        "Klasyfikowanie organizmów",
        ["bp-12-1", "bp-12-2", "bp-12-3"],
        ["QtBybSoWEwo", "MmUBEDmF42s", "a5Bz7WLPAf0"],
      ],
      [
        "Organizmy prokariotyczne – bakterie i archeowce",
        ["bp-13-1", "bp-13-2", "bp-13-3", "bp-13-4", "bp-13-5", "bp-13-6", "bp-13-7"],
        [
          "Ct2Uhb2iH88",
          "WTpZCAEA-E4",
          "bvTpNedxUeQ",
          "g8jtr5cKbjE",
          "eEfKg0sbS3Y",
          "qEpK-jn9pTU",
          "sPpnD0R5WWk",
        ],
      ],
      [
        "Protisty – proste organizmy eukariotyczne",
        ["bp-14-1", "bp-14-2", "bp-14-3", "bp-14-4", "bp-14-5", "bp-14-6"],
        ["9AJhEtz0K7M", "Dsa_o2qksa0", "2DJOi3BATKg", "XdrTw_vLGQ0"],
      ],
      [
        "Grzyby – heterotroficzne beztkankowce",
        ["bp-14-7", "bp-14-8", "bp-14-10"],
        ["RbZIVRksVNs", "sYWTGMDIUtA", "s55GEwZw9n8", "HC8FC3Gf_D0"],
      ],
      ["Porosty – organizmy dwuskładnikowe", ["bp-14-9", "bp-14-11"], ["sYWTGMDIUtA"]],
    ],
  ],
  [
    2,
    "Różnorodność roślin",
    [
      ["Rośliny pierwotnie wodne", ["bp-17-1", "bp-17-2"], ["Xn1DhYHaPMY", "EyFoitgcMrY"]],
      ["Rośliny lądowe i wtórnie wodne", ["bp-17-3", "bp-17-4", "bp-20-11"], ["6NlxRqb7KB4"]],
      [
        "Tkanki roślinne",
        ["bp-15-1", "bp-15-2", "bp-15-3"],
        ["zu782hOhCwA", "r-bsdVSckyY", "ds1ZphSdHak"],
      ],
      ["Zarodek – początkowe stadium sporofitu roślin", [], ["G4QQQYdv2XU"]],
      ["Korzeń – organ podziemny roślin", ["bp-16-1"], ["2xrT0Gkmy2A", "DFbHVdxXjZE"]],
      ["Pęd. Budowa i funkcje łodygi", ["bp-16-2"], ["2xrT0Gkmy2A", "DFbHVdxXjZE"]],
      ["Budowa i funkcje liści", ["bp-20-1"], ["2xrT0Gkmy2A", "DFbHVdxXjZE"]],
      ["Mchy – rośliny o dominującym gametoficie", ["bp-17-5"], ["ziAFxkyc71Y", "4qbKRbgbDhQ"]],
      ["Paprotniki – zarodnikowe rośliny naczyniowe", ["bp-17-6"], ["BUuv5mkr4KI"]],
      [
        "Rośliny nasienne. Rośliny nagozalążkowe",
        ["bp-18-1", "bp-18-2"],
        ["xkgjokCLZk0", "QPaDvBN0c94"],
      ],
      [
        "Rośliny okrytozalążkowe",
        ["bp-18-3", "bp-18-4", "bp-18-5"],
        ["Vfu83Q_z840", "hEwNt89koU4"],
      ],
      ["Rozprzestrzenianie się roślin okrytozalążkowych", ["bp-18-6"], ["hEwNt89koU4"]],
      [
        "Różnorodność i znaczenie roślin okrytozalążkowych",
        ["bp-18-7"],
        ["aWjYciCRs20", "Jo8h_OWVU0w"],
      ],
    ],
  ],
  [
    2,
    "Funkcjonowanie roślin",
    [
      [
        "Gospodarka wodna roślin",
        ["bp-19-1", "bp-19-2", "bp-19-3", "bp-19-4", "bp-19-5"],
        ["Oy7gb39Px3U", "QpYtcc4mD9o", "mqGtJYXYQPw", "yUcU78PP5SA"],
      ],
      ["Gospodarka mineralna roślin", ["bp-19-6", "bp-19-7", "bp-19-10"], ["DztsFtzTjrg"]],
      [
        "Odżywianie się roślin. Fotosynteza",
        ["bp-19-8"],
        ["gOGjR-r-yiA", "Jesyr2s6f90", "o-jVkZ2SBGs"],
      ],
      [
        "Czynniki wpływające na intensywność fotosyntezy",
        ["bp-21-6"],
        ["ix-62nq0li0", "mqGtJYXYQPw"],
      ],
      ["Transport asymilatów w roślinie", ["bp-19-9"], ["zt_cWqUptg8"]],
      ["Hormony roślinne", ["bp-20-7"], ["LJbUSUkQ9_w"]],
      [
        "Wzrost i rozwój roślin. Kiełkowanie nasion",
        ["bp-20-3", "bp-20-4", "bp-20-5", "bp-20-6"],
        ["KzDbUamdx9k"],
      ],
      ["Rozwój wegetatywny i generatywny roślin", ["bp-20-2"], ["KzDbUamdx9k"]],
      ["Spoczynek i starzenie się roślin", [], ["B0btNmA-5xg"]],
      ["Ruchy roślin", ["bp-20-8", "bp-20-9", "bp-20-10"], ["LJbUSUkQ9_w"]],
    ],
  ],
  [
    2,
    "Różnorodność bezkręgowców",
    [
      [
        "Kryteria klasyfikacji zwierząt",
        ["bp-22-1", "bp-22-2"],
        ["EmVckTuW9Zk", "U00QiKCfAdw", "F6NTMsmz-3A"],
      ],
      ["Gąbki – zwierzęta beztkankowe", [], ["QY5jrft-MiI"]],
      ["Tkanki zwierzęce. Tkanka nabłonkowa", ["bp-22-3"], ["QEzJLpYQOlk"]],
      ["Tkanka łączna", [], ["_W873MgWl9g", "bgffVdXkxP0"]],
      ["Tkanki pobudliwe – nerwowa i mięśniowa", [], ["WpOUyJcN0YY", "qqnkDrDgD_0"]],
      ["Parzydełkowce – tkankowe zwierzęta dwuwarstwowe", ["bp-23-1"], ["F5lP9f8qLxI"]],
      ["Płazińce – zwierzęta spłaszczone grzbietobrzusznie", ["bp-23-3"], ["ZVPZGVOuaH0"]],
      ["Wrotki – zwierzęta z aparatem rzęskowym", [], ["NfYMfP79hk4"]],
      ["Nicienie – zwierzęta o obłym, nieczłonowanym ciele", [], ["ZVPZGVOuaH0"]],
      ["Pierścienice – bezkręgowce o wyraźnej metamerii", ["bp-23-2"], ["ElqIqnRHZYY"]],
      [
        "Stawonogi – zwierzęta o członowanych odnóżach",
        ["bp-24-1", "bp-24-2"],
        ["KGUECvZk3Uo", "j4BDkTtfTQU"],
      ],
      ["Różnorodność i znaczenie stawonogów", [], ["KGUECvZk3Uo", "j4BDkTtfTQU"]],
      ["Mięczaki – zwierzęta o miękkim, niesegmentowanym ciele", [], ["O66y7jLQrwg"]],
      ["Szkarłupnie – bezkręgowce wtórouste", [], ["TyGyfBR2Mhs"]],
    ],
  ],
  [
    2,
    "Różnorodność strunowców",
    [
      ["Charakterystyka strunowców", [], ["ggYVwuJsuCM"]],
      ["Cechy charakterystyczne kręgowców", [], ["3FvRQcySY44", "F6NTMsmz-3A"]],
      ["Ryby – żuchwowce pierwotnie wodne", ["bp-25-1", "bp-25-2"], ["Vy9PEItKC9Y", "ZBrtRd5ZRHc"]],
      ["Płazy – kręgowce dwuśrodowiskowe", [], ["Gw3neotAOOw", "RWhSeyIg3C8"]],
      ["Gady – pierwsze owodniowce", ["bp-26-1", "bp-26-2"], ["tLJapIm3ww8", "pK0H4B9I70I"]],
      ["Ptaki – latające zwierzęta pokryte piórami", [], ["WFcPMmcwY_4", "j2ZJAIpoTSk"]],
      ["Ssaki – kręgowce wszechstronne i ekspansywne", ["bp-27-1"], ["Uap4KP54LqU"]],
    ],
  ],
  [
    3,
    "Organizm człowieka jako funkcjonalna całość",
    [
      ["Miejsce człowieka w systemie klasyfikacji organizmów", ["bp-40-11"], ["3THuOKegrv4"]],
      [
        "Hierarchiczna budowa organizmu człowieka",
        ["bp-43-1", "bp-43-2", "bp-43-3"],
        ["BBn_u7-DO1A", "0FbyQJ5I_s8"],
      ],
      ["Homeostaza", ["bp-44-1"], ["lOgmdx2xa1k"]],
    ],
  ],
  [
    3,
    "Układ powłokowy",
    [
      ["Układ powłokowy u zwierząt", ["bp-28-17", "bp-28-18", "bp-28-19"], ["0l41XrYwbcc"]],
      ["Budowa i funkcje skóry", ["bp-44-2"], ["G5guDJ9vmVA"]],
      ["Higiena i choroby skóry", [], ["TLqh9b7ivcQ", "8hPU6lJeOqc"]],
    ],
  ],
  [
    3,
    "Układ ruchu",
    [
      ["Ruch u zwierząt", ["bp-28-13", "bp-28-14", "bp-28-15"], ["F6NTMsmz-3A"]],
      ["Budowa i funkcje szkieletu", ["bp-28-16"], ["bgffVdXkxP0", "8hPU6lJeOqc"]],
      ["Rodzaje połączeń kości", ["bp-45-6"], ["rz-gBMsJ_z0"]],
      ["Elementy szkieletu", ["bp-45-7"], ["V-YDzKoR4YM"]],
      [
        "Budowa i funkcjonowanie układu mięśniowego",
        ["bp-45-1", "bp-45-2", "bp-45-3", "bp-45-4", "bp-45-5"],
        ["qqnkDrDgD_0", "8hPU6lJeOqc"],
      ],
      ["Higiena i choroby układu ruchu", ["bp-45-8", "bp-45-9"], ["-4LwuG9HJ6A"]],
    ],
  ],
  [
    3,
    "Układ pokarmowy",
    [
      ["Odżywianie się zwierząt", ["bp-46-2"], ["uAQdFnH_sMg"]],
      [
        "Organiczne składniki pokarmowe",
        ["bp-46-1"],
        ["9VzbZ8VY_eo", "S9qfWXUCKyk", "BWNKPYlbOSc"],
      ],
      [
        "Rola witamin. Nieorganiczne składniki pokarmowe",
        [],
        ["XmhODiuJfvk", "aJpw-nDYhCw", "VicFLtnaULk"],
      ],
      [
        "Budowa i funkcje układu pokarmowego",
        ["bp-46-3", "bp-46-4"],
        ["h2xYos14t-o", "-5xnrud8QWg"],
      ],
      [
        "Procesy trawienia i wchłaniania",
        ["bp-47-1", "bp-47-2", "bp-47-3", "bp-47-4"],
        ["-Z9DCSOOKkE", "cdJcMnnMrFk", "yzovBWRiAME"],
      ],
      ["Zasady racjonalnego odżywiania się", ["bp-47-5", "bp-47-6"], ["uwNyKgzSQHI"]],
      [
        "Choroby układu pokarmowego",
        ["bp-47-7", "bp-47-8", "bp-47-9"],
        ["meom6ULOjZg", "YQGEZT_krGU"],
      ],
    ],
  ],
  [
    3,
    "Układ oddechowy",
    [
      [
        "Układ oddechowy u zwierząt",
        ["bp-28-1", "bp-28-2", "bp-28-3", "bp-28-4", "bp-28-5"],
        ["F6NTMsmz-3A"],
      ],
      ["Budowa i funkcje układu oddechowego", ["bp-49-1"], ["jpf1DcrX97U"]],
      ["Wentylacja płuc i wymiana gazowa", ["bp-49-2", "bp-49-5"], ["4vFIzGehQng", "f9KUOrnwTNg"]],
      [
        "Zaburzenia funkcjonowania układu oddechowego",
        ["bp-49-3", "bp-49-4"],
        ["Mhqhk0Gs3Kk", "-rLxWvKIY9A", "4kiCikJLTcM"],
      ],
    ],
  ],
  [
    3,
    "Układ krążenia. Odporność",
    [
      ["Układ krążenia u zwierząt", ["bp-28-6", "bp-28-7"], ["F6NTMsmz-3A"]],
      ["Skład i funkcje krwi", ["bp-48-1"], ["8V-vAm54C14", "Z2Sh6H2HxCY"]],
      ["Budowa i funkcje układu krwionośnego", ["bp-48-2"], ["M8O_locBV5c", "Z2Sh6H2HxCY"]],
      ["Funkcjonowanie układu krwionośnego", ["bp-48-3"], ["Vhfa_vZwms4", "Z2Sh6H2HxCY"]],
      ["Układ limfatyczny", ["bp-48-6"], ["ohmjfHwS7a0", "Z2Sh6H2HxCY"]],
      ["Choroby układu krążenia", ["bp-48-4", "bp-48-5"], ["idj5c4dz5Fo"]],
      ["Budowa i funkcje układu odpornościowego", ["bp-50-3"], ["mkG1aJPbi4s"]],
      [
        "Rodzaje i mechanizmy odporności",
        ["bp-50-1", "bp-50-2", "bp-50-4"],
        ["aU3T--wY3hw", "mkG1aJPbi4s", "POLFja3chmw"],
      ],
      [
        "Zaburzenia funkcjonowania układu odpornościowego",
        ["bp-50-5", "bp-50-6", "bp-50-7"],
        ["mkG1aJPbi4s"],
      ],
    ],
  ],
  [
    3,
    "Układ moczowy",
    [
      [
        "Osmoregulacja i wydalanie u zwierząt",
        ["bp-28-8", "bp-28-9", "bp-28-10", "bp-28-11"],
        ["NNzCmERz3j4", "ezBEczPXzdk"],
      ],
      [
        "Budowa i funkcjonowanie układu moczowego",
        ["bp-51-1", "bp-51-2"],
        ["wxMm1xJ9fXw", "gmdgGifmivs"],
      ],
      ["Choroby układu moczowego", ["bp-51-3", "bp-51-4"], ["wxMm1xJ9fXw"]],
    ],
  ],
  [
    3,
    "Układ nerwowy",
    [
      ["Układ nerwowy u zwierząt", [], ["quS-qS_i68E"]],
      ["Budowa i działanie układu nerwowego", ["bp-52-1", "bp-52-2", "bp-52-3"], ["quS-qS_i68E"]],
      ["Ośrodkowy układ nerwowy", ["bp-52-6"], ["BRCfUvTbbrg", "quS-qS_i68E"]],
      ["Obwodowy układ nerwowy", ["bp-52-4", "bp-52-5"], ["ujgnckIRRD8", "quS-qS_i68E"]],
      ["Autonomiczny układ nerwowy", [], ["PkApPZ8z3cc", "quS-qS_i68E"]],
      ["Higiena i choroby układu nerwowego", ["bp-52-7", "bp-52-8", "bp-52-9"], ["XuBB42PVUgk"]],
    ],
  ],
  [
    3,
    "Narządy zmysłów",
    [
      ["Narządy zmysłów u zwierząt", ["bp-28-12", "bp-53-1"], ["pWiCcbeTyWk", "Ui5uzQ4jGZw"]],
      ["Budowa i działanie narządu wzroku", ["bp-53-2"], ["oImeMYnb8Rc", "Wiu-yaZNXFo"]],
      ["Ucho – narząd słuchu i równowagi", ["bp-53-3"], ["lBWcbgd-v_s", "Wiu-yaZNXFo"]],
      ["Narządy smaku oraz węchu", ["bp-53-4"], ["q0AWE6u4z-Q"]],
    ],
  ],
  [
    3,
    "Układ hormonalny",
    [
      ["Układ hormonalny u zwierząt", [], ["2tzdWhqV7Rs", "udwTltcjJ0s"]],
      ["Budowa i rola układu hormonalnego", ["bp-54-1", "bp-54-7"], ["2tzdWhqV7Rs"]],
      [
        "Regulacja wydzielania hormonów",
        ["bp-54-2", "bp-54-3", "bp-54-4", "bp-54-6"],
        ["9hE0f5QWyro"],
      ],
      [
        "Nadczynność i niedoczynność gruczołów dokrewnych. Stres",
        ["bp-54-5", "bp-54-8"],
        ["74fJRqWih_8"],
      ],
    ],
  ],
  [
    3,
    "Rozmnażanie i rozwój",
    [
      [
        "Rozmnażanie się u zwierząt",
        ["bp-22-4", "bp-28-20", "bp-28-21", "bp-28-22", "bp-28-23"],
        ["O1S0umkodBM"],
      ],
      ["Budowa i funkcje męskich narządów rozrodczych", [], ["przI18bbMnA", "45YBkbTngww"]],
      [
        "Budowa i funkcje żeńskich narządów rozrodczych",
        ["bp-55-1", "bp-55-2", "bp-55-3"],
        ["przI18bbMnA", "45YBkbTngww"],
      ],
      [
        "Rozwój człowieka. Metody antykoncepcji",
        ["bp-55-4", "bp-55-5", "bp-55-6", "bp-55-7", "bp-55-8"],
        ["enBISD5jscw", "gmdgGifmivs"],
      ],
      ["Higiena i choroby układu rozrodczego", [], ["BQhxnTh0emE"]],
    ],
  ],
  [
    4,
    "Genetyka molekularna",
    [
      ["Budowa i rola kwasów nukleinowych", [], ["_GO4X9GLeVQ"]],
      ["Replikacja DNA", ["bp-29-2"], ["0hyx34HeqtA"]],
      ["Geny i genomy", ["bp-29-1", "bp-30-1"], ["re19GP-b78U"]],
      [
        "Ekspresja genów",
        ["bp-30-2", "bp-30-3", "bp-30-4", "bp-30-5", "bp-31-1"],
        ["yTYDgx2Psq8", "re19GP-b78U", "HRgfKBiD2_w", "63jHZOUUmTc", "1hR_1nTS4FE", "OAIG8OOgnWU"],
      ],
      ["Regulacja ekspresji genów", ["bp-31-2"], ["fUctTFkThAE"]],
    ],
  ],
  [
    4,
    "Genetyka klasyczna",
    [
      [
        "Dziedziczenie cech. Prawa Mendla",
        ["bp-32-1"],
        ["QmFhdghhXDc", "24CJJBEs100", "3vwueMqDq68", "LvVqnvJMQMc"],
      ],
      [
        "Dziedziczenie jednogenowe. Różne stosunki dominacji",
        ["bp-32-2", "bp-33-1"],
        ["ycHFtuXcHMM", "KvBWqovYalo"],
      ],
      ["Dziedziczenie wielogenowe", [], ["5h4KS-6-YqU", "ta_SszeBFcE"]],
      ["Chromosomowa teoria dziedziczenia", ["bp-34-1", "bp-34-2"], ["dN-Ho2hVuI4"]],
      ["Determinacja płci. Cechy sprzężone z płcią", ["bp-34-3", "bp-34-4"], ["7TqoLMdu9R4"]],
      ["Dziedziczenie pozajądrowe", ["bp-35-1"], ["ta_SszeBFcE"]],
    ],
  ],
  [
    4,
    "Zmienność organizmów",
    [
      [
        "Rodzaje zmienności",
        ["bp-35-2", "bp-35-3", "bp-35-4", "bp-35-5", "bp-35-6"],
        ["7z2zz7ZQkgU"],
      ],
      ["Analiza statystyczna w badaniu zmienności organizmów", [], ["46YIHqZKB1s"]],
      ["Mutacje", ["bp-30-6", "bp-35-7", "bp-36-3", "bp-36-4"], ["7z2zz7ZQkgU", "Xy_kIoelOGQ"]],
      [
        "Choroby jednogenowe",
        ["bp-36-1", "bp-36-5"],
        ["vtYHUugs5bU", "xqJZ7RTyVrM", "xS218C6nHLY"],
      ],
      ["Zespoły aberracji chromosomowych", ["bp-36-2"], ["xqJZ7RTyVrM"]],
    ],
  ],
  [
    4,
    "Biotechnologia molekularna",
    [
      ["Biotechnologia", ["bp-37-1", "bp-37-2"], ["I7OzPvUV-iI"]],
      [
        "Podstawowe narzędzia i techniki inżynierii genetycznej",
        ["bp-37-3", "bp-37-4", "bp-37-5"],
        ["ZpnTahdgwls"],
      ],
      ["Organizmy zmodyfikowane genetycznie", ["bp-38-1", "bp-38-2"], ["Bv0vZxOn67s"]],
      ["Klonowanie organizmów i komórek", ["bp-38-3"], ["EoHr-hlO5-A"]],
      [
        "Biotechnologia molekularna w medycynie",
        ["bp-37-6", "bp-38-4"],
        ["01j-5iHFnSs", "xS218C6nHLY"],
      ],
      ["Inne zastosowania biotechnologii molekularnej", ["bp-38-5", "bp-38-6"], ["6Ynrx8GDYRs"]],
    ],
  ],
  [
    4,
    "Ewolucja organizmów",
    [
      ["Rozwój myśli ewolucyjnej", [], ["QOxsjkYgiNs"]],
      ["Dowody ewolucji", ["bp-39-1", "bp-39-2"], ["j2YPwUX_OBM"]],
      [
        "Dobór naturalny – główny mechanizm ewolucji",
        ["bp-39-3", "bp-39-4", "bp-39-5"],
        ["eK863LQ-g_s"],
      ],
      [
        "Ewolucja na poziomie gatunku i populacji",
        ["bp-40-1", "bp-40-2", "bp-40-3", "bp-40-4"],
        ["LYLnCB4_Ynw"],
      ],
      ["Powstawanie gatunków – specjacja", ["bp-40-5", "bp-40-6"], ["UKpJyP8Zlqk"]],
      ["Prawidłowości ewolucji. Koewolucja", ["bp-40-7", "bp-40-8"], ["ZVRIkTpVFms"]],
      ["Historia życia na Ziemi", [], ["ANgLZdszmVI"]],
      ["Antropogeneza", ["bp-40-9", "bp-40-10"], ["3THuOKegrv4"]],
    ],
  ],
  [
    4,
    "Ekologia i różnorodność biologiczna",
    [
      [
        "Podstawy ekologii. Tolerancja ekologiczna",
        ["bp-41-1", "bp-41-2", "bp-41-3", "bp-41-4", "bp-41-5"],
        ["2WjJPlvikdw"],
      ],
      ["Ekologia populacji", ["bp-41-6", "bp-41-7"], ["2WjJPlvikdw"]],
      ["Zależności nieantagonistyczne", ["bp-41-8"], ["DnSbJPaS4F0"]],
      [
        "Zależności antagonistyczne",
        ["bp-41-9", "bp-41-10", "bp-41-11", "bp-41-12"],
        ["XM4xfiuIVk4"],
      ],
      ["Struktura ekosystemu. Sukcesja ekologiczna", ["bp-42-4"], ["WfX4JnvTUCk"]],
      [
        "Krążenie materii i przepływ energii w ekosystemie",
        ["bp-42-1", "bp-42-2"],
        ["08cyYciArOE", "wujtAkEI59Q"],
      ],
      ["Obieg azotu i węgla w przyrodzie", ["bp-42-3"], ["AHTlvjoXIsA", "wujtAkEI59Q"]],
      ["Różnorodność biologiczna", ["bp-42-5", "bp-42-6"], ["0ualvuVuHGc"]],
      ["Wpływ człowieka na różnorodność biologiczną", ["bp-42-7", "bp-42-11"], ["IuO-dEp5j18"]],
      ["Ochrona różnorodności biologicznej", ["bp-42-8", "bp-42-9", "bp-42-10"], ["jSqRUTVjCmw"]],
    ],
  ],
];
