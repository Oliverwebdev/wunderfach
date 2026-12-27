// ---------- Texte (Dialoge gemeinsam mit ChatGPT entworfen) ----------
const INTRO=['Hallo? Hörst du mich?','Gut. Das Radio geht wenigstens noch.','Fünf Briefe liegen da. Die müssen heute noch raus.','Und zieh dir was über. Es sieht nach Regen aus.'];
const FAIL=['Noch mal von der letzten Laterne.','Die Post kommt manchmal später.','Alles gut. Ich bin noch dran.','Atme kurz durch. Also … mach kurz Pause.','Heute kriegen wir das hin.'];
const SNIPS=['Liebe Juna, hier ist alles wie immer.','Du hast übrigens deinen grünen Schal vergessen.','Der Nachbar hat schon wieder die Hecke geschnitten.',
'Ich wollte nur wissen, ob du gut angekommen bist.','Eigentlich müsste ich dir gar nicht schreiben.','Vielleicht hast du das alles etwas falsch verstanden.',
'So war das jedenfalls nicht gemeint.','Du weißt ja, wie ich manchmal bin.','Ich hätte dich wenigstens ausreden lassen können.',
'Ich habe deine Bewerbung gelesen. Zweimal.','Du wärst wirklich gut gewesen in dem Beruf.','Ich wusste das schon, als ich dagegen war.',
'Ich wollte, dass du bleibst.','Ich habe dir ein schlechtes Gewissen gemacht. Absichtlich.','Es tut mir leid, Juna.'];
const LAST='Juna, ich habe deine Bewerbung im Papierkorb gefunden. Ich habe sie glatt gestrichen. Du solltest nach Süden gehen. Ich hatte einfach Angst, hier allein zu frühstücken.\n– Mama';
const UPS={
 pierce:['Durchschlag','Der Brief bleibt nicht mehr am ersten Gegner hängen, sondern fliegt durch alle hindurch. Dafür etwas langsamer.'],
 trail:['Nachleuchten','Die Flugbahn glüht drei Sekunden nach und verletzt Schatten, die sie berühren.'],
 fast:['Eilpost','Fast doppeltes Wurftempo. Dafür leuchtet der Brief weniger weit.'],
 pull:['Sog','Beim Rückruf reißt der Brief Schatten in seine Flugbahn hinein.'],
 copy:['Durchschrift','Jeder dritte Wurf schickt einen zweiten Brief in die Gegenrichtung.'],
 seal:['Versiegelung','Ein ruhender Brief leuchtet immer weiter und betäubt nach zwei Sekunden nahe Schatten.']};
// Gegner = ungesagte Sätze. Wer sie trifft, lässt sie zu Ende sprechen.
const FOE={h:{n:'Hm.',e:['Hm. Schön.','Hm. Doch.','Hm. Danke.'],hp:1,r:15},j:{n:'Ich wollte nur …',e:['… dass du gut ankommst.','… kurz deine Stimme hören.'],hp:2,r:19},
 k:{n:'Bleib.',e:['… nur noch zum Frühstück.','Geh ruhig.'],hp:1,r:24},e:{n:'Ist mir egal.',e:['War gelogen.','War es nie.'],hp:2,r:21},
 x:{n:'Vergiss es.',e:['Bitte nicht.','Ich hab’s mir gemerkt.'],hp:2,r:20},w:{n:'Was, wenn …?',e:['… es gut wird?','… sie sich freut?'],hp:2,r:16}};
// ---------- Bezirke ----------
// R = Rechteck in die Häusermasse schneiden, P = Objekt setzen (Kachelkoordinaten)
const LV=[
{n:'Laternenwinkel',to:'Ein Brief für Otto, Bäcker',W:42,H:26,floor:'#7d9a92',alt:'#6b8a86',roof:['#7c3f4c','#5d3550','#8a5146'],wall:['#b08d6e','#9c7a6a','#8f8a78'],amb:[88,112,136],
 start:'Otto ist schon wach. Otto ist immer wach.',after:'Da brennt ja wieder Licht. Hatte ich ganz vergessen, wie das aussieht.',
 who:'Otto',sign:'brezel',door:['Na, du bist aber leicht. Hab dich gar nicht kommen hören.','Moment. Ich muss mich bei jemandem entschuldigen.'],
 brief:'Otto, ich war das mit dem Salz im Zuckertopf. Du hast drei Jahre lang den Lehrling verdächtigt. Der konnte wirklich nichts dafür.\n– Hilde',
 make(R,P){R(2,17,10,6);P('@',4,20);P('a',8,19);P('*',3,22);R(12,19,1,2,'A');R(13,15,12,8);P('h',19,17);P('h',22,20);P('h',21,16);R(25,18,1,2,'s');R(26,16,4,5);P('b',28,18);P('*',29,20);
  R(18,13,2,2,'B');R(10,3,24,10);R(19,6,5,3,'#');P('c',12,5);P('c',31,5);P('c',12,10);P('c',31,10);P('j',16,4);P('j',28,10);P('h',21,4);P('h',15,8);P('h',29,6);P('*',10,3);R(34,7,1,2,'C');R(35,5,5,5);P('!',37,5)},
 chalk:[[3.2,17.9,'Wirf den Brief','an die Laterne'],[13.4,21.3,'Noch mal drücken:','er kommt zurück'],[21,16.6,'Briefschlitze lassen','nur Post durch'],[14,12.2,'Sprung macht kurz','unverwundbar']]},
{n:'Regenkai',to:'Ein Brief für Enna, Fährfrau',W:65,H:30,floor:'#8794ab',alt:'#76849e',roof:['#3f5f7a','#35506e','#55657e'],wall:['#8d93a8','#7e8aa6','#a39a9f'],amb:[74,96,146],rain:1,
 start:'Nimm den überdachten Weg. Tu mir den Gefallen.',after:'Enna hat gewinkt? Das ist gut. Das ist sehr gut.',
 who:'Enna',sign:'anker',door:['Komm unter das Vordach. Deine Ärmel wellen sich schon.','Donnerstag also. Dann zieh ich die gute Jacke an.'],
 brief:'Ich komme Donnerstag mit der letzten Fähre. Falls du mich noch erkennst, wink bitte zuerst. Ich bin inzwischen ziemlich schlecht darin, mutig zu sein.\n– Paul',
 make(R,P){R(2,12,8,8);P('@',3,16);P('l',4,13);R(4,20,4,5,'~');R(4,25,4,2);P('*',5,26);R(10,10,7,12,'~');R(17,13,6,6);P('l',18,13);P('k',20,16);P('h',21,14);R(18,8,4,5,'~');R(18,5,4,3);P('*',20,5);P('h',19,6);
  R(23,10,8,12,'~');P('a',27,15);P('h',26,12);R(31,12,8,8);P('j',35,17);P('k',33,14);P('h',37,13);R(31,20,8,6,'~');R(33,26,4,2);P('a',34,27);P('*',36,27);P('h',37,23);
  R(39,15,1,2,'A');R(40,8,16,14);P('l',41,20);R(56,14,1,2,'Z');R(57,11,6,7);P('!',60,11)},
 boss:{id:'crumple',x:40,y:8,w:16,h:14,gate:'A'},
 chalk:[[4.6,18.7,'Wo der Brief leuchtet,','trägt das Wasser'],[17.3,18.2,'Laternen leuchten für immer']]},
{n:'Glasmarkt',to:'Ein Brief für Emil, Optiker',W:50,H:28,floor:'#ad93b8',alt:'#8f78a6',roof:['#5b3f7a','#47376e','#74457a'],wall:['#b58fa5','#a487b4','#8d7aa8'],amb:[100,84,142],check:1,
 start:'Emil repariert noch immer alles umsonst. Außer Brillen.',after:'Merkwürdig. Ich kann von hier aus wieder die Dächer sehen.',
 who:'Emil',sign:'brille',door:['Halt mal still. Du hast da einen Knick.','Der alte Mann hat übrigens selbst den Zaun gebaut.'],
 brief:'Deine Brille funktioniert hervorragend. Leider erkenne ich jetzt, wie schief unser Gartenzaun ist. Samstag bringe ich Werkzeug mit.\n– Vater',
 make(R,P){R(2,12,9,8);P('@',3,16);P('l',4,13);P('h',9,14);R(11,15,1,2);R(12,9,14,12);P('>',14,18);P('\\',22,18);P('a',22,11);P('e',20,13);P('h',16,11);P('*',25,9);
  R(26,14,1,2,'A');R(27,8,16,14);R(33,13,4,4,'#');P('l',28,13);P('^',29,20);P('\\',29,10);P('/',40,10);P('b',40,19);P('>',34,20);P('\\',38,20);P('b',38,8);P('e',38,14);P('x',31,11);P('j',35,11);R(43,12,1,1,'s');R(44,11,3,3);P('*',45,12);
  R(34,7,2,1,'B');R(28,2,16,5);P('c',30,3);P('c',42,3);P('e',39,4);P('x',32,3);P('j',41,5);P('h',37,3);P('*',43,6);R(27,4,1,2,'C');R(20,2,7,6);P('!',23,2)},
 kinds:{a:'prism',b:'prism'},
 chalk:[[12.4,20.2,'Triff den Spiegel: er dreht sich.  Triff die Linse: sie strahlt.'],[16.6,9.8,'Der Schild zeigt zum Licht.','Triff ihn von hinten']]},
{n:'Glockenviertel',to:'Ein Brief für Rosa, Uhrmacherin',W:75,H:33,floor:'#a98766',alt:'#94724f',roof:['#5f3b2f','#4d343a','#71482f'],wall:['#9a6a4a','#8a6358','#a57f5a'],amb:[124,98,112],plate:1,
 start:'Wenn die Uhren wieder gehen, haben wir nicht mehr viel Zeit.',after:'Ach. Ich dachte, das dauert länger.',
 who:'Rosa',sign:'uhr',door:['Du raschelst genau wie die Post von früher.','Sieben Minuten. Und ich dachte, sie hätte es nie bemerkt.'],
 brief:'Die Küchenuhr geht immer noch sieben Minuten vor. Lass sie bitte so. Seit du ausgezogen bist, verpasse ich sonst ständig den Bus.\n– Mama',
 make(R,P){R(2,14,8,6);P('@',3,17);P('l',4,15);R(10,10,12,14,'_');R(14,11,3,2);P('*',15,11);P('h',16,14);P('h',18,20);R(22,13,8,8);P('l',23,14);P('w',27,15);R(22,21,8,6,'_');R(23,27,6,3);P('a',24,28);P('*',28,29);P('k',26,28);
  R(30,16,6,1);R(36,11,12,11);P('a',46,12);P('a',38,20);P('x',44,18);P('w',42,13);P('j',45,16);P('*',47,21);R(48,15,1,2,'A');R(49,8,17,14);P('l',50,20);R(66,14,1,2,'Z');R(67,11,6,7);P('!',70,11)},
 plats:[[10,16,20,16],[25,21,25,25]],press:[[31,16],[34,16]],
 boss:{id:'clock',x:49,y:8,w:17,h:14,gate:'A'},
 chalk:[[2.8,19.1,'Maschinen laufen nur im Licht'],[22.4,20,'Was im Dunkeln steht, bleibt stehen']]},
{n:'Morgenhöhe',to:'Die Tasche ist leer',W:72,H:34,floor:'#dcbcae',alt:'#cba59d',roof:['#8a4f62','#754763','#9b5c60'],wall:['#d0a090','#bd8f92','#c9aa98'],amb:[112,92,132],self:1,
 start:'Den letzten könntest du eigentlich auch morgen bringen.',after:'Danke, dass du trotzdem gegangen bist.',who:'Schatten',door:['Ich hab dich doch ganz unten in die Schublade gelegt.','Wie bist du denn da rausgekommen?'],
 make(R,P){R(17,12,25,20,'_');R(2,26,8,5);P('@',3,29);R(10,27,1,3,'s');R(11,26,6,5);P('l',12,26);R(25,25,5,5);P('l',26,25);P('h',28,27);P('j',28,29);P('h',27,28);
  R(18,13,5,5);P('a',19,14);P('*',22,17);P('h',20,16);P('k',21,15);R(35,27,4,4);P('*',37,29);P('h',36,28);R(35,14,7,7);P('a',40,15);P('e',38,18);P('w',37,16);P('x',40,19);R(42,17,1,2,'A');R(43,14,6,8);P('l',44,14);P('*',48,21);R(49,17,1,2,'s');R(50,8,20,16);
  for(const[x,y]of[[21,28],[29,20],[25,18],[31,17],[33,24]])P('o',x,y)},
 boss:{id:'marta',x:50,y:8,w:20,h:16},chalk:[[6.1,30.3,'Nur für Post']]}];
