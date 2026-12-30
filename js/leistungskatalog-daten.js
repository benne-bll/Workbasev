/* BOLLER Leistungskatalog – Richtpreise netto, Stand 30.12.2026.
   Preise sind Startwerte für Bitburg/Eifel, keine verbindlichen Marktangebote.
   Material standardmäßig separat; Leistungsumfang je Position beachten.
   Wird nur über den Import-Button mit vorhandenen Katalogdaten zusammengeführt. */
var BOLLER_KATALOG = [
  {
    "id": "M101",
    "kat": "maler",
    "name": "Untergrundprüfung und Dokumentation",
    "text": "Untergrund nach DIN 18363 visuell prüfen; Tragfähigkeit, Haftung, Feuchteindikatoren und Altbeschichtungen beurteilen. Auffälligkeiten dokumentieren. Keine Labor- oder Bauteilfeuchtemessung enthalten.",
    "einh": "m²",
    "preis": 3.5
  },
  {
    "id": "M102",
    "kat": "maler",
    "name": "Arbeitsbereich abdecken und schützen",
    "text": "Böden und angrenzende Bauteile mit geeignetem Abdeckmaterial schützen; Stöße sichern. Entfernen nach Abschluss separat, sofern nicht vereinbart.",
    "einh": "m²",
    "preis": 2.8
  },
  {
    "id": "M103",
    "kat": "maler",
    "name": "Bauteile abkleben",
    "text": "Kanten, Anschlüsse und nicht zu beschichtende Bauteile mit geeignetem Klebeband sauber abkleben.",
    "einh": "lfm",
    "preis": 1.2
  },
  {
    "id": "M104",
    "kat": "maler",
    "name": "Möbel abdecken",
    "text": "Vorhandene Möbel im Arbeitsbereich mit Folie oder Vlies abdecken und nach Abschluss freilegen.",
    "einh": "m²",
    "preis": 2.5
  },
  {
    "id": "M105",
    "kat": "maler",
    "name": "Tapete trocken entfernen",
    "text": "Lose bzw. trocken abziehbare Tapetenbahnen einschließlich sortierter Aufnahme entfernen; Untergrundnacharbeit separat.",
    "einh": "m²",
    "preis": 6.5
  },
  {
    "id": "M106",
    "kat": "maler",
    "name": "Tapete einweichen und entfernen",
    "text": "Tapeten fachgerecht einweichen und mechanisch entfernen. Mehrlagige, wasserbeständige oder schwer lösbare Beläge nach Aufwand.",
    "einh": "m²",
    "preis": 10
  },
  {
    "id": "M107",
    "kat": "maler",
    "name": "Kleisterreste entfernen",
    "text": "Verbliebene Kleisterreste anlösen, abwaschen und Fläche für Folgearbeiten vorbereiten.",
    "einh": "m²",
    "preis": 3.8
  },
  {
    "id": "M108",
    "kat": "maler",
    "name": "Altanstrich anschleifen",
    "text": "Tragfähige Altbeschichtung matt anschleifen und Schleifstaub entfernen.",
    "einh": "m²",
    "preis": 3.2
  },
  {
    "id": "M109",
    "kat": "maler",
    "name": "Lose Beschichtung entfernen",
    "text": "Nicht tragfähige Anstrichteile mechanisch entfernen; erforderliche Tiefenreparaturen separat.",
    "einh": "m²",
    "preis": 6.5
  },
  {
    "id": "M110",
    "kat": "maler",
    "name": "Risse öffnen und vorbereiten",
    "text": "Risse lokal öffnen, lose Bestandteile entfernen und Kanten für die Risssanierung vorbereiten.",
    "einh": "lfm",
    "preis": 4.5
  },
  {
    "id": "M111",
    "kat": "maler",
    "name": "Rissarmierung einarbeiten",
    "text": "Vorbereitete Risse mit geeignetem Füllstoff und Armierungsstreifen schließen; systemabhängige Ausführung beachten.",
    "einh": "lfm",
    "preis": 9.5
  },
  {
    "id": "M112",
    "kat": "maler",
    "name": "Bohrlöcher und Dübellöcher schließen",
    "text": "Kleinere Bohr- und Dübellöcher fachgerecht füllen und plan abziehen; größere Ausbrüche separat.",
    "einh": "Stk",
    "preis": 2.5
  },
  {
    "id": "M113",
    "kat": "maler",
    "name": "Tiefengrund auftragen",
    "text": "Saugenden oder leicht kreidenden Untergrund mit geeignetem Tiefgrund gleichmäßig behandeln. Material separat.",
    "einh": "m²",
    "preis": 2.8
  },
  {
    "id": "M114",
    "kat": "maler",
    "name": "Haftgrund auftragen",
    "text": "Glatter oder schwach saugender Untergrund mit geeignetem Haftgrund vorbehandeln. Material separat.",
    "einh": "m²",
    "preis": 3.8
  },
  {
    "id": "M115",
    "kat": "maler",
    "name": "Sperrgrund auftragen",
    "text": "Untergrund zur Isolierung geeigneter durchschlagender Inhaltsstoffe mit Sperrgrund behandeln. Ursache und Eignung prüfen.",
    "einh": "m²",
    "preis": 6.5
  },
  {
    "id": "M116",
    "kat": "maler",
    "name": "Schimmelhemmende Beschichtung vorbereiten",
    "text": "Oberfläche im Rahmen einer vereinbarten, nicht schadstoffspezifischen Maßnahme vorbereiten. Ursachenbeseitigung und Sanierung durch Fachbetrieb separat.",
    "einh": "m²",
    "preis": 8
  },
  {
    "id": "M117",
    "kat": "maler",
    "name": "Wand einmal deckend streichen",
    "text": "Einen deckenden Anstrich auf vorbereitetem, gleichmäßig saugendem Untergrund ausführen. Farbe separat.",
    "einh": "m²",
    "preis": 4.8
  },
  {
    "id": "M118",
    "kat": "maler",
    "name": "Wand zweimal deckend streichen",
    "text": "Zwei deckende Anstriche auf vorbereitetem Untergrund ausführen; Farbtonwechsel und starke Kontraste nach Aufwand.",
    "einh": "m²",
    "preis": 8.8
  },
  {
    "id": "M119",
    "kat": "maler",
    "name": "Decke einmal streichen",
    "text": "Einen gleichmäßigen Anstrich an Deckenflächen ausführen. Farbe separat.",
    "einh": "m²",
    "preis": 5.8
  },
  {
    "id": "M120",
    "kat": "maler",
    "name": "Decke zweimal streichen",
    "text": "Zwei deckende Anstriche an vorbereiteten Deckenflächen ausführen. Farbe separat.",
    "einh": "m²",
    "preis": 10.5
  },
  {
    "id": "M121",
    "kat": "maler",
    "name": "Wand mit hochwertiger Innenfarbe streichen",
    "text": "Zwei Anstriche mit hochwertiger Innenfarbe nach Herstellerangabe; Material und Sonderfarbtöne separat kalkulieren.",
    "einh": "m²",
    "preis": 11.5
  },
  {
    "id": "M122",
    "kat": "maler",
    "name": "Farbige Akzentfläche beschichten",
    "text": "Eine abgegrenzte Wandfläche mit abgestimmtem Farbton beschichten; Kleinflächenzuschlag ggf. berücksichtigen.",
    "einh": "m²",
    "preis": 12
  },
  {
    "id": "M123",
    "kat": "maler",
    "name": "Nikotin- oder Rußsperre ausführen",
    "text": "Geeignete Isolierbeschichtung auf fachgerecht vorbereitetem Untergrund auftragen. Ursache, Belastung und notwendige Vorbehandlung prüfen.",
    "einh": "m²",
    "preis": 8.5
  },
  {
    "id": "M124",
    "kat": "maler",
    "name": "Wandfläche vollflächig spachteln Q2",
    "text": "Fläche vollflächig oder entsprechend vereinbart in Q2 spachteln und nacharbeiten. Untergrund und Systemaufbau müssen geeignet sein.",
    "einh": "m²",
    "preis": 12.5
  },
  {
    "id": "M125",
    "kat": "maler",
    "name": "Wandfläche vollflächig spachteln Q3",
    "text": "Zusätzliche Feinspachtelung und Nacharbeit für erhöhte Oberflächenqualität Q3 auf geeigneter Q2-Grundlage.",
    "einh": "m²",
    "preis": 18.5
  },
  {
    "id": "M126",
    "kat": "maler",
    "name": "Wandfläche vollflächig spachteln Q4",
    "text": "Mehrlagige Feinspachtelung zur Herstellung von Q4 auf geeigneter Grundlage; Streiflichtanforderungen vorab abstimmen.",
    "einh": "m²",
    "preis": 32
  },
  {
    "id": "M127",
    "kat": "maler",
    "name": "Deckenfläche spachteln Q2",
    "text": "Deckenfläche in Q2-Qualität spachteln und nacharbeiten; Gerüst- und Erschwernisaufwand separat.",
    "einh": "m²",
    "preis": 14
  },
  {
    "id": "M128",
    "kat": "maler",
    "name": "Deckenfläche spachteln Q3",
    "text": "Deckenfläche mit zusätzlicher Feinspachtelung in Q3 herstellen; Untergrundvoraussetzungen beachten.",
    "einh": "m²",
    "preis": 20
  },
  {
    "id": "M129",
    "kat": "maler",
    "name": "Spachtelfläche schleifen",
    "text": "Getrocknete Spachtelflächen maschinell oder von Hand schleifen und entstauben; Schleifmittel separat.",
    "einh": "m²",
    "preis": 3.8
  },
  {
    "id": "M130",
    "kat": "maler",
    "name": "Malerflies / Glattvlies verkleben",
    "text": "Wandfläche grundieren, Vlies zuschneiden, fachgerecht verkleben und Nähte sauber ausführen. Vlies und Kleber separat.",
    "einh": "m²",
    "preis": 10.5
  },
  {
    "id": "M131",
    "kat": "maler",
    "name": "Raufasertapete tapezieren",
    "text": "Raufaser fachgerecht lot- und fluchtgerecht tapezieren; Tapete und Kleister separat.",
    "einh": "m²",
    "preis": 12
  },
  {
    "id": "M132",
    "kat": "maler",
    "name": "Vliestapete tapezieren",
    "text": "Vliestapete auf vorbereitetem Untergrund fachgerecht verkleben; Rapport- und Mustertapeten nach Aufwand.",
    "einh": "m²",
    "preis": 16
  },
  {
    "id": "M133",
    "kat": "maler",
    "name": "Mustertapete tapezieren",
    "text": "Mustertapete mit Rapport- und Musteranpassung fachgerecht verarbeiten; Material separat.",
    "einh": "m²",
    "preis": 22
  },
  {
    "id": "M134",
    "kat": "maler",
    "name": "Fototapete tapezieren",
    "text": "Fototapetenbahnen nach Motivvorgabe passgenau ausrichten und verkleben; Untergrund und Motivqualität vorausgesetzt.",
    "einh": "m²",
    "preis": 28
  },
  {
    "id": "M135",
    "kat": "maler",
    "name": "Raufaser tapezieren und streichen",
    "text": "Raufaser tapezieren, trocknen lassen und zweimal deckend beschichten; Tapete, Kleister und Farbe separat.",
    "einh": "m²",
    "preis": 20
  },
  {
    "id": "M136",
    "kat": "maler",
    "name": "Innenecke mit Acryl schließen",
    "text": "Überstreichbare Anschlussfuge im Innenbereich fachgerecht mit Acryl herstellen; Silikonarbeiten nicht enthalten.",
    "einh": "lfm",
    "preis": 3.2
  },
  {
    "id": "M137",
    "kat": "maler",
    "name": "Anschlussfuge erneuern",
    "text": "Alte überstreichbare Acrylfuge entfernen, Untergrund vorbereiten und neue Acrylfuge herstellen.",
    "einh": "lfm",
    "preis": 5.5
  },
  {
    "id": "M138",
    "kat": "maler",
    "name": "Wandfläche reinigen",
    "text": "Leichte Verschmutzungen und Staub von geeigneten Oberflächen entfernen; intensive Reinigung separat.",
    "einh": "m²",
    "preis": 3.5
  },
  {
    "id": "M139",
    "kat": "maler",
    "name": "Treppenhauswand beschichten",
    "text": "Wandflächen im Treppenhaus vorbereiten und zweimal beschichten; Zugang, Höhe und Schutzmaßnahmen separat bewerten.",
    "einh": "m²",
    "preis": 12.5
  },
  {
    "id": "M140",
    "kat": "maler",
    "name": "Kellerwand beschichten",
    "text": "Geeignete Kellerwandflächen vorbereiten und mit abgestimmter Beschichtung versehen; Feuchteursachen nicht enthalten.",
    "einh": "m²",
    "preis": 10
  },
  {
    "id": "M141",
    "kat": "maler",
    "name": "Silikatfarbe auftragen",
    "text": "Mineralische, geeignete Untergründe systemgerecht mit Silikatfarbe beschichten; Material separat.",
    "einh": "m²",
    "preis": 10.5
  },
  {
    "id": "M142",
    "kat": "maler",
    "name": "Lehmfarbe auftragen",
    "text": "Geeignete Untergründe vorbereiten und mit Lehmfarbe nach Herstellerangabe beschichten; Material separat.",
    "einh": "m²",
    "preis": 11.5
  },
  {
    "id": "M143",
    "kat": "maler",
    "name": "Kalkfarbe auftragen",
    "text": "Geeignete mineralische Untergründe mit Kalkfarbe systemgerecht beschichten; Material separat.",
    "einh": "m²",
    "preis": 13
  },
  {
    "id": "M144",
    "kat": "maler",
    "name": "Dekorative Spachteltechnik ausführen",
    "text": "Untergrund vorbereiten und dekorative Spachteltechnik nach Musterfläche ausführen; Muster, Material und Schutzfinish separat kalkulieren.",
    "einh": "m²",
    "preis": 45
  },
  {
    "id": "M145",
    "kat": "maler",
    "name": "Lasurtechnik innen ausführen",
    "text": "Dekorative Lasurbeschichtung nach abgestimmtem Muster und Farbton auf vorbereitetem Untergrund ausführen.",
    "einh": "m²",
    "preis": 24
  },
  {
    "id": "M146",
    "kat": "maler",
    "name": "Sockelleisten abkleben und schützen",
    "text": "Angrenzende Sockelleisten zum Schutz vor Beschichtungsarbeiten sauber abkleben.",
    "einh": "lfm",
    "preis": 1.5
  },
  {
    "id": "M147",
    "kat": "maler",
    "name": "Endreinigung Arbeitsbereich",
    "text": "Arbeitsbereich besenrein hinterlassen, lose Abdeckmaterialien aufnehmen und Arbeitsreste sortieren.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "T101",
    "kat": "trockenbau",
    "name": "Metallständerwand CW/UW stellen",
    "text": "Unterkonstruktion aus UW- und CW-Profilen lot- und fluchtgerecht montieren; Standardachsabstand und Anschlüsse nach Systemvorgabe.",
    "einh": "m²",
    "preis": 19
  },
  {
    "id": "T102",
    "kat": "trockenbau",
    "name": "Ständerwand einseitig beplanken",
    "text": "Eine Lage Gipskartonplatten auf vorbereiteter Metallunterkonstruktion montieren; Platten und Profile separat.",
    "einh": "m²",
    "preis": 14
  },
  {
    "id": "T103",
    "kat": "trockenbau",
    "name": "Ständerwand beidseitig einfach beplanken",
    "text": "Beide Wandseiten mit je einer Lage Gipskarton beplanken; Unterkonstruktion separat.",
    "einh": "m²",
    "preis": 26
  },
  {
    "id": "T104",
    "kat": "trockenbau",
    "name": "Ständerwand doppelt beplanken",
    "text": "Beide Seiten mit jeweils zwei Lagen Platten beplanken; Versatz und Befestigung nach Systemvorgabe.",
    "einh": "m²",
    "preis": 38
  },
  {
    "id": "T105",
    "kat": "trockenbau",
    "name": "Schallschutzdämmung einlegen",
    "text": "Mineralwolle oder zugelassenen Dämmstoff passgenau in die Ständerkonstruktion einbauen; Material separat.",
    "einh": "m²",
    "preis": 7.5
  },
  {
    "id": "T106",
    "kat": "trockenbau",
    "name": "Trennwanddämmung liefern und einbauen",
    "text": "Dämmstoff liefern und fachgerecht in vorbereitete Ständerwand einbauen; Stärke und Produkt festlegen.",
    "einh": "m²",
    "preis": 14
  },
  {
    "id": "T107",
    "kat": "trockenbau",
    "name": "Türöffnung in Ständerwand herstellen",
    "text": "Türöffnung mit geeigneten UA-Profilen und Sturzprofil ausbilden; Türzarge und Türblatt nicht enthalten.",
    "einh": "Stk",
    "preis": 95
  },
  {
    "id": "T108",
    "kat": "trockenbau",
    "name": "Verstärkung in Trockenbauwand einbauen",
    "text": "Zusätzliche Verstärkung für spätere Lastaufnahme nach abgestimmter Planung montieren.",
    "einh": "Stk",
    "preis": 45
  },
  {
    "id": "T109",
    "kat": "trockenbau",
    "name": "Vorsatzschale freistehend erstellen",
    "text": "Freistehende Metallunterkonstruktion vor Bestandswand stellen; Beplankung und Dämmung separat.",
    "einh": "m²",
    "preis": 20
  },
  {
    "id": "T110",
    "kat": "trockenbau",
    "name": "Vorsatzschale direkt befestigt erstellen",
    "text": "Direkt befestigte Unterkonstruktion ausrichten und montieren; Beplankung separat.",
    "einh": "m²",
    "preis": 15
  },
  {
    "id": "T111",
    "kat": "trockenbau",
    "name": "Abgehängte Decke Unterkonstruktion",
    "text": "Abhänger und Trag-/Grundprofile nach Systemvorgabe montieren und ausrichten; Beplankung separat.",
    "einh": "m²",
    "preis": 22
  },
  {
    "id": "T112",
    "kat": "trockenbau",
    "name": "Decke einfach beplanken",
    "text": "Gipskartonplatten an vorhandener, geeigneter Unterkonstruktion montieren.",
    "einh": "m²",
    "preis": 16
  },
  {
    "id": "T113",
    "kat": "trockenbau",
    "name": "Decke doppelt beplanken",
    "text": "Zwei Lagen Gipskartonplatten an geeigneter Unterkonstruktion montieren; Platten separat.",
    "einh": "m²",
    "preis": 27
  },
  {
    "id": "T114",
    "kat": "trockenbau",
    "name": "Dachschräge mit Gipskarton beplanken",
    "text": "Gipskartonplatten an vorhandener geeigneter Unterkonstruktion montieren; Dämmung und Dampfbremse separat.",
    "einh": "m²",
    "preis": 19
  },
  {
    "id": "T115",
    "kat": "trockenbau",
    "name": "Dampfbremse luftdicht anschließen",
    "text": "Dampfbremse einschließlich systemgerechter Verklebung von Überlappungen und Anschlüssen herstellen; Planung und Material separat.",
    "einh": "m²",
    "preis": 12
  },
  {
    "id": "T116",
    "kat": "trockenbau",
    "name": "Dachschrägendämmung einbauen",
    "text": "Dämmstoff zwischen bzw. unter Sparren passgenau einbauen; Material und erforderliche Luftdichtheitsebene separat.",
    "einh": "m²",
    "preis": 15
  },
  {
    "id": "T117",
    "kat": "trockenbau",
    "name": "Revisionsklappe einbauen",
    "text": "Geeignete Revisionsklappe in vorbereitete Trockenbaufläche einsetzen und befestigen; Klappe separat.",
    "einh": "Stk",
    "preis": 65
  },
  {
    "id": "T118",
    "kat": "trockenbau",
    "name": "Kantenschutzprofil setzen",
    "text": "Kantenschutzprofil an Außenecken einarbeiten und verspachteln; Profil separat.",
    "einh": "lfm",
    "preis": 5.5
  },
  {
    "id": "T119",
    "kat": "trockenbau",
    "name": "GK-Fugen Q1 verspachteln",
    "text": "Fugen und Befestigungsmittel in Q1-Qualität schließen; keine vollflächige Verspachtelung.",
    "einh": "m²",
    "preis": 5.5
  },
  {
    "id": "T120",
    "kat": "trockenbau",
    "name": "GK-Fugen Q2 verspachteln",
    "text": "Fugen und Befestigungsmittel mit erforderlicher Nachspachtelung in Q2-Qualität herstellen.",
    "einh": "m²",
    "preis": 9.5
  },
  {
    "id": "T121",
    "kat": "trockenbau",
    "name": "GK-Fläche Q3 herstellen",
    "text": "Zusätzliche Feinspachtelung auf Q2-Grundlage zur Herstellung einer erhöhten Oberflächenqualität Q3.",
    "einh": "m²",
    "preis": 17
  },
  {
    "id": "T122",
    "kat": "trockenbau",
    "name": "GK-Fläche Q4 herstellen",
    "text": "Vollflächige Feinspachtelung zur Herstellung von Q4; Streiflicht und Beschichtungsart vorab abstimmen.",
    "einh": "m²",
    "preis": 30
  },
  {
    "id": "T123",
    "kat": "trockenbau",
    "name": "Trockenbaufläche schleifen",
    "text": "Getrocknete Spachtelflächen schleifen und entstauben; Schleifmittel separat.",
    "einh": "m²",
    "preis": 3.8
  },
  {
    "id": "T124",
    "kat": "trockenbau",
    "name": "Brandschutzbeplankung montieren",
    "text": "Brandschutzplatten gemäß nachgewiesenem System und geforderter Feuerwiderstandsklasse montieren; Systemnachweis zwingend.",
    "einh": "m²",
    "preis": 28
  },
  {
    "id": "T125",
    "kat": "trockenbau",
    "name": "Feuchtraumbeplankung montieren",
    "text": "Geeignete imprägnierte Platten in dafür vorgesehenen Bereichen montieren; Abdichtung separat.",
    "einh": "m²",
    "preis": 18
  },
  {
    "id": "T126",
    "kat": "trockenbau",
    "name": "Schachtverkleidung herstellen",
    "text": "Unterkonstruktion und Beplankung für Installationsschacht nach Vorgabe herstellen; Revisionsöffnungen separat.",
    "einh": "m²",
    "preis": 42
  },
  {
    "id": "T127",
    "kat": "trockenbau",
    "name": "Deckenfries / Abkofferung herstellen",
    "text": "Einfache Trockenbau-Abkofferung einschließlich Unterkonstruktion und Beplankung herstellen; Spachtelqualität separat.",
    "einh": "lfm",
    "preis": 48
  },
  {
    "id": "T128",
    "kat": "trockenbau",
    "name": "Rohrverkleidung herstellen",
    "text": "Kleine Rohrverkleidung aus Trockenbauplatten einschließlich Unterkonstruktion herstellen.",
    "einh": "lfm",
    "preis": 38
  },
  {
    "id": "T129",
    "kat": "trockenbau",
    "name": "Dachfensterlaibung verkleiden",
    "text": "Laibung eines Dachfensters mit geeigneten Trockenbauplatten herstellen; Dämm- und Luftdichtheitsanschlüsse separat.",
    "einh": "Stk",
    "preis": 135
  },
  {
    "id": "T130",
    "kat": "trockenbau",
    "name": "Akustikdecke montieren",
    "text": "Akustikdeckensystem nach Herstellervorgabe montieren; Unterkonstruktion, Zuschnitt und Material nach System kalkulieren.",
    "einh": "m²",
    "preis": 32
  },
  {
    "id": "T131",
    "kat": "trockenbau",
    "name": "Zementbauplatte montieren",
    "text": "Zementgebundene Bauplatten auf geeigneter Unterkonstruktion befestigen; Abdichtung und Fliesenarbeiten separat.",
    "einh": "m²",
    "preis": 24
  },
  {
    "id": "T132",
    "kat": "trockenbau",
    "name": "Trockenestrich verlegen",
    "text": "Trockenestrichelemente auf vorbereitetem, ebenem Untergrund verlegen; Ausgleichsschüttung separat.",
    "einh": "m²",
    "preis": 22
  },
  {
    "id": "T133",
    "kat": "trockenbau",
    "name": "Ausgleichsschüttung einbauen",
    "text": "Trockene Ausgleichsschüttung höhengerecht einbringen und abziehen; Material und Schichtdicke separat.",
    "einh": "m²",
    "preis": 12
  },
  {
    "id": "T134",
    "kat": "trockenbau",
    "name": "Dehnungsfuge im Trockenbau ausbilden",
    "text": "Bewegungsfuge gemäß Systemvorgabe in Konstruktion und Beplankung herstellen.",
    "einh": "lfm",
    "preis": 12
  },
  {
    "id": "T135",
    "kat": "trockenbau",
    "name": "Trockenbau-Kleinreparatur",
    "text": "Kleinere Beschädigung an Trockenbauflächen öffnen, hinterlegen und schließen; Größe und Oberflächenfinish nach Aufwand.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "P101",
    "kat": "putz",
    "name": "Innenputz Untergrund prüfen",
    "text": "Putzgrund auf Tragfähigkeit, Saugverhalten und Verunreinigungen prüfen; erforderliche Sondermaßnahmen separat.",
    "einh": "m²",
    "preis": 2.8
  },
  {
    "id": "P102",
    "kat": "putz",
    "name": "Putzgrund vorbereiten",
    "text": "Untergrund reinigen und lose Bestandteile entfernen; größere Ausbesserungen separat.",
    "einh": "m²",
    "preis": 4
  },
  {
    "id": "P103",
    "kat": "putz",
    "name": "Putzhaftbrücke auftragen",
    "text": "Geeignete Haftbrücke auf glatten, nicht saugenden Untergründen systemgerecht auftragen.",
    "einh": "m²",
    "preis": 4.5
  },
  {
    "id": "P104",
    "kat": "putz",
    "name": "Kalkzement-Innenputz auftragen",
    "text": "Kalkzementputz in vereinbarter mittlerer Schichtdicke auf geeignetem Untergrund auftragen und abziehen; Material separat.",
    "einh": "m²",
    "preis": 19
  },
  {
    "id": "P105",
    "kat": "putz",
    "name": "Gipsputz einlagig herstellen",
    "text": "Gipsputz auf geeignetem Innenuntergrund auftragen, abziehen und filzen bzw. glätten nach Vereinbarung.",
    "einh": "m²",
    "preis": 18
  },
  {
    "id": "P106",
    "kat": "putz",
    "name": "Kalkputz herstellen",
    "text": "Kalkputzsystem auf geeignetem Untergrund nach Herstellervorgabe aufbauen; Material separat.",
    "einh": "m²",
    "preis": 24
  },
  {
    "id": "P107",
    "kat": "putz",
    "name": "Lehmputz einlagig auftragen",
    "text": "Lehmputz auf geeignetem Untergrund auftragen und oberflächengerecht bearbeiten; Material und Schichtdicke separat.",
    "einh": "m²",
    "preis": 26
  },
  {
    "id": "P108",
    "kat": "putz",
    "name": "Armierungsgewebe in Putz einbetten",
    "text": "Armierungsgewebe faltenfrei in geeignete Armierungsmasse einbetten und überlappend ausführen.",
    "einh": "m²",
    "preis": 12
  },
  {
    "id": "P109",
    "kat": "putz",
    "name": "Innenputz filzen",
    "text": "Frisch angezogene Putzfläche gleichmäßig filzen; Putzauftrag separat.",
    "einh": "m²",
    "preis": 5.5
  },
  {
    "id": "P110",
    "kat": "putz",
    "name": "Innenputz glätten",
    "text": "Geeignete Putzfläche für glatte Oberfläche nacharbeiten; Qualitätsanforderung vorab festlegen.",
    "einh": "m²",
    "preis": 7
  },
  {
    "id": "P111",
    "kat": "putz",
    "name": "Putzschienen setzen",
    "text": "Putzabschluss-, Eck- oder Anputzschienen lot- und fluchtgerecht setzen; Profile separat.",
    "einh": "lfm",
    "preis": 6.5
  },
  {
    "id": "P112",
    "kat": "putz",
    "name": "Putzfläche ausbessern",
    "text": "Lokale Putzschäden ausstemmen, Untergrund vorbereiten und mit geeignetem Material ergänzen; Farb-/Strukturangleichung separat.",
    "einh": "Stk",
    "preis": 35
  },
  {
    "id": "P113",
    "kat": "putz",
    "name": "Altputz abschlagen",
    "text": "Nicht tragfähigen Altputz mechanisch entfernen und Bauschutt bereitstellen; Entsorgung separat.",
    "einh": "m²",
    "preis": 13
  },
  {
    "id": "P114",
    "kat": "putz",
    "name": "Strukturputz auftragen",
    "text": "Dekorativen Innenstrukturputz auf vorbereitetem Untergrund systemgerecht auftragen und strukturieren; Material separat.",
    "einh": "m²",
    "preis": 17
  },
  {
    "id": "P115",
    "kat": "putz",
    "name": "Oberputz mineralisch auftragen",
    "text": "Mineralischen Oberputz in vereinbarter Körnung auf geeignetem Untergrund auftragen und strukturieren.",
    "einh": "m²",
    "preis": 18
  },
  {
    "id": "P116",
    "kat": "putz",
    "name": "Edelputz / Designputz ausführen",
    "text": "Dekorative Putzoberfläche nach Muster und abgestimmter Technik herstellen; Musterfläche und Material separat.",
    "einh": "m²",
    "preis": 38
  },
  {
    "id": "P117",
    "kat": "putz",
    "name": "Laibung verputzen",
    "text": "Fenster- oder Türlaibung mit geeignetem Putzsystem herstellen; Anschlüsse und Eckschutz nach Bedarf.",
    "einh": "lfm",
    "preis": 16
  },
  {
    "id": "P118",
    "kat": "putz",
    "name": "Putzanschlussprofil einarbeiten",
    "text": "Anschlussprofil an angrenzende Bauteile systemgerecht setzen und einputzen.",
    "einh": "lfm",
    "preis": 7
  },
  {
    "id": "P119",
    "kat": "putz",
    "name": "Fassadenputz Untergrund vorbereiten",
    "text": "Fassadenfläche reinigen, lose Bestandteile entfernen und Untergrund für Putzsystem vorbereiten; Gerüst separat.",
    "einh": "m²",
    "preis": 6
  },
  {
    "id": "P120",
    "kat": "putz",
    "name": "Armierungsschicht Fassade herstellen",
    "text": "Armierungsmörtel auftragen und Gewebe systemgerecht einbetten; Material separat.",
    "einh": "m²",
    "preis": 16
  },
  {
    "id": "P121",
    "kat": "putz",
    "name": "Fassadenoberputz auftragen",
    "text": "Oberputz in vereinbarter Struktur und Körnung auf vorbereitete Armierung auftragen.",
    "einh": "m²",
    "preis": 18
  },
  {
    "id": "P122",
    "kat": "putz",
    "name": "Fassadenriss lokal sanieren",
    "text": "Rissbereich öffnen, vorbereiten und mit geeignetem System instand setzen; Ursache und Bewegungsaufnahme prüfen.",
    "einh": "lfm",
    "preis": 18
  },
  {
    "id": "P123",
    "kat": "putz",
    "name": "Sockelputz herstellen",
    "text": "Geeigneten Sockelputz auf vorbereitetem Untergrund auftragen; Abdichtung und Anschlüsse separat prüfen.",
    "einh": "m²",
    "preis": 24
  },
  {
    "id": "P124",
    "kat": "putz",
    "name": "Putzabschluss herstellen",
    "text": "Putzabschluss an Kanten oder Materialwechseln sauber ausbilden; Profil separat.",
    "einh": "lfm",
    "preis": 8
  },
  {
    "id": "S101",
    "kat": "sonst",
    "name": "Holzfenster innen anschleifen",
    "text": "Holzfensterflächen innen anschleifen, Kanten nacharbeiten und entstauben; Beschichtung separat.",
    "einh": "Stk",
    "preis": 38
  },
  {
    "id": "S102",
    "kat": "sonst",
    "name": "Holzfenster lasieren",
    "text": "Vorbereitete Holzfensterflächen mit geeigneter Lasur beschichten; Material und notwendige Grundierung separat.",
    "einh": "Stk",
    "preis": 65
  },
  {
    "id": "S103",
    "kat": "sonst",
    "name": "Holzfenster deckend lackieren",
    "text": "Holzfenster nach geeigneter Vorbereitung grundieren und deckend beschichten; Material separat.",
    "einh": "Stk",
    "preis": 95
  },
  {
    "id": "S104",
    "kat": "sonst",
    "name": "Innentürblatt lackieren",
    "text": "Türblatt beidseitig anschleifen, vorbereiten und lackieren; Demontage, Material und starke Schäden separat.",
    "einh": "Stk",
    "preis": 105
  },
  {
    "id": "S105",
    "kat": "sonst",
    "name": "Innentür inklusive Zarge lackieren",
    "text": "Türblatt beidseitig und Zarge nach geeigneter Vorbereitung lackieren; Material separat, normale Geometrie vorausgesetzt.",
    "einh": "Stk",
    "preis": 185
  },
  {
    "id": "S106",
    "kat": "sonst",
    "name": "Türzarge lackieren",
    "text": "Zarge anschleifen, vorbereiten und neu beschichten; Material separat.",
    "einh": "Stk",
    "preis": 85
  },
  {
    "id": "S107",
    "kat": "sonst",
    "name": "Heizkörper lackieren – Plattenheizkörper",
    "text": "Plattenheizkörper reinigen, anschleifen und mit geeignetem Heizkörperlack beschichten; Ausbau und Material separat.",
    "einh": "Stk",
    "preis": 65
  },
  {
    "id": "S108",
    "kat": "sonst",
    "name": "Heizkörper lackieren – Rippenheizkörper",
    "text": "Rippenheizkörper reinigen, anschleifen und mit geeignetem Heizkörperlack beschichten; Größe und Material separat.",
    "einh": "Stk",
    "preis": 95
  },
  {
    "id": "S109",
    "kat": "sonst",
    "name": "Metallgeländer lackieren",
    "text": "Metallgeländer entrosten bzw. anschleifen, grundieren und lackieren; Rostgrad, Profilgeometrie und Material separat.",
    "einh": "lfm",
    "preis": 32
  },
  {
    "id": "S110",
    "kat": "sonst",
    "name": "Metallbauteil grundieren",
    "text": "Vorbereitete Metalloberfläche mit geeignetem Korrosionsschutzgrund beschichten; Material separat.",
    "einh": "m²",
    "preis": 8
  },
  {
    "id": "S111",
    "kat": "sonst",
    "name": "Metallbauteil lackieren",
    "text": "Grundierte Metalloberfläche mit geeignetem Decklack beschichten; Material separat.",
    "einh": "m²",
    "preis": 10
  },
  {
    "id": "S112",
    "kat": "sonst",
    "name": "Holzbauteil ölen",
    "text": "Geeignete Holzoberfläche anschleifen, entstauben und Öl systemgerecht auftragen; Material separat.",
    "einh": "m²",
    "preis": 14
  },
  {
    "id": "S113",
    "kat": "sonst",
    "name": "Holzbauteil lasieren",
    "text": "Holzoberfläche anschleifen, entstauben und mit Lasur beschichten; Anzahl der Anstriche und Material festlegen.",
    "einh": "m²",
    "preis": 13
  },
  {
    "id": "S114",
    "kat": "sonst",
    "name": "Holzbauteil deckend lackieren",
    "text": "Holzoberfläche vorbereiten, grundieren und deckend lackieren; Material und Zwischenschliff nach System separat.",
    "einh": "m²",
    "preis": 18
  },
  {
    "id": "S115",
    "kat": "sonst",
    "name": "Laminat verlegen",
    "text": "Laminat auf geeignetem, ebenem Untergrund schwimmend verlegen; Material, Unterlage und Sockelleisten separat.",
    "einh": "m²",
    "preis": 18
  },
  {
    "id": "S116",
    "kat": "sonst",
    "name": "Klickvinyl verlegen",
    "text": "Klickvinyl auf geeignetem, ebenem Untergrund nach Herstellervorgabe verlegen; Material und Untergrundausgleich separat.",
    "einh": "m²",
    "preis": 22
  },
  {
    "id": "S117",
    "kat": "sonst",
    "name": "Klebevinyl verlegen",
    "text": "Untergrund prüfen und vorbereiten, Klebevinyl fachgerecht verkleben; Spachtelung, Kleber und Belag separat.",
    "einh": "m²",
    "preis": 28
  },
  {
    "id": "S118",
    "kat": "sonst",
    "name": "Sockelleisten montieren",
    "text": "Sockelleisten zuschneiden und fachgerecht befestigen; Leisten und Eckformteile separat.",
    "einh": "lfm",
    "preis": 6.5
  },
  {
    "id": "S119",
    "kat": "sonst",
    "name": "Übergangsprofil montieren",
    "text": "Übergangs- oder Abschlussprofil zuschneiden und befestigen; Profil separat.",
    "einh": "Stk",
    "preis": 18
  },
  {
    "id": "S120",
    "kat": "sonst",
    "name": "Bodenbelag aufnehmen",
    "text": "Vorhandenen Bodenbelag aufnehmen und zur Entsorgung bereitstellen; Kleberreste und Entsorgung separat.",
    "einh": "m²",
    "preis": 8
  },
  {
    "id": "S121",
    "kat": "sonst",
    "name": "Untergrund schleifen",
    "text": "Geeigneten mineralischen Untergrund maschinell anschleifen und absaugen; Schleifmittel separat.",
    "einh": "m²",
    "preis": 5.5
  },
  {
    "id": "S122",
    "kat": "sonst",
    "name": "Bodenausgleich spachteln",
    "text": "Geeignete Ausgleichsmasse auf vorbereitetem Untergrund auftragen; Schichtdicke, Material und Grundierung separat.",
    "einh": "m²",
    "preis": 12
  },
  {
    "id": "S123",
    "kat": "sonst",
    "name": "Hausmeister Objektkontrolle",
    "text": "Vereinbarte Sichtkontrolle von Allgemeinflächen und Gebäudezustand durchführen; Protokoll und Anfahrt nach Vereinbarung.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "S124",
    "kat": "sonst",
    "name": "Hausmeister Kleinreparatur",
    "text": "Kleine, nicht zulassungspflichtige Instandsetzungsarbeiten im Objekt ausführen; Material separat.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "S125",
    "kat": "sonst",
    "name": "Garten- und Außenanlagenpflege",
    "text": "Leichte Pflegearbeiten wie Kehren, Laubaufnahme und einfache Grünpflege durchführen; Entsorgung separat.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "S126",
    "kat": "sonst",
    "name": "Möbel und Einrichtungsgegenstände umstellen",
    "text": "Möbel innerhalb des Objekts nach Absprache umstellen; schwere oder sperrige Gegenstände nach Aufwand.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "S127",
    "kat": "sonst",
    "name": "Baustelleneinrichtung",
    "text": "Arbeitsplatz einrichten, Material und Werkzeuge bereitstellen sowie Arbeitsbereich sichern.",
    "einh": "Psch",
    "preis": 75
  },
  {
    "id": "S128",
    "kat": "sonst",
    "name": "Baustellenräumung",
    "text": "Werkzeuge und Material zusammenstellen, Arbeitsbereich räumen und besenrein übergeben.",
    "einh": "Psch",
    "preis": 65
  },
  {
    "id": "S129",
    "kat": "sonst",
    "name": "An- und Abfahrt regional",
    "text": "An- und Abfahrt innerhalb des vereinbarten Einsatzgebiets pauschal abrechnen; Entfernung vorab festlegen.",
    "einh": "Psch",
    "preis": 35
  },
  {
    "id": "S130",
    "kat": "sonst",
    "name": "Arbeitszeit Facharbeiter",
    "text": "Zusätzliche, nicht sinnvoll nach Einheit abrechenbare Facharbeiten nach tatsächlichem Zeitaufwand.",
    "einh": "Std",
    "preis": 50
  },
  {
    "id": "S131",
    "kat": "sonst",
    "name": "Arbeitszeit Helfer",
    "text": "Zusätzliche Hilfsarbeiten nach tatsächlichem Zeitaufwand; Leistungsumfang und Qualifikation beachten.",
    "einh": "Std",
    "preis": 38
  },
  {
    "id": "S132",
    "kat": "sonst",
    "name": "Entsorgung Kleinmengen",
    "text": "Sortierte Kleinmengen nicht gefährlicher Baustellenabfälle zur Entsorgung bereitstellen; Gebühren und Transport separat.",
    "einh": "Psch",
    "preis": 35
  },
  {
    "id": "S133",
    "kat": "sonst",
    "name": "Silikonfuge erneuern",
    "text": "Alte Silikonfuge entfernen, Fugenflanken reinigen und neue Silikonfuge fachgerecht herstellen; Sanitärabdichtung nur bei entsprechender Qualifikation.",
    "einh": "lfm",
    "preis": 8.5
  }
];
var KDEF = BOLLER_KATALOG;
