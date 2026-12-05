/* SayBon A0 Professional personalisation. Lists of countries, jobs and workplaces, and the voice for them.
   Every listed word has a recorded clip (Eryn). A word that has no clip yet, or one the learner types, is spoken by the browser's French voice. */
(function(){
'use strict';
var countries=[
{"name":"Ghana","from":"du Ghana","m":"ghanéen","f":"ghanéenne","art":"le ","lab":"le Ghana"},
{"name":"Nigeria","from":"du Nigeria","m":"nigérian","f":"nigériane","art":"le ","lab":"le Nigeria"},
{"name":"Côte d’Ivoire","from":"de Côte d’Ivoire","m":"ivoirien","f":"ivoirienne","art":"la ","lab":"la Côte d’Ivoire"},
{"name":"Togo","from":"du Togo","m":"togolais","f":"togolaise","art":"le ","lab":"le Togo"},
{"name":"Benin","from":"du Bénin","m":"béninois","f":"béninoise","art":"le ","lab":"le Bénin"},
{"name":"Senegal","from":"du Sénégal","m":"sénégalais","f":"sénégalaise","art":"le ","lab":"le Sénégal"},
{"name":"Cameroon","from":"du Cameroun","m":"camerounais","f":"camerounaise","art":"le ","lab":"le Cameroun"},
{"name":"South Africa","from":"d’Afrique du Sud","m":"sud-africain","f":"sud-africaine","art":"l’","lab":"l’Afrique du Sud"},
{"name":"Kenya","from":"du Kenya","m":"kényan","f":"kényane","art":"le ","lab":"le Kenya"},
{"name":"Uganda","from":"d’Ouganda","m":"ougandais","f":"ougandaise","art":"l’","lab":"l’Ouganda"},
{"name":"Tanzania","from":"de Tanzanie","m":"tanzanien","f":"tanzanienne","art":"la ","lab":"la Tanzanie"},
{"name":"Rwanda","from":"du Rwanda","m":"rwandais","f":"rwandaise","art":"le ","lab":"le Rwanda"},
{"name":"Ethiopia","from":"d’Éthiopie","m":"éthiopien","f":"éthiopienne","art":"l’","lab":"l’Éthiopie"},
{"name":"Liberia","from":"du Liberia","m":"libérien","f":"libérienne","art":"le ","lab":"le Liberia"},
{"name":"Sierra Leone","from":"de Sierra Leone","m":"sierra-léonais","f":"sierra-léonaise","art":"la ","lab":"la Sierra Leone"},
{"name":"The Gambia","from":"de la Gambie","m":"gambien","f":"gambienne","art":"la ","lab":"la Gambie"},
{"name":"Burkina Faso","from":"du Burkina Faso","m":"burkinabè","f":"burkinabè","art":"le ","lab":"le Burkina Faso"},
{"name":"Mali","from":"du Mali","m":"malien","f":"malienne","art":"le ","lab":"le Mali"},
{"name":"Niger","from":"du Niger","m":"nigérien","f":"nigérienne","art":"le ","lab":"le Niger"},
{"name":"Guinea","from":"de Guinée","m":"guinéen","f":"guinéenne","art":"la ","lab":"la Guinée"},
{"name":"Democratic Republic of the Congo","from":"de la République démocratique du Congo","m":"congolais","f":"congolaise","art":"la ","lab":"la République démocratique du Congo"},
{"name":"Republic of the Congo","from":"du Congo","m":"congolais","f":"congolaise","art":"le ","lab":"le Congo"},
{"name":"Morocco","from":"du Maroc","m":"marocain","f":"marocaine","art":"le ","lab":"le Maroc"},
{"name":"Algeria","from":"d’Algérie","m":"algérien","f":"algérienne","art":"l’","lab":"l’Algérie"},
{"name":"Tunisia","from":"de Tunisie","m":"tunisien","f":"tunisienne","art":"la ","lab":"la Tunisie"},
{"name":"Egypt","from":"d’Égypte","m":"égyptien","f":"égyptienne","art":"l’","lab":"l’Égypte"},
{"name":"France","from":"de France","m":"français","f":"française","art":"la ","lab":"la France"},
{"name":"Belgium","from":"de Belgique","m":"belge","f":"belge","art":"la ","lab":"la Belgique"},
{"name":"Switzerland","from":"de Suisse","m":"suisse","f":"suisse","art":"la ","lab":"la Suisse"},
{"name":"Canada","from":"du Canada","m":"canadien","f":"canadienne","art":"le ","lab":"le Canada"},
{"name":"United States","from":"des États-Unis","m":"américain","f":"américaine","art":"les ","lab":"les États-Unis"},
{"name":"United Kingdom","from":"du Royaume-Uni","m":"britannique","f":"britannique","art":"le ","lab":"le Royaume-Uni"},
{"name":"Ireland","from":"d’Irlande","m":"irlandais","f":"irlandaise","art":"l’","lab":"l’Irlande"},
{"name":"Germany","from":"d’Allemagne","m":"allemand","f":"allemande","art":"l’","lab":"l’Allemagne"},
{"name":"Spain","from":"d’Espagne","m":"espagnol","f":"espagnole","art":"l’","lab":"l’Espagne"},
{"name":"Italy","from":"d’Italie","m":"italien","f":"italienne","art":"l’","lab":"l’Italie"},
{"name":"Portugal","from":"du Portugal","m":"portugais","f":"portugaise","art":"le ","lab":"le Portugal"},
{"name":"Netherlands","from":"des Pays-Bas","m":"néerlandais","f":"néerlandaise","art":"les ","lab":"les Pays-Bas"},
{"name":"Poland","from":"de Pologne","m":"polonais","f":"polonaise","art":"la ","lab":"la Pologne"},
{"name":"Ukraine","from":"d’Ukraine","m":"ukrainien","f":"ukrainienne","art":"l’","lab":"l’Ukraine"},
{"name":"Russia","from":"de Russie","m":"russe","f":"russe","art":"la ","lab":"la Russie"},
{"name":"China","from":"de Chine","m":"chinois","f":"chinoise","art":"la ","lab":"la Chine"},
{"name":"Japan","from":"du Japon","m":"japonais","f":"japonaise","art":"le ","lab":"le Japon"},
{"name":"India","from":"d’Inde","m":"indien","f":"indienne","art":"l’","lab":"l’Inde"},
{"name":"Pakistan","from":"du Pakistan","m":"pakistanais","f":"pakistanaise","art":"le ","lab":"le Pakistan"},
{"name":"Australia","from":"d’Australie","m":"australien","f":"australienne","art":"l’","lab":"l’Australie"},
{"name":"Brazil","from":"du Brésil","m":"brésilien","f":"brésilienne","art":"le ","lab":"le Brésil"},
{"name":"Mexico","from":"du Mexique","m":"mexicain","f":"mexicaine","art":"le ","lab":"le Mexique"},
{"name":"Turkey","from":"de Turquie","m":"turc","f":"turque","art":"la ","lab":"la Turquie"},
{"name":"Saudi Arabia","from":"d’Arabie saoudite","m":"saoudien","f":"saoudienne","art":"l’","lab":"l’Arabie saoudite"},
{"name":"United Arab Emirates","from":"des Émirats arabes unis","m":"émirien","f":"émirienne","art":"les ","lab":"les Émirats arabes unis"},
{"name":"Lebanon","from":"du Liban","m":"libanais","f":"libanaise","art":"le ","lab":"le Liban"},
{"name":"Qatar","from":"du Qatar","m":"qatari","f":"qatarie","art":"le ","lab":"le Qatar"},
{"name":"Angola","from":"d’Angola","m":"angolais","f":"angolaise","art":"l’","lab":"l’Angola"},
{"name":"Botswana","from":"du Botswana","m":"botswanais","f":"botswanaise","art":"le ","lab":"le Botswana"},
{"name":"Burundi","from":"du Burundi","m":"burundais","f":"burundaise","art":"le ","lab":"le Burundi"},
{"name":"Chad","from":"du Tchad","m":"tchadien","f":"tchadienne","art":"le ","lab":"le Tchad"},
{"name":"Gabon","from":"du Gabon","m":"gabonais","f":"gabonaise","art":"le ","lab":"le Gabon"},
{"name":"Madagascar","from":"de Madagascar","m":"malgache","f":"malgache","art":"","lab":"Madagascar"},
{"name":"Malawi","from":"du Malawi","m":"malawite","f":"malawite","art":"le ","lab":"le Malawi"},
{"name":"Mauritius","from":"de Maurice","m":"mauricien","f":"mauricienne","art":"","lab":"Maurice"},
{"name":"Mozambique","from":"du Mozambique","m":"mozambicain","f":"mozambicaine","art":"le ","lab":"le Mozambique"},
{"name":"Namibia","from":"de Namibie","m":"namibien","f":"namibienne","art":"la ","lab":"la Namibie"},
{"name":"Seychelles","from":"des Seychelles","m":"seychellois","f":"seychelloise","art":"les ","lab":"les Seychelles"},
{"name":"Somalia","from":"de Somalie","m":"somalien","f":"somalienne","art":"la ","lab":"la Somalie"},
{"name":"Sudan","from":"du Soudan","m":"soudanais","f":"soudanaise","art":"le ","lab":"le Soudan"},
{"name":"South Sudan","from":"du Soudan du Sud","m":"sud-soudanais","f":"sud-soudanaise","art":"le ","lab":"le Soudan du Sud"},
{"name":"Zambia","from":"de Zambie","m":"zambien","f":"zambienne","art":"la ","lab":"la Zambie"},
{"name":"Zimbabwe","from":"du Zimbabwe","m":"zimbabwéen","f":"zimbabwéenne","art":"le ","lab":"le Zimbabwe"},
{"name":"Libya","from":"de Libye","m":"libyen","f":"libyenne","art":"la ","lab":"la Libye"},
{"name":"Argentina","from":"d’Argentine","m":"argentin","f":"argentine","art":"l’","lab":"l’Argentine"},
{"name":"Chile","from":"du Chili","m":"chilien","f":"chilienne","art":"le ","lab":"le Chili"},
{"name":"Colombia","from":"de Colombie","m":"colombien","f":"colombienne","art":"la ","lab":"la Colombie"},
{"name":"Cuba","from":"de Cuba","m":"cubain","f":"cubaine","art":"","lab":"Cuba"},
{"name":"Jamaica","from":"de Jamaïque","m":"jamaïcain","f":"jamaïcaine","art":"la ","lab":"la Jamaïque"},
{"name":"South Korea","from":"de Corée du Sud","m":"sud-coréen","f":"sud-coréenne","art":"la ","lab":"la Corée du Sud"},
{"name":"Indonesia","from":"d’Indonésie","m":"indonésien","f":"indonésienne","art":"l’","lab":"l’Indonésie"},
{"name":"Malaysia","from":"de Malaisie","m":"malaisien","f":"malaisienne","art":"la ","lab":"la Malaisie"},
{"name":"New Zealand","from":"de Nouvelle-Zélande","m":"néo-zélandais","f":"néo-zélandaise","art":"la ","lab":"la Nouvelle-Zélande"},
{"name":"Cabo Verde","from":"du Cap-Vert","m":"cap-verdien","f":"cap-verdienne","art":"le ","lab":"le Cap-Vert"},
{"name":"Comoros","from":"des Comores","m":"comorien","f":"comorienne","art":"les ","lab":"les Comores"},
{"name":"Djibouti","from":"de Djibouti","m":"djiboutien","f":"djiboutienne","art":"","lab":"Djibouti"},
{"name":"Equatorial Guinea","from":"de Guinée équatoriale","m":"équatoguinéen","f":"équatoguinéenne","art":"la ","lab":"la Guinée équatoriale"},
{"name":"Eritrea","from":"d’Érythrée","m":"érythréen","f":"érythréenne","art":"l’","lab":"l’Érythrée"},
{"name":"Eswatini","from":"d’Eswatini","m":"swazi","f":"swazie","art":"l’","lab":"l’Eswatini"},
{"name":"Guinea-Bissau","from":"de Guinée-Bissau","m":"bissau-guinéen","f":"bissau-guinéenne","art":"la ","lab":"la Guinée-Bissau"},
{"name":"Mauritania","from":"de Mauritanie","m":"mauritanien","f":"mauritanienne","art":"la ","lab":"la Mauritanie"},
{"name":"Sao Tome and Principe","from":"de Sao Tomé-et-Principe","m":"santoméen","f":"santoméenne","art":"","lab":"Sao Tomé-et-Principe"},
{"name":"Central African Republic","from":"de Centrafrique","m":"centrafricain","f":"centrafricaine","art":"la ","lab":"la Centrafrique"},
{"name":"Haiti","from":"d’Haïti","m":"haïtien","f":"haïtienne","art":"","lab":"Haïti"},
{"name":"Iran","from":"d’Iran","m":"iranien","f":"iranienne","art":"l’","lab":"l’Iran"},
{"name":"Iraq","from":"d’Irak","m":"irakien","f":"irakienne","art":"l’","lab":"l’Irak"},
{"name":"Syria","from":"de Syrie","m":"syrien","f":"syrienne","art":"la ","lab":"la Syrie"},
{"name":"Jordan","from":"de Jordanie","m":"jordanien","f":"jordanienne","art":"la ","lab":"la Jordanie"},
{"name":"Greece","from":"de Grèce","m":"grec","f":"grecque","art":"la ","lab":"la Grèce"},
{"name":"Sweden","from":"de Suède","m":"suédois","f":"suédoise","art":"la ","lab":"la Suède"},
{"name":"Norway","from":"de Norvège","m":"norvégien","f":"norvégienne","art":"la ","lab":"la Norvège"},
{"name":"Denmark","from":"du Danemark","m":"danois","f":"danoise","art":"le ","lab":"le Danemark"},
{"name":"Finland","from":"de Finlande","m":"finlandais","f":"finlandaise","art":"la ","lab":"la Finlande"},
{"name":"Austria","from":"d’Autriche","m":"autrichien","f":"autrichienne","art":"l’","lab":"l’Autriche"},
{"name":"Romania","from":"de Roumanie","m":"roumain","f":"roumaine","art":"la ","lab":"la Roumanie"},
{"name":"Hungary","from":"de Hongrie","m":"hongrois","f":"hongroise","art":"la ","lab":"la Hongrie"},
{"name":"Czechia","from":"de Tchéquie","m":"tchèque","f":"tchèque","art":"la ","lab":"la Tchéquie"},
{"name":"Vietnam","from":"du Vietnam","m":"vietnamien","f":"vietnamienne","art":"le ","lab":"le Vietnam"},
{"name":"Thailand","from":"de Thaïlande","m":"thaïlandais","f":"thaïlandaise","art":"la ","lab":"la Thaïlande"},
{"name":"Philippines","from":"des Philippines","m":"philippin","f":"philippine","art":"les ","lab":"les Philippines"},
{"name":"Bangladesh","from":"du Bangladesh","m":"bangladais","f":"bangladaise","art":"le ","lab":"le Bangladesh"},
{"name":"Sri Lanka","from":"du Sri Lanka","m":"sri-lankais","f":"sri-lankaise","art":"le ","lab":"le Sri Lanka"},
{"name":"Nepal","from":"du Népal","m":"népalais","f":"népalaise","art":"le ","lab":"le Népal"},
{"name":"Peru","from":"du Pérou","m":"péruvien","f":"péruvienne","art":"le ","lab":"le Pérou"},
{"name":"Venezuela","from":"du Venezuela","m":"vénézuélien","f":"vénézuélienne","art":"le ","lab":"le Venezuela"},
{"name":"Ecuador","from":"de l’Équateur","m":"équatorien","f":"équatorienne","art":"l’","lab":"l’Équateur"},
{"name":"Bolivia","from":"de Bolivie","m":"bolivien","f":"bolivienne","art":"la ","lab":"la Bolivie"},
{"name":"Dominican Republic","from":"de la République dominicaine","m":"dominicain","f":"dominicaine","art":"la ","lab":"la République dominicaine"},
{"name":"Israel","from":"d’Israël","m":"israélien","f":"israélienne","art":"","lab":"Israël"},
{"name":"Singapore","from":"de Singapour","m":"singapourien","f":"singapourienne","art":"","lab":"Singapour"},
{"name":"Luxembourg","from":"du Luxembourg","m":"luxembourgeois","f":"luxembourgeoise","art":"le ","lab":"le Luxembourg"}
];
var jobs=[
{"name":"Doctor","m":"médecin","f":"médecin"},
{"name":"Nurse","m":"infirmier","f":"infirmière"},
{"name":"Pharmacist","m":"pharmacien","f":"pharmacienne"},
{"name":"Dentist","m":"dentiste","f":"dentiste"},
{"name":"Midwife","m":"sage-femme","f":"sage-femme"},
{"name":"Medical laboratory scientist","m":"technicien de laboratoire médical","f":"technicienne de laboratoire médical"},
{"name":"Teacher","m":"enseignant","f":"enseignante"},
{"name":"Lecturer / professor","m":"professeur","f":"professeure"},
{"name":"Researcher","m":"chercheur","f":"chercheuse"},
{"name":"Soldier / military personnel","m":"militaire","f":"militaire"},
{"name":"Police officer","m":"policier","f":"policière"},
{"name":"Security officer","m":"agent de sécurité","f":"agente de sécurité"},
{"name":"Immigration officer","m":"agent d’immigration","f":"agente d’immigration"},
{"name":"Customs officer","m":"agent des douanes","f":"agente des douanes"},
{"name":"Banker","m":"banquier","f":"banquière"},
{"name":"Bank teller","m":"employé de banque","f":"employée de banque"},
{"name":"Accountant","m":"comptable","f":"comptable"},
{"name":"Insurance agent","m":"agent d’assurance","f":"agente d’assurance"},
{"name":"Lawyer","m":"avocat","f":"avocate"},
{"name":"Judge","m":"juge","f":"juge"},
{"name":"Magistrate","m":"magistrat","f":"magistrate"},
{"name":"Court clerk","m":"greffier","f":"greffière"},
{"name":"Legal adviser","m":"juriste","f":"juriste"},
{"name":"Engineer","m":"ingénieur","f":"ingénieure"},
{"name":"Civil engineer","m":"ingénieur civil","f":"ingénieure civile"},
{"name":"Electrical engineer","m":"ingénieur électricien","f":"ingénieure électricienne"},
{"name":"Mechanical engineer","m":"ingénieur mécanicien","f":"ingénieure mécanicienne"},
{"name":"Electrician","m":"électricien","f":"électricienne"},
{"name":"Software developer","m":"développeur informatique","f":"développeuse informatique"},
{"name":"Project manager","m":"chef de projet","f":"cheffe de projet"},
{"name":"Sales representative","m":"commercial","f":"commerciale"},
{"name":"Business owner / entrepreneur","m":"entrepreneur","f":"entrepreneuse"},
{"name":"Office administrator","m":"assistant administratif","f":"assistante administrative"},
{"name":"Journalist","m":"journaliste","f":"journaliste"},
{"name":"Diplomat","m":"diplomate","f":"diplomate"},
{"name":"Civil servant","m":"fonctionnaire","f":"fonctionnaire"},
{"name":"Hotel receptionist","m":"réceptionniste","f":"réceptionniste"},
{"name":"Hotel manager","m":"directeur d’hôtel","f":"directrice d’hôtel"},
{"name":"Chef / cook","m":"cuisinier","f":"cuisinière"},
{"name":"Waiter / waitress","m":"serveur","f":"serveuse"},
{"name":"Tour guide","m":"guide touristique","f":"guide touristique"},
{"name":"Flight attendant","m":"personnel navigant commercial","f":"personnel navigant commercial"},
{"name":"Driver","m":"chauffeur","f":"chauffeuse"},
{"name":"Freight forwarder","m":"commissionnaire de transport","f":"commissionnaire de transport"},
{"name":"Procurement officer","m":"responsable des achats","f":"responsable des achats"},
{"name":"Logistics officer","m":"responsable logistique","f":"responsable logistique"},
{"name":"Architect","m":"architecte","f":"architecte"},
{"name":"Surveyor","m":"géomètre","f":"géomètre"},
{"name":"Technician","m":"technicien","f":"technicienne"},
{"name":"Translator","m":"traducteur","f":"traductrice"},
{"name":"Interpreter","m":"interprète","f":"interprète"},
{"name":"Human resources officer","m":"responsable des ressources humaines","f":"responsable des ressources humaines"},
{"name":"Marketing officer","m":"chargé de marketing","f":"chargée de marketing"},
{"name":"Customer service agent","m":"agent du service clientèle","f":"agente du service clientèle"},
{"name":"Real estate agent","m":"agent immobilier","f":"agente immobilière"},
{"name":"NGO / aid worker","m":"employé d’ONG","f":"employée d’ONG"},
{"name":"Mining / oil and gas worker","m":"employé du secteur minier et pétrolier","f":"employée du secteur minier et pétrolier"},
{"name":"Agribusiness professional","m":"professionnel de l’agro-industrie","f":"professionnelle de l’agro-industrie"},
{"name":"Consultant","m":"consultant","f":"consultante"},
{"name":"Freelancer / self-employed","m":"travailleur indépendant","f":"travailleuse indépendante"},
{"name":"Pilot","m":"pilote","f":"pilote"},
{"name":"Firefighter","m":"pompier","f":"pompière"},
{"name":"Paramedic","m":"ambulancier","f":"ambulancière"},
{"name":"Physiotherapist","m":"kinésithérapeute","f":"kinésithérapeute"},
{"name":"Psychologist","m":"psychologue","f":"psychologue"},
{"name":"Surgeon","m":"chirurgien","f":"chirurgienne"},
{"name":"Veterinarian","m":"vétérinaire","f":"vétérinaire"},
{"name":"Social worker","m":"assistant social","f":"assistante sociale"},
{"name":"Plumber","m":"plombier","f":"plombière"},
{"name":"Carpenter","m":"menuisier","f":"menuisière"},
{"name":"Economist","m":"économiste","f":"économiste"},
{"name":"Data analyst","m":"analyste de données","f":"analyste de données"},
{"name":"IT support technician","m":"technicien support informatique","f":"technicienne support informatique"},
{"name":"Cybersecurity specialist","m":"spécialiste en cybersécurité","f":"spécialiste en cybersécurité"},
{"name":"Operations manager","m":"responsable des opérations","f":"responsable des opérations"},
{"name":"Project coordinator","m":"coordinateur de projet","f":"coordinatrice de projet"},
{"name":"Police inspector","m":"inspecteur de police","f":"inspectrice de police"},
{"name":"Prison officer","m":"surveillant pénitentiaire","f":"surveillante pénitentiaire"},
{"name":"Tax officer","m":"agent des impôts","f":"agente des impôts"},
{"name":"Port officer","m":"agent portuaire","f":"agente portuaire"},
{"name":"Public health officer","m":"agent de santé publique","f":"agente de santé publique"},
{"name":"Hospital administrator","m":"administrateur hospitalier","f":"administratrice hospitalière"},
{"name":"Veterinary nurse","m":"auxiliaire vétérinaire","f":"auxiliaire vétérinaire"},
{"name":"Store manager","m":"responsable de magasin","f":"responsable de magasin"},
{"name":"Business analyst","m":"analyste commercial","f":"analyste commerciale"}
];
var cities=[{"name":"Accra","fr":"Accra","at":"à Accra"},{"name":"Kumasi","fr":"Kumasi","at":"à Kumasi"},{"name":"Tamale","fr":"Tamale","at":"à Tamale"},{"name":"Takoradi","fr":"Takoradi","at":"à Takoradi"},{"name":"Sekondi","fr":"Sekondi","at":"à Sekondi"},{"name":"Cape Coast","fr":"Cape Coast","at":"à Cape Coast"},{"name":"Tema","fr":"Tema","at":"à Tema"},{"name":"Sunyani","fr":"Sunyani","at":"à Sunyani"},{"name":"Ho","fr":"Ho","at":"à Ho"},{"name":"Koforidua","fr":"Koforidua","at":"à Koforidua"},{"name":"Wa","fr":"Wa","at":"à Wa"},{"name":"Bolgatanga","fr":"Bolgatanga","at":"à Bolgatanga"},{"name":"Techiman","fr":"Techiman","at":"à Techiman"},{"name":"Obuasi","fr":"Obuasi","at":"à Obuasi"},{"name":"Tarkwa","fr":"Tarkwa","at":"à Tarkwa"},{"name":"Kasoa","fr":"Kasoa","at":"à Kasoa"},{"name":"Madina","fr":"Madina","at":"à Madina"},{"name":"Ashaiman","fr":"Ashaiman","at":"à Ashaiman"},{"name":"Winneba","fr":"Winneba","at":"à Winneba"},{"name":"Aflao","fr":"Aflao","at":"à Aflao"},{"name":"Lagos","fr":"Lagos","at":"à Lagos"},{"name":"Abuja","fr":"Abuja","at":"à Abuja"},{"name":"Ibadan","fr":"Ibadan","at":"à Ibadan"},{"name":"Kano","fr":"Kano","at":"à Kano"},{"name":"Port Harcourt","fr":"Port Harcourt","at":"à Port Harcourt"},{"name":"Abidjan","fr":"Abidjan","at":"à Abidjan"},{"name":"Yamoussoukro","fr":"Yamoussoukro","at":"à Yamoussoukro"},{"name":"Bouaké","fr":"Bouaké","at":"à Bouaké"},{"name":"San Pédro","fr":"San-Pédro","at":"à San-Pédro"},{"name":"Dakar","fr":"Dakar","at":"à Dakar"},{"name":"Lomé","fr":"Lomé","at":"à Lomé"},{"name":"Cotonou","fr":"Cotonou","at":"à Cotonou"},{"name":"Porto-Novo","fr":"Porto-Novo","at":"à Porto-Novo"},{"name":"Ouagadougou","fr":"Ouagadougou","at":"à Ouagadougou"},{"name":"Bobo-Dioulasso","fr":"Bobo-Dioulasso","at":"à Bobo-Dioulasso"},{"name":"Bamako","fr":"Bamako","at":"à Bamako"},{"name":"Niamey","fr":"Niamey","at":"à Niamey"},{"name":"Yaoundé","fr":"Yaoundé","at":"à Yaoundé"},{"name":"Douala","fr":"Douala","at":"à Douala"},{"name":"Libreville","fr":"Libreville","at":"à Libreville"},{"name":"Brazzaville","fr":"Brazzaville","at":"à Brazzaville"},{"name":"Kinshasa","fr":"Kinshasa","at":"à Kinshasa"},{"name":"Lubumbashi","fr":"Lubumbashi","at":"à Lubumbashi"},{"name":"Conakry","fr":"Conakry","at":"à Conakry"},{"name":"Kigali","fr":"Kigali","at":"à Kigali"},{"name":"Nairobi","fr":"Nairobi","at":"à Nairobi"},{"name":"Johannesburg","fr":"Johannesbourg","at":"à Johannesbourg"},{"name":"Casablanca","fr":"Casablanca","at":"à Casablanca"},{"name":"Rabat","fr":"Rabat","at":"à Rabat"},{"name":"Marrakech","fr":"Marrakech","at":"à Marrakech"},{"name":"Algiers","fr":"Alger","at":"à Alger"},{"name":"Tunis","fr":"Tunis","at":"à Tunis"},{"name":"Paris","fr":"Paris","at":"à Paris"},{"name":"Lyon","fr":"Lyon","at":"à Lyon"},{"name":"Marseille","fr":"Marseille","at":"à Marseille"},{"name":"Toulouse","fr":"Toulouse","at":"à Toulouse"},{"name":"Nice","fr":"Nice","at":"à Nice"},{"name":"Nantes","fr":"Nantes","at":"à Nantes"},{"name":"Bordeaux","fr":"Bordeaux","at":"à Bordeaux"},{"name":"Lille","fr":"Lille","at":"à Lille"},{"name":"Strasbourg","fr":"Strasbourg","at":"à Strasbourg"},{"name":"Montpellier","fr":"Montpellier","at":"à Montpellier"},{"name":"Rennes","fr":"Rennes","at":"à Rennes"},{"name":"Brussels","fr":"Bruxelles","at":"à Bruxelles"},{"name":"Geneva","fr":"Genève","at":"à Genève"},{"name":"Lausanne","fr":"Lausanne","at":"à Lausanne"},{"name":"Montreal","fr":"Montréal","at":"à Montréal"},{"name":"Quebec City","fr":"Québec","at":"à Québec"},{"name":"Ottawa","fr":"Ottawa","at":"à Ottawa"},{"name":"Toronto","fr":"Toronto","at":"à Toronto"},{"name":"London","fr":"Londres","at":"à Londres"},{"name":"Manchester","fr":"Manchester","at":"à Manchester"},{"name":"Birmingham","fr":"Birmingham","at":"à Birmingham"},{"name":"New York","fr":"New York","at":"à New York"},{"name":"Washington","fr":"Washington","at":"à Washington"},{"name":"Chicago","fr":"Chicago","at":"à Chicago"},{"name":"Houston","fr":"Houston","at":"à Houston"},{"name":"Atlanta","fr":"Atlanta","at":"à Atlanta"},{"name":"Los Angeles","fr":"Los Angeles","at":"à Los Angeles"},{"name":"Berlin","fr":"Berlin","at":"à Berlin"},{"name":"Madrid","fr":"Madrid","at":"à Madrid"},{"name":"Rome","fr":"Rome","at":"à Rome"},{"name":"Milan","fr":"Milan","at":"à Milan"},{"name":"Amsterdam","fr":"Amsterdam","at":"à Amsterdam"},{"name":"Dubai","fr":"Dubaï","at":"à Dubaï"},{"name":"Beijing","fr":"Pékin","at":"à Pékin"},{"name":"Port-au-Prince","fr":"Port-au-Prince","at":"à Port-au-Prince"},{"name":"Fort-de-France","fr":"Fort-de-France","at":"à Fort-de-France"}];
var places=[
{"name":"Bank","at":"à la banque","lab":"la banque"},
{"name":"Hospital","at":"à l’hôpital","lab":"l’hôpital"},
{"name":"Clinic","at":"à la clinique","lab":"la clinique"},
{"name":"Pharmacy","at":"à la pharmacie","lab":"la pharmacie"},
{"name":"School","at":"à l’école","lab":"l’école"},
{"name":"University","at":"à l’université","lab":"l’université"},
{"name":"Office","at":"au bureau","lab":"le bureau"},
{"name":"Company","at":"dans une entreprise","lab":"une entreprise"},
{"name":"Hotel","at":"à l’hôtel","lab":"l’hôtel"},
{"name":"Restaurant","at":"au restaurant","lab":"le restaurant"},
{"name":"Airport","at":"à l’aéroport","lab":"l’aéroport"},
{"name":"Port","at":"au port","lab":"le port"},
{"name":"Border post","at":"à la frontière","lab":"la frontière"},
{"name":"Customs","at":"à la douane","lab":"la douane"},
{"name":"Police station","at":"au commissariat","lab":"le commissariat"},
{"name":"Court","at":"au tribunal","lab":"le tribunal"},
{"name":"Law firm","at":"dans un cabinet d’avocats","lab":"un cabinet d’avocats"},
{"name":"Factory","at":"dans une usine","lab":"une usine"},
{"name":"Warehouse","at":"dans un entrepôt","lab":"un entrepôt"},
{"name":"Shop","at":"dans un magasin","lab":"un magasin"},
{"name":"Market","at":"au marché","lab":"le marché"},
{"name":"Farm","at":"dans une ferme","lab":"une ferme"},
{"name":"Mine","at":"dans une mine","lab":"une mine"},
{"name":"Building site","at":"sur un chantier","lab":"un chantier"},
{"name":"Ministry","at":"dans un ministère","lab":"un ministère"},
{"name":"Embassy","at":"à l’ambassade","lab":"l’ambassade"},
{"name":"NGO","at":"dans une ONG","lab":"une ONG"},
{"name":"Army base","at":"dans une base militaire","lab":"une base militaire"},
{"name":"Town hall","at":"à la mairie","lab":"la mairie"},
{"name":"Laboratory","at":"dans un laboratoire","lab":"un laboratoire"},
{"name":"Newsroom","at":"dans une rédaction","lab":"une rédaction"},
{"name":"Travel agency","at":"dans une agence de voyages","lab":"une agence de voyages"},
{"name":"Insurance company","at":"dans une compagnie d’assurance","lab":"une compagnie d’assurance"},
{"name":"From home","at":"à la maison","lab":"la maison"},
{"name":"Self-employed","at":"à mon compte","lab":"à mon compte"}
];
function slug(t){
 t=String(t||'').toLowerCase();
 try{t=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
 t=t.replace(/[\u2019']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 return t.slice(0,90).replace(/-+$/,'');
}
var WORDS='/assets/audio/professional/words/';
function wordUrl(t){return WORDS+slug(t)+'.mp3?v=1';}
function speak(text){
 text=String(text||'').trim();if(!text)return Promise.resolve('err');
 if(window.SBTTS&&window.SBTTS.speak)return window.SBTTS.speak(text,'f','steady','fr');
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return Promise.resolve('err');
 return new Promise(function(resolve){try{var u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';u.rate=.98;u.onend=function(){resolve('ok')};u.onerror=function(){resolve('err')};window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}catch(e){resolve('err')}});
}
/* Frame clips recorded earlier (lesson 5): "Je viens", "Je suis", "J'habite à Accra." */
var FRAME={viens:'p090',suis:'p091',habite:'p092'},FRAME_TEXT={p090:'Je viens',p091:'Je suis',p092:"J'habite à Accra."},FRAME_LESSON='a0-l5';
function readProfile(){var p={};try{p=JSON.parse(localStorage.getItem('saybon_a0_personal_v1_'+(window.lsCurrentUid||'anon'))||'{}')||{};}catch(e){}return p;}
function pickCountry(p){return countries.find(function(x){return x.name===p.country;})||countries[0];}
function pickJob(p){
 if(p.job==='__custom'&&p.jobCustom)return {name:'Custom',m:p.jobCustom,f:p.jobCustom,custom:true};
 return jobs.find(function(x){return x.name===p.job;})||jobs[0];
}
function pickCity(p){
 if(p.city==='__custom'&&p.cityCustom){var v=String(p.cityCustom).trim();return {name:'Custom',fr:v,at:/^(à|au|aux)\s/i.test(v)?v:'à '+v,custom:true};}
 return cities.find(function(x){return x.name===p.city;})||cities[0];
}
function pickPlace(p){
 if(p.workplace==='__custom'&&p.workplaceCustom)return {name:'Custom',at:p.workplaceCustom,lab:p.workplaceCustom,custom:true};
 return places.find(function(x){return x.name===p.workplace;})||places[0];
}
var TOKENS='city_sentence|origin_sentence|nationality_sentence|profession_sentence|work_sentence|where_sentence';
function sentences(profile){
 var c=pickCountry(profile),j=pickJob(profile),w=pickPlace(profile),g=profile.gender==='f'?'f':'m';
 return {city_sentence:"J'habite "+pickCity(profile).at+".",origin_sentence:'Je viens '+c.from+'.',nationality_sentence:'Je suis '+(g==='f'?c.f:c.m)+'.',profession_sentence:'Je suis '+(g==='f'?j.f:j.m)+'.',
  work_sentence:'Je travaille '+w.at+'.',where_sentence:'Je travaille '+w.at+'.'};
}
function resolve(template){
 var m=sentences(readProfile());
 return String(template||'').replace(new RegExp('\\{\\{('+TOKENS+')\\}\\}','g'),function(_,k){return m[k]||'';});
}
/* template -> list of parts. {f:'p0xx'} = Eryn frame clip from lesson 5, {t:'text'} = fixed phrase (recorded clip), {w:'word'} = a recorded word (or the browser voice if it has no clip yet) */
function segments(template){
 var profile=readProfile(),c=pickCountry(profile),j=pickJob(profile),w=pickPlace(profile),g=profile.gender==='f'?'f':'m',out=[];
 String(template||'').split(new RegExp('(\\{\\{(?:'+TOKENS+')\\}\\})')).forEach(function(s){
  var m=s.match(/^\{\{(\w+)\}\}$/);
  if(m){
   var k=m[1];
   if(k==='city_sentence'){out.push({t:"J'habite"});out.push({w:pickCity(profile).at});}
   else if(k==='origin_sentence'){out.push({f:FRAME.viens});out.push({w:c.from});}
   else if(k==='nationality_sentence'){out.push({f:FRAME.suis});out.push({w:g==='f'?c.f:c.m});}
   else if(k==='profession_sentence'){out.push({f:FRAME.suis});out.push({w:g==='f'?j.f:j.m});}
   else{out.push({t:'Je travaille'});out.push({w:w.at});}
  }else{var t=s.trim();if(t)out.push({t:t});}
 });
 return out;
}
/* What the picker card plays: just the words. Country: the country, then the two nationalities. Job: the two forms. Workplace: the place, then "at the place". */
function selSegs(kind,item,gender){
 if(!item)return [];
 if(kind==='country')return [{w:item.lab},{w:item.m}].concat(item.f!==item.m?[{w:item.f}]:[]);
 if(kind==='workplace')return [{w:item.lab},{w:item.at}];
 if(kind==='city')return [{w:item.at}];
 return [{w:item.m}].concat(item.f!==item.m?[{w:item.f}]:[]);
}
var lines=null,linesP=null,tok=0,cur=null;
function loadLines(){
 if(linesP)return linesP;
 linesP=fetch('/assets/audio/professional/a0-teacher-voice-lines.json?v=eryn4',{cache:'no-store'}).then(function(r){return r.ok?r.json():{lines:[]};}).then(function(j){lines=(j&&j.lines)||[];}).catch(function(){lines=[];});
 return linesP;
}
function clipFor(lesson,text){
 for(var i=0;i<(lines||[]).length;i++){var l=lines[i];if(l.lesson===lesson&&/^p\d+$/.test(l.file)&&String(l.text).trim()===text)return l.file;}
 return null;
}
function clipUrl(lesson,file){return '/assets/audio/professional/'+lesson+'/steps/'+file+'.mp3?v=eryn4';}
function stop(){
 tok++;
 try{if(cur){cur.onended=cur.onerror=null;cur.pause();}}catch(e){}
 cur=null;
 try{if(window.SBTTS&&window.SBTTS.stop)window.SBTTS.stop();}catch(e){}
}
function playFile(url,rate,my){
 return new Promise(function(res){
  try{
   var a=new Audio();cur=a;a.preload='auto';a.src=url;
   a.defaultPlaybackRate=rate;a.playbackRate=rate;
   try{a.preservesPitch=true;a.webkitPreservesPitch=true;a.mozPreservesPitch=true;}catch(e){}
   a.onended=function(){res(true);};
   a.onerror=function(){res(false);};
   var p=a.play();if(p&&p.catch)p.catch(function(){res(false);});
  }catch(e){res(false);}
 });
}
function browserSay(text,rate){
 if(!text||!window.SBTTS||!window.SBTTS.ok)return Promise.resolve('err');
 window.SBTTS.base=Math.max(0.62,0.9*(rate||1));
 return window.SBTTS.speak(String(text).replace(/[.!?]+$/,''),'f','steady','fr');
}
function play(segs,opt){
 opt=opt||{};var my=++tok,rate=opt.rate||1,lesson=opt.lesson||window.__PRO_ID||'a0-l5';
 try{if(window.SBTTS&&window.SBTTS.stop)window.SBTTS.stop();}catch(e){}
 return loadLines().then(function(){
  return new Promise(function(done){
   var i=0,failed=false;
   function fall(text){return browserSay(text,rate).then(function(r){if(r==='err')failed=true;});}
   function next(){
    if(my!==tok){done('ok');return;}
    if(i>=segs.length){done(failed?'err':'ok');return;}
    var s=segs[i++];
    if(opt.onSeg)try{opt.onSeg(i-1,s);}catch(e){}
    if(s.w||(s.t&&!s.f)){
     var txt=s.w||s.t,isW=!!s.w;
     /* a fixed phrase: the recorded clip from this lesson if it has one, otherwise the shared clip bank, otherwise the browser voice */
     var lf=isW?null:clipFor(lesson,txt);
     var url=lf?clipUrl(lesson,lf):wordUrl(txt);
     playFile(url,rate,my).then(function(ok){
      if(my!==tok){done('ok');return;}
      if(ok){next();return;}
      fall(txt).then(next);
     });
     return;
    }
    var file=s.f,fallbackText=FRAME_TEXT[s.f]||'';
    if(!file){next();return;}
    playFile(clipUrl(FRAME_LESSON,file),rate,my).then(function(ok){
     if(my!==tok){done('ok');return;}
     if(ok){next();return;}
     fall(fallbackText).then(next);
    });
   }
   next();
  });
 });
}
/* the browser voice for a word the learner typed */
function speakFree(text){stop();return speak(text);}
window.SBPRO_PERSONAL={countries:countries,jobs:jobs,places:places,cities:cities,speak:speak,speakFree:speakFree,resolve:resolve,segments:segments,selSegs:selSegs,play:play,stop:stop,slug:slug,wordUrl:wordUrl};
})();
