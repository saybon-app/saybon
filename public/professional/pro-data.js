/* French for Professionals: field content.
   words: [French, English, example French, example English]
   plays: turns are {o:[French, English]} for the other person, or {y:[goal in English, correct French, wrong 1, wrong 2]} for the learner. */
window.PRO_DATA = [
{ id:"banking", name:"Banking and finance", blurb:"Accounts, transfers, loans and exchange rates", icon:"bank",
  words:[
   ["un compte","account","Je voudrais ouvrir un compte.","I would like to open an account."],
   ["un virement","transfer","Le virement arrive demain.","The transfer arrives tomorrow."],
   ["un prêt","loan","Nous étudions votre demande de prêt.","We are reviewing your loan request."],
   ["le taux d'intérêt","interest rate","Le taux d'intérêt est fixe.","The interest rate is fixed."],
   ["le solde","balance","Quel est le solde de mon compte ?","What is my account balance?"],
   ["un relevé","statement","Je vous envoie le relevé par e-mail.","I am sending you the statement by email."],
   ["une pièce d'identité","proof of ID","Merci de présenter une pièce d'identité.","Please show proof of ID."],
   ["un justificatif de domicile","proof of address","Il me faut un justificatif de domicile.","I need a proof of address."],
   ["les frais","fees","Quels sont les frais de transfert ?","What are the transfer fees?"],
   ["le taux de change","exchange rate","Le taux de change varie chaque jour.","The exchange rate changes every day."],
   ["un guichet","counter, teller window","Rendez-vous au guichet numéro deux.","Go to counter number two."],
   ["verser","to pay in, to deposit","Je souhaite verser de l'argent sur mon compte.","I want to pay money into my account."]
  ],
  plays:[
   { title:"Opening an account", setting:"You are at a bank branch. The employee speaks French.", turns:[
     {o:["Bonjour, que puis-je faire pour vous ?","Hello, how can I help you?"]},
     {y:["Say you would like to open an account.","Bonjour, je voudrais ouvrir un compte.","Bonjour, je voudrais fermer un compte.","Au revoir, merci beaucoup."]},
     {o:["Très bien. Avez-vous une pièce d'identité et un justificatif de domicile ?","Very good. Do you have proof of ID and proof of address?"]},
     {y:["Say yes, here is your passport and an electricity bill.","Oui, voici mon passeport et ma facture d'électricité.","Non, je n'ai pas de compte en banque.","Oui, le taux d'intérêt est fixe."]},
     {o:["Parfait. Quel type de compte souhaitez-vous ?","Perfect. What type of account would you like?"]},
     {y:["Ask for a current account.","Un compte courant, s'il vous plaît.","Un prêt pour la maison.","Un virement vers Dakar."]},
     {o:["Voilà, votre compte est ouvert. Autre chose ?","There, your account is open. Anything else?"]},
     {y:["Say yes, and ask what the transfer fees are.","Oui, quels sont les frais de virement ?","Non, je voudrais fermer mon compte.","Oui, je suis à découvert."]}
   ]},
   { title:"An international transfer", setting:"You want to send money to a partner in Abidjan.", turns:[
     {o:["Bonjour. Vous souhaitez faire un virement ?","Hello. Would you like to make a transfer?"]},
     {y:["Say yes, a transfer to Abidjan, please.","Oui, un virement vers Abidjan, s'il vous plaît.","Non, je voudrais un prêt de dix ans.","Non, merci, j'ai déjà un compte."]},
     {o:["Quel est le montant, et quelle est la devise ?","What is the amount, and what is the currency?"]},
     {y:["Say five thousand cedis, and ask today's exchange rate.","Cinq mille cedis. Quel est le taux de change aujourd'hui ?","Cinq mille cedis, c'est mon justificatif.","Le guichet est fermé, je reviens demain."]},
     {o:["Les frais sont de vingt cedis. Cela vous convient ?","The fees are twenty cedis. Is that fine with you?"]},
     {y:["Say yes, that is fine, and ask when the transfer will arrive.","Oui, c'est d'accord. Quand le virement arrivera-t-il ?","Non, je ne veux pas de relevé.","Oui, j'ouvre un compte."]},
     {o:["Il arrivera demain. Voici votre reçu.","It will arrive tomorrow. Here is your receipt."]},
     {y:["Thank them and wish them a good day.","Merci beaucoup. Bonne journée !","Je voudrais un prêt.","Je dépose un chèque."]}
   ]}
  ]},
{ id:"logistics", name:"Logistics and customs", blurb:"Shipments, borders, documents and delays", icon:"truck",
  words:[
   ["la douane","customs","La douane contrôle les marchandises.","Customs checks the goods."],
   ["une déclaration en douane","customs declaration","Nous préparons la déclaration en douane.","We are preparing the customs declaration."],
   ["un transitaire","freight forwarder","Notre transitaire s'occupe du transport.","Our freight forwarder handles the transport."],
   ["un conteneur","container","Le conteneur arrive au port demain.","The container arrives at the port tomorrow."],
   ["les marchandises","goods","Les marchandises sont en transit.","The goods are in transit."],
   ["un bordereau de livraison","delivery note","Signez le bordereau de livraison, s'il vous plaît.","Please sign the delivery note."],
   ["une facture commerciale","commercial invoice","Il manque la facture commerciale.","The commercial invoice is missing."],
   ["les droits de douane","customs duties","Les droits de douane sont payés à l'arrivée.","Customs duties are paid on arrival."],
   ["un entrepôt","warehouse","Les palettes sont dans l'entrepôt.","The pallets are in the warehouse."],
   ["un retard","delay","Il y a un retard à la frontière.","There is a delay at the border."],
   ["un chargement","load, shipment","Le chargement part ce soir.","The shipment leaves tonight."],
   ["la frontière","border","Le camion passe la frontière ce matin.","The truck crosses the border this morning."]
  ],
  plays:[
   { title:"At the border post", setting:"Your truck is stopped at a customs post. The officer speaks French.", turns:[
     {o:["Bonjour. Quels documents avez-vous pour ce chargement ?","Hello. What documents do you have for this shipment?"]},
     {y:["Say you have the commercial invoice and the delivery note.","J'ai la facture commerciale et le bordereau de livraison.","J'ai un conteneur dans l'entrepôt.","Je voudrais payer par virement."]},
     {o:["Que transportez-vous exactement ?","What exactly are you transporting?"]},
     {y:["Say you are transporting machine parts.","Je transporte des pièces de machines.","Je travaille dans un entrepôt.","Je suis en retard."]},
     {o:["Il y a des droits de douane à payer. Voulez-vous voir le montant ?","There are customs duties to pay. Would you like to see the amount?"]},
     {y:["Say yes, and ask what the amount of the duties is.","Oui, quel est le montant des droits ?","Oui, le camion est à Accra.","Non, je voudrais un relevé."]},
     {o:["Voilà. Après le paiement, vous pouvez passer.","Here. After payment, you can go through."]},
     {y:["Thank them and ask whether there is a delay today.","Merci. Y a-t-il un retard aujourd'hui ?","Merci. J'ai un compte courant.","Merci. Je voudrais ouvrir le conteneur demain."]}
   ]},
   { title:"Tracking a shipment", setting:"You call a forwarder in Abidjan about your container.", turns:[
     {o:["Allô, ici Koffi, de la société de transit à Abidjan.","Hello, this is Koffi from the forwarding company in Abidjan."]},
     {y:["Greet Koffi and ask where your container is.","Bonjour Koffi. Où est notre conteneur ?","Bonjour Koffi. Je voudrais un prêt.","Au revoir Koffi, bonne nuit."]},
     {o:["Il est au port. Il y a un petit retard.","It is at the port. There is a small delay."]},
     {y:["Ask how long the delay will last.","Combien de temps le retard va-t-il durer ?","Quel est le taux de change ?","Où est le guichet ?"]},
     {o:["Un ou deux jours. Les documents ne sont pas complets.","One or two days. The documents are not complete."]},
     {y:["Ask which document is missing.","Quel document manque ?","Je signe le bordereau.","Je ferme l'entrepôt."]},
     {o:["Il manque la déclaration en douane.","The customs declaration is missing."]},
     {y:["Say you will send the declaration today.","Je vous envoie la déclaration aujourd'hui.","Je vous envoie le conteneur hier.","Je vous remercie, mon compte est ouvert."]}
   ]}
  ]},
{ id:"health", name:"Health", blurb:"Patients, symptoms, prescriptions and emergencies", icon:"cross",
  words:[
   ["un patient","patient","Le patient attend dans la salle d'attente.","The patient is waiting in the waiting room."],
   ["une ordonnance","prescription","Voici votre ordonnance.","Here is your prescription."],
   ["un médicament","medicine","Prenez ce médicament deux fois par jour.","Take this medicine twice a day."],
   ["la fièvre","fever","Vous avez de la fièvre depuis quand ?","How long have you had a fever?"],
   ["une douleur","pain","Où se situe la douleur ?","Where is the pain?"],
   ["une allergie","allergy","Avez-vous une allergie ?","Do you have an allergy?"],
   ["un rendez-vous","appointment","Votre rendez-vous est à dix heures.","Your appointment is at ten o'clock."],
   ["une analyse de sang","blood test","Le médecin demande une analyse de sang.","The doctor is asking for a blood test."],
   ["la tension","blood pressure","Je vais prendre votre tension.","I am going to take your blood pressure."],
   ["un vaccin","vaccine","Le vaccin est gratuit pour les enfants.","The vaccine is free for children."],
   ["respirer","to breathe","Respirez profondément, s'il vous plaît.","Breathe deeply, please."],
   ["une urgence","emergency","C'est une urgence.","It is an emergency."]
  ],
  plays:[
   { title:"Welcoming a patient", setting:"You are a nurse at a clinic. The patient speaks French.", turns:[
     {o:["Bonjour, j'ai de la fièvre et mal à la tête.","Hello, I have a fever and a headache."]},
     {y:["Ask how long they have had the fever.","Depuis quand avez-vous de la fièvre ?","Quel est votre taux de change ?","Voici votre ordonnance."]},
     {o:["Depuis deux jours.","For two days."]},
     {y:["Ask whether they have an allergy to a medicine.","Avez-vous une allergie à un médicament ?","Avez-vous mangé à l'hôtel ?","Où est la frontière ?"]},
     {o:["Non, pas d'allergie.","No, no allergy."]},
     {y:["Say you are going to take their blood pressure.","Je vais prendre votre tension.","Je vais prendre votre rendez-vous.","Je vais vous donner un chèque."]},
     {o:["D'accord. Est-ce grave ?","Okay. Is it serious?"]},
     {y:["Reassure them: no, the doctor will see them in a few minutes.","Non, le médecin va vous voir dans quelques minutes.","Oui, c'est une urgence, partez.","Non, votre solde est positif."]}
   ]},
   { title:"Explaining a prescription", setting:"You are the doctor. A patient asks about a medicine.", turns:[
     {o:["Docteur, comment dois-je prendre ce médicament ?","Doctor, how should I take this medicine?"]},
     {y:["Say take it twice a day, after the meal.","Prenez-le deux fois par jour, après le repas.","Prenez-le hier soir.","Ne le prenez jamais."]},
     {o:["Combien de temps dois-je le prendre ?","How long must I take it?"]},
     {y:["Say for seven days.","Pendant sept jours.","Sept euros.","Dans la salle d'attente."]},
     {o:["Et si la fièvre continue ?","And if the fever continues?"]},
     {y:["Say come back to see you, or call the emergency service.","Revenez me voir ou appelez le service d'urgence.","Ouvrez un compte.","Signez le bordereau."]},
     {o:["Merci, docteur.","Thank you, doctor."]},
     {y:["Say you are welcome, and to take care.","De rien. Soignez-vous bien !","Je voudrais un virement.","Le conteneur arrive demain."]}
   ]}
  ]},
{ id:"hospitality", name:"Hospitality and tourism", blurb:"Reservations, guests, tours and complaints", icon:"bed",
  words:[
   ["une réservation","reservation","J'ai une réservation au nom de Mensah.","I have a reservation under the name Mensah."],
   ["une chambre double","double room","Nous avons une chambre double disponible.","We have a double room available."],
   ["la réception","reception","La réception est ouverte vingt-quatre heures sur vingt-quatre.","Reception is open twenty-four hours a day."],
   ["le petit-déjeuner","breakfast","Le petit-déjeuner est servi à sept heures.","Breakfast is served at seven o'clock."],
   ["la clé","key","Voici la clé de votre chambre.","Here is the key to your room."],
   ["une nuit","night","Vous restez combien de nuits ?","How many nights are you staying?"],
   ["un guide","guide","Notre guide parle français et anglais.","Our guide speaks French and English."],
   ["une excursion","tour, excursion","L'excursion part à neuf heures.","The excursion leaves at nine o'clock."],
   ["l'addition","the bill","L'addition, s'il vous plaît.","The bill, please."],
   ["un menu","menu","Puis-je voir le menu ?","May I see the menu?"],
   ["une réclamation","complaint","Je voudrais faire une réclamation.","I would like to make a complaint."],
   ["un pourboire","tip","Le service est compris, le pourboire est facultatif.","Service is included, the tip is optional."]
  ],
  plays:[
   { title:"Checking a guest in", setting:"You work at hotel reception. A French-speaking guest arrives.", turns:[
     {o:["Bonsoir, j'ai une réservation au nom de Diallo.","Good evening, I have a reservation under the name Diallo."]},
     {y:["Greet the guest and say you are looking for the reservation.","Bonsoir, monsieur. Un instant, je cherche votre réservation.","Bonsoir. Voici l'addition.","Bonsoir. Le petit-déjeuner est fini."]},
     {o:["Pour trois nuits, en chambre double.","For three nights, in a double room."]},
     {y:["Confirm: your double room is ready for three nights.","Très bien, votre chambre double est prête pour trois nuits.","Très bien, votre chambre simple est pour une semaine.","Très bien, voici votre ordonnance."]},
     {o:["À quelle heure est le petit-déjeuner ?","What time is breakfast?"]},
     {y:["Say breakfast is served from seven to ten.","Le petit-déjeuner est servi de sept heures à dix heures.","Le petit-déjeuner est un guide.","Le petit-déjeuner coûte trois nuits."]},
     {o:["Merci. Et la clé ?","Thank you. And the key?"]},
     {y:["Give the key and wish them a good stay.","Voici votre clé. Bon séjour !","Voici votre addition. Au revoir.","Voici votre pourboire, merci."]}
   ]},
   { title:"A tour and a complaint", setting:"You work for a tour desk. A tourist asks questions.", turns:[
     {o:["Bonjour, avez-vous des excursions demain ?","Hello, do you have any tours tomorrow?"]},
     {y:["Say yes, a tour at nine with a French-speaking guide.","Oui, nous avons une excursion à neuf heures avec un guide francophone.","Oui, nous avons une chambre à neuf heures.","Non, la réception est un menu."]},
     {o:["Combien coûte l'excursion ?","How much does the tour cost?"]},
     {y:["Say it costs one hundred and fifty cedis per person.","Elle coûte cent cinquante cedis par personne.","Elle dure trois nuits.","Elle est en chambre double."]},
     {o:["Mon repas était froid hier. Je voudrais faire une réclamation.","My meal was cold yesterday. I would like to make a complaint."]},
     {y:["Apologise and say you will speak to the manager right away.","Je suis désolé. Je vais en parler au responsable tout de suite.","Merci pour le pourboire.","Ce n'est pas mon problème."]},
     {o:["Merci de votre aide.","Thank you for your help."]},
     {y:["Say you are welcome and wish them a good day.","Je vous en prie. Bonne journée !","Je ne comprends pas votre réservation.","Votre compte est à découvert."]}
   ]}
  ]},
{ id:"defence", name:"Military and security", blurb:"Patrols, checkpoints, briefings and reports", icon:"shield",
  words:[
   ["un soldat","soldier","Le soldat garde l'entrée.","The soldier guards the entrance."],
   ["une patrouille","patrol","La patrouille commence à six heures.","The patrol starts at six o'clock."],
   ["un commandant","commander","Le commandant donne les ordres.","The commander gives the orders."],
   ["un ordre","order","Nous exécutons l'ordre immédiatement.","We carry out the order immediately."],
   ["la mission","mission","Notre mission est de protéger la population.","Our mission is to protect the population."],
   ["un poste de contrôle","checkpoint","Le poste de contrôle est à deux kilomètres.","The checkpoint is two kilometres away."],
   ["la sécurité","security, safety","La sécurité du convoi est prioritaire.","The safety of the convoy is the priority."],
   ["un convoi","convoy","Le convoi part à l'aube.","The convoy leaves at dawn."],
   ["un rapport","report","J'envoie le rapport au commandant.","I am sending the report to the commander."],
   ["le maintien de la paix","peacekeeping","Nous participons à une mission de maintien de la paix.","We are taking part in a peacekeeping mission."],
   ["un danger","danger","Il y a un danger sur la route.","There is a danger on the road."],
   ["la radio","radio","Répétez sur la radio, s'il vous plaît.","Repeat it on the radio, please."]
  ],
  plays:[
   { title:"Patrol briefing", setting:"You are briefed by a Francophone captain before a joint patrol.", turns:[
     {o:["Bonjour. La patrouille part à six heures. Êtes-vous prêt ?","Hello. The patrol leaves at six. Are you ready?"]},
     {y:["Say yes, sir, you are ready.","Oui, mon commandant, nous sommes prêts.","Non, je voudrais un petit-déjeuner.","Oui, j'ai une réservation."]},
     {o:["Notre mission est de sécuriser le convoi. Avez-vous des questions ?","Our mission is to secure the convoy. Do you have any questions?"]},
     {y:["Ask what the route is, and where the checkpoint is.","Quel est l'itinéraire, et où est le poste de contrôle ?","Combien coûte la chambre ?","Quel est le taux d'intérêt ?"]},
     {o:["L'itinéraire passe par le village, puis le pont.","The route goes through the village, then the bridge."]},
     {y:["Say understood, and ask what to do in case of danger.","Compris. Que faisons-nous en cas de danger ?","Compris. Je voudrais une ordonnance.","Compris. L'addition, s'il vous plaît."]},
     {o:["Vous informez le commandant par radio.","You inform the commander by radio."]},
     {y:["Say received, and that you will send a report at the end.","Bien reçu. J'enverrai un rapport à la fin.","Bien reçu. Je mange à la réception.","Bien reçu. Je ne parle pas."]}
   ]},
   { title:"At a checkpoint", setting:"You are stopped at a checkpoint. The soldier speaks French.", turns:[
     {o:["Arrêtez-vous, s'il vous plaît. Présentez vos papiers.","Stop, please. Show your papers."]},
     {y:["Say here are your papers and your mission order.","Voici mes papiers et mon ordre de mission.","Voici mon menu.","Voici mon vaccin."]},
     {o:["Où allez-vous ?","Where are you going?"]},
     {y:["Say you are going to the base for a peacekeeping mission.","Nous allons à la base, pour une mission de maintien de la paix.","Nous allons à la réception.","Nous allons à la banque."]},
     {o:["Combien de véhicules ?","How many vehicles?"]},
     {y:["Say three vehicles, ten soldiers.","Trois véhicules, dix soldats.","Trois nuits, dix cedis.","Un patient, une ordonnance."]},
     {o:["Très bien, vous pouvez passer. Bonne route.","Very good, you may pass. Safe travels."]},
     {y:["Thank them and wish them a good day.","Merci, bonne journée.","Voici l'addition.","Je voudrais faire une réclamation."]}
   ]}
  ]},
{ id:"business", name:"General business", blurb:"Meetings, quotes, contracts and invoices", icon:"briefcase",
  words:[
   ["une réunion","meeting","La réunion commence à neuf heures.","The meeting starts at nine o'clock."],
   ["un client","client","Le client attend notre offre.","The client is waiting for our offer."],
   ["un devis","quote","Je vous envoie un devis aujourd'hui.","I am sending you a quote today."],
   ["une facture","invoice","La facture est payable sous trente jours.","The invoice is payable within thirty days."],
   ["un contrat","contract","Nous signons le contrat demain.","We are signing the contract tomorrow."],
   ["un délai","deadline, lead time","Quel est le délai de livraison ?","What is the delivery lead time?"],
   ["un fournisseur","supplier","Notre fournisseur est à Lomé.","Our supplier is in Lomé."],
   ["un budget","budget","Le budget est limité.","The budget is limited."],
   ["une proposition","proposal","Voici notre proposition.","Here is our proposal."],
   ["négocier","to negotiate","Nous voulons négocier le prix.","We want to negotiate the price."],
   ["un ordre du jour","agenda","L'ordre du jour est dans votre e-mail.","The agenda is in your email."],
   ["un compte rendu","minutes, report","Je rédige le compte rendu.","I am writing the minutes."]
  ],
  plays:[
   { title:"A meeting with a client", setting:"You present an offer to a French-speaking client.", turns:[
     {o:["Bonjour, merci de nous recevoir. Parlons de votre proposition.","Hello, thank you for having us. Let us talk about your proposal."]},
     {y:["Say with pleasure, and here is the agenda of the meeting.","Bonjour, avec plaisir. Voici l'ordre du jour de la réunion.","Bonjour. Voici mon ordonnance.","Bonjour. Votre chambre est prête."]},
     {o:["Quel est le prix, et le délai de livraison ?","What is the price, and the delivery lead time?"]},
     {y:["Say the price is in the quote, and the lead time is two weeks.","Le prix est dans le devis, et le délai est de deux semaines.","Le prix est une réunion.","Le délai est un fournisseur."]},
     {o:["Le budget est limité. Pouvons-nous négocier ?","The budget is limited. Can we negotiate?"]},
     {y:["Say yes, you can discuss the price.","Oui, nous pouvons discuter du prix.","Non, je ne parle pas de budget.","Oui, ouvrons un compte."]},
     {o:["Très bien. Pouvez-vous envoyer le contrat ?","Very good. Can you send the contract?"]},
     {y:["Say of course, you will send it today with the minutes.","Bien sûr, je vous l'envoie aujourd'hui avec le compte rendu.","Bien sûr, je vous l'envoie hier.","Non, le contrat est à l'hôtel."]}
   ]},
   { title:"Chasing an invoice", setting:"You phone a supplier about a late invoice.", turns:[
     {o:["Allô, ici le service commercial. Je vous écoute.","Hello, this is the sales department. I am listening."]},
     {y:["Say you are calling about invoice number 214.","Bonjour, j'appelle au sujet de la facture numéro 214.","Bonjour, je voudrais une chambre.","Bonjour, le soldat est prêt."]},
     {o:["Un instant... Oui, la facture est en retard.","One moment... Yes, the invoice is late."]},
     {y:["Apologise and say the payment goes out this week.","Je m'excuse. Le paiement part cette semaine.","Je m'excuse. Je suis le client de l'hôtel.","Je m'excuse. Le conteneur est un menu."]},
     {o:["Pouvez-vous confirmer par e-mail ?","Can you confirm by email?"]},
     {y:["Say yes, you will send a confirmation today.","Oui, je vous envoie une confirmation aujourd'hui.","Oui, je signe le bordereau de la chambre.","Non, je ne confirme pas ma réservation."]},
     {o:["Merci. Bonne journée.","Thank you. Have a good day."]},
     {y:["Say thank you, you too, goodbye.","Merci, à vous aussi. Au revoir !","Au revoir, je voudrais un prêt.","Merci, l'addition s'il vous plaît."]}
   ]}
  ]}
];

/* 34 professions. g = the shared word and role-play set it uses (empty = lessons only). kw = extra search words. */
window.PRO_LIST=[
{
"id": "banker",
"name": "Banker or bank teller",
"g": "banking",
"kw": "bank finance money loans"
},
{
"id": "accountant",
"name": "Accountant",
"g": "banking",
"kw": "accounts audit tax finance"
},
{
"id": "insurance-agent",
"name": "Insurance agent",
"g": "banking",
"kw": "insurance claims"
},
{
"id": "freight-forwarder",
"name": "Freight forwarder",
"g": "logistics",
"kw": "shipping cargo transport"
},
{
"id": "driver",
"name": "Driver or haulier",
"g": "logistics",
"kw": "truck transport"
},
{
"id": "hotel-receptionist",
"name": "Hotel receptionist",
"g": "hospitality",
"kw": "front desk guests"
},
{
"id": "chef",
"name": "Chef or restaurant staff",
"g": "hospitality",
"kw": "kitchen cook waiter"
},
{
"id": "tour-guide",
"name": "Tour guide",
"g": "hospitality",
"kw": "tourism travel"
},
{
"id": "flight-attendant",
"name": "Flight attendant",
"g": "hospitality",
"kw": "airline cabin crew"
},
{
"id": "electrician",
"name": "Electrician",
"g": "",
"kw": "electric electrical wiring"
},
{
"id": "electrical-engineer",
"name": "Electrical engineer",
"g": "",
"kw": "electric electrical power engineering"
},
{
"id": "civil-engineer",
"name": "Civil engineer",
"g": "",
"kw": "construction building engineering"
},
{
"id": "mechanical-engineer",
"name": "Mechanical engineer",
"g": "",
"kw": "machines engineering"
},
{
"id": "software-developer",
"name": "Software developer",
"g": "",
"kw": "programmer it tech computer"
},
{
"id": "project-manager",
"name": "Project manager",
"g": "business",
"kw": "management projects"
},
{
"id": "sales-representative",
"name": "Sales representative",
"g": "business",
"kw": "sales selling clients"
},
{
"id": "entrepreneur",
"name": "Entrepreneur or business owner",
"g": "business",
"kw": "business startup"
},
{
"id": "office-administrator",
"name": "Office administrator",
"g": "business",
"kw": "secretary admin reception"
},
{
"id": "journalist",
"name": "Journalist",
"g": "",
"kw": "media reporter news"
},
{
"id": "diplomat",
"name": "Diplomat or public servant",
"g": "",
"kw": "embassy government civil service"
},
{
"id": "mining-oil-worker",
"name": "Mining or oil and gas worker",
"g": "",
"kw": "mining oil gas energy"
},
{
"id": "agribusiness",
"name": "Agribusiness professional",
"g": "",
"kw": "farming agriculture cocoa farm"
},
{
"id": "freelancer",
"name": "Freelancer or self-employed",
"g": "business",
"kw": "independent contractor"
},
{
"id": "hr-officer",
"name": "Human resources officer",
"g": "business",
"kw": "hr recruitment staff"
},
{
"id": "marketing",
"name": "Marketing or communications officer",
"g": "business",
"kw": "advertising pr media"
},
{
"id": "customer-service",
"name": "Customer service agent",
"g": "business",
"kw": "call centre support"
},
{
"id": "procurement",
"name": "Procurement or supply officer",
"g": "logistics",
"kw": "purchasing buyer supply chain"
},
{
"id": "real-estate",
"name": "Real estate agent",
"g": "business",
"kw": "property estate broker"
},
{
"id": "translator",
"name": "Translator or interpreter",
"g": "",
"kw": "languages interpreting"
},
{
"id": "ngo-worker",
"name": "NGO or aid worker",
"g": "",
"kw": "humanitarian charity development"
},
{
"id": "pilot",
"name": "Pilot",
"g": "",
"kw": "aviation airline aircraft"
},
{
"id": "architect",
"name": "Architect",
"g": "",
"kw": "design building"
},
{
"id": "surveyor",
"name": "Surveyor",
"g": "",
"kw": "land survey construction"
},
{
"id": "technician",
"name": "Technician or artisan",
"g": "",
"kw": "mechanic welder plumber repair"
},
{
"id": "medical-professionals",
"name": "Medical professionals",
"g": "health",
"kw": "nurse doctor physician pharmacist pharmacy midwife dentist dental hospital clinic ward health"
},
{
"id": "legal-professionals",
"name": "Legal professionals",
"g": "",
"kw": "lawyer attorney judge magistrate court clerk registrar paralegal notary legal consultant law counsel"
},
{
"id": "consultants-advisors",
"name": "Consultants and advisors",
"g": "business",
"kw": "consultant consulting adviser advisor management business financial investment planner strategy"
},
{
"id": "education-research",
"name": "Education and research",
"g": "",
"kw": "teacher lecturer professor academic researcher scholar school university education science"
},
{
"id": "military-peacekeeping",
"name": "Military and Peacekeeping",
"g": "defence",
"kw": "soldier army navy air force armed forces officer commander peacekeeper peacekeeping united nations mission defence"
},
{
"id": "police-security",
"name": "Police and Security",
"g": "",
"kw": "police officer policeman constable security guard law enforcement"
},
{
"id": "immigration-customs-border",
"name": "Immigration, Customs and Border",
"g": "border",
"kw": "immigration customs border officer passport visa travel documents checkpoint inspection duty port airport"
}
];
window.PRO_OLD={"nurse": "medical-professionals", "doctor": "medical-professionals", "pharmacist": "medical-professionals", "midwife": "medical-professionals", "dentist": "medical-professionals", "lawyer": "legal-professionals", "judge": "legal-professionals", "magistrate": "legal-professionals", "court-clerk": "legal-professionals", "paralegal": "legal-professionals", "legal-consultant": "legal-professionals", "notary": "legal-professionals", "consultant": "consultants-advisors", "management-consultant": "consultants-advisors", "business-advisor": "consultants-advisors", "financial-advisor": "consultants-advisors", "teacher": "education-research", "researcher": "education-research", "immigration-officer": "immigration-customs-border", "police-officer": "police-security", "security-guard": "police-security", "peacekeeper": "military-peacekeeping", "soldier": "military-peacekeeping", "military-professionals": "military-peacekeeping", "customs-officer": "immigration-customs-border"};
window.proOf=function(id){id=(window.PRO_OLD||{})[id]||id;return (window.PRO_LIST||[]).find(function(x){return x.id===id})||null};
window.proGroup=function(id){var p=window.proOf(id),g=p?p.g:id;return g?(window.PRO_DATA||[]).find(function(x){return x.id===g})||null:null};
/* One canonical scenario group resolver shared by the selector, hub and scenario menu. */
window.proScenarioGroup=function(id){
 var p=window.proOf?window.proOf(id):null, key=p?p.id:id;
 var map={
  "medical-professionals":"medical","legal-professionals":"legal",
  "military-peacekeeping":"military","police-security":"police",
  "immigration-customs-border":"border","banker":"banking","accountant":"banking",
  "insurance-agent":"banking","freight-forwarder":"logistics","driver":"logistics",
  "procurement":"logistics","hotel-receptionist":"hospitality","chef":"hospitality",
  "tour-guide":"hospitality","flight-attendant":"hospitality","education-research":"education",
  "electrician":"business","electrical-engineer":"business","civil-engineer":"business",
  "mechanical-engineer":"business","software-developer":"business","journalist":"business",
  "diplomat":"business","mining-oil-worker":"business","agribusiness":"business",
  "translator":"business","ngo-worker":"business","pilot":"business","architect":"business",
  "surveyor":"business","technician":"business","project-manager":"business",
  "sales-representative":"business","entrepreneur":"business","office-administrator":"business",
  "freelancer":"business","hr-officer":"business","marketing":"business",
  "customer-service":"business","real-estate":"business","consultants-advisors":"business"
 };
 if(map[key])return map[key];
 var group=p&&p.g;
 return ({health:"medical",defence:"military"})[group]||group||"business";
};
window.PRO_CURRICULUM={
 A0:[{pro:1},{pro:2},{pro:3},{pro:4},{pro:5},{pro:6},{pro:7},{pro:8},{pro:9},{pro:10},{pro:11},{pro:12},{pro:13},{pro:14},{pro:15},{pro:16},{pro:17},{pro:18},{pro:19},{pro:20},{pro:21},{pro:22},{pro:23},{pro:24},{pro:25},{pro:26},{pro:27},{pro:28},{pro:29},{pro:30},{pro:31},{pro:32},{pro:33},{pro:34},{pro:35},{pro:36},{pro:37},{pro:38},{pro:39},{pro:40},{pro:41},{pro:42},{pro:43},{pro:44},{pro:45},{pro:46},{pro:47},{pro:48},{pro:49},{pro:50},{pro:51},{pro:52},{pro:53},{pro:54},{pro:55},{pro:56},{pro:57},{pro:58},{pro:59},{pro:60},{pro:61},{pro:62},{pro:63},{pro:64},{pro:65},{pro:66},{pro:67},{pro:68},{pro:69},{pro:70},{pro:71},{pro:72},{pro:73},{pro:74},{pro:75},{pro:76},{pro:77},{pro:78},{pro:79},{pro:80},{pro:81},{pro:82},{pro:83},{pro:84},{pro:85},{pro:86},{pro:87},{pro:88},{pro:89},{pro:90},{pro:91},{pro:92},{pro:93},{pro:94},{pro:95},{pro:96},{pro:97},{pro:98},{pro:99},{pro:100}],
 A1:[{pro:1,lv:'A1'},{pro:2,lv:'A1'},{pro:3,lv:'A1'},{pro:4,lv:'A1'},{pro:5,lv:'A1'},{pro:6,lv:'A1'},{pro:7,lv:'A1'},{pro:8,lv:'A1'},{pro:9,lv:'A1'},{pro:10,lv:'A1'},{pro:11,lv:'A1'},{pro:12,lv:'A1'},{pro:13,lv:'A1'},{pro:14,lv:'A1'},{pro:15,lv:'A1'},{pro:16,lv:'A1'},{pro:17,lv:'A1'},{pro:18,lv:'A1'},{pro:19,lv:'A1'},{pro:20,lv:'A1'},{pro:21,lv:'A1'},{pro:22,lv:'A1'},{pro:23,lv:'A1'},{pro:24,lv:'A1'},{pro:25,lv:'A1'},{pro:26,lv:'A1'},{pro:27,lv:'A1'},{pro:28,lv:'A1'},{pro:29,lv:'A1'},{pro:30,lv:'A1'},{pro:31,lv:'A1'},{pro:32,lv:'A1'},{pro:33,lv:'A1'},{pro:34,lv:'A1'},{pro:35,lv:'A1'},{pro:36,lv:'A1'},{pro:37,lv:'A1'},{pro:38,lv:'A1'},{pro:39,lv:'A1'},{pro:40,lv:'A1'},{pro:41,lv:'A1'},{pro:42,lv:'A1'},{pro:43,lv:'A1'},{pro:44,lv:'A1'},{pro:45,lv:'A1'},{pro:46,lv:'A1'},{pro:47,lv:'A1'},{pro:48,lv:'A1'},{pro:49,lv:'A1'},{pro:50,lv:'A1'},{pro:51,lv:'A1'},{pro:52,lv:'A1'},{pro:53,lv:'A1'},{pro:54,lv:'A1'},{pro:55,lv:'A1'},{pro:56,lv:'A1'},{pro:57,lv:'A1'},{pro:58,lv:'A1'},{pro:59,lv:'A1'},{pro:60,lv:'A1'},{pro:61,lv:'A1'},{pro:62,lv:'A1'},{pro:63,lv:'A1'},{pro:64,lv:'A1'},{pro:65,lv:'A1'},{pro:66,lv:'A1'},{pro:67,lv:'A1'},{pro:68,lv:'A1'},{pro:69,lv:'A1'},{pro:70,lv:'A1'},{pro:71,lv:'A1'},{pro:72,lv:'A1'},{pro:73,lv:'A1'},{pro:74,lv:'A1'},{pro:75,lv:'A1'},{pro:76,lv:'A1'},{pro:77,lv:'A1'},{pro:78,lv:'A1'},{pro:79,lv:'A1'},{pro:80,lv:'A1'},{pro:81,lv:'A1'},{pro:82,lv:'A1'},{pro:83,lv:'A1'},{pro:84,lv:'A1'},{pro:85,lv:'A1'},{pro:86,lv:'A1'},{pro:87,lv:'A1'},{pro:88,lv:'A1'},{pro:89,lv:'A1'},{pro:90,lv:'A1'},{pro:91,lv:'A1'},{pro:92,lv:'A1'},{pro:93,lv:'A1'},{pro:94,lv:'A1'},{pro:95,lv:'A1'},{pro:96,lv:'A1'},{pro:97,lv:'A1'},{pro:98,lv:'A1'},{pro:99,lv:'A1'},{pro:100,lv:'A1'},{r:[1]},{r:[2]},{r:[5]},{r:[6]},{p:2},{p:1},{p:3},{p:4},{p:5}],
 A2:[{pro:1,lv:'A2'},{pro:2,lv:'A2'},{pro:3,lv:'A2'},{pro:4,lv:'A2'},{pro:5,lv:'A2'},{pro:6,lv:'A2'},{pro:7,lv:'A2'},{r:[1]},{r:[2]},{r:[3]},{r:[4]},{r:[5]},{r:[6]},{r:[7]},{r:[8]},{p:2},{p:1},{p:3},{p:4},{p:5}],
 B1:[{pro:1,lv:'B1'},{pro:2,lv:'B1'},{pro:3,lv:'B1'},{pro:4,lv:'B1'},{pro:5,lv:'B1'},{pro:6,lv:'B1'},{pro:7,lv:'B1'},{r:[1]},{p:2},{p:1},{p:3},{p:4},{p:5}],
 B2:[{pro:1,lv:'B2'},{pro:2,lv:'B2'},{pro:3,lv:'B2'},{pro:4,lv:'B2'},{pro:5,lv:'B2'},{pro:6,lv:'B2'},{pro:7,lv:'B2'},{r:[1]},{p:2},{p:1},{p:3},{p:4},{p:5}],
 C1:[{pro:1,lv:'C1'},{pro:2,lv:'C1'},{pro:3,lv:'C1'},{pro:4,lv:'C1'},{pro:5,lv:'C1'},{pro:6,lv:'C1'},{pro:7,lv:'C1'},{r:[1]},{p:2},{p:1},{p:3},{p:4},{p:5}],
 C2:[{pro:1,lv:'C2'},{pro:2,lv:'C2'},{pro:3,lv:'C2'},{pro:4,lv:'C2'},{pro:5,lv:'C2'},{pro:6,lv:'C2'},{pro:7,lv:'C2'},{p:2},{p:1},{p:3},{p:4},{p:5}]
};

window.PRO_DATA.push({"id": "border", "name": "Immigration, Customs and Border", "blurb": "Passports, visas, declarations, inspections and duties", "icon": "shield", "words": [["un passeport", "passport", "Voici mon passeport.", "Here is my passport."], ["un visa", "visa", "Avez-vous un visa ?", "Do you have a visa?"], ["la frontière", "border", "La frontière ferme à minuit.", "The border closes at midnight."], ["la douane", "customs", "La douane est à droite.", "Customs is on the right."], ["les droits de douane", "customs duty", "Vous devez payer les droits de douane.", "You must pay the customs duty."], ["une déclaration", "declaration", "Remplissez la déclaration, s'il vous plaît.", "Please fill in the declaration."], ["une inspection", "inspection", "Nous faisons une inspection des bagages.", "We are carrying out a baggage inspection."], ["un permis de séjour", "residence permit", "Son permis de séjour est valide.", "His residence permit is valid."], ["un voyageur", "traveller", "Le voyageur attend au guichet.", "The traveller is waiting at the desk."], ["les marchandises", "goods", "Les marchandises sont dans le camion.", "The goods are in the truck."], ["interdit", "forbidden", "Ce produit est interdit.", "This product is forbidden."], ["le contrôle", "check, control", "Le contrôle des passeports est à gauche.", "Passport control is on the left."]], "plays": [{"title": "Passport control", "setting": "You are the officer at passport control. A traveller arrives at your desk.", "turns": [{"o": ["Bonjour. Voici mon passeport.", "Hello. Here is my passport."]}, {"y": ["Say good morning and ask the purpose of the trip.", "Bonjour. Quel est le motif de votre voyage ?", "Bonjour. Où est la gare ?", "Merci, je ne travaille pas ici."]}, {"o": ["Je viens pour affaires. Je reste une semaine.", "I am here on business. I am staying a week."]}, {"y": ["Ask where they will stay.", "Où allez-vous loger pendant votre séjour ?", "Quel est votre plat préféré ?", "Je voudrais un visa, s'il vous plaît."]}, {"o": ["À l'hôtel Atlantique, à Accra.", "At the Atlantique hotel in Accra."]}, {"y": ["Say it is all in order and wish them a good stay.", "Merci, c'est en ordre. Bon séjour !", "Merci, vous devez attendre un an.", "Merci, votre passeport est interdit."]}]}, {"title": "Customs declaration", "setting": "You are a customs officer. A traveller arrives with luggage.", "turns": [{"o": ["Bonjour. J'ai deux valises.", "Hello. I have two suitcases."]}, {"y": ["Ask if they have anything to declare.", "Avez-vous quelque chose à déclarer ?", "Où est votre voiture ?", "Je voudrais déclarer mes impôts."]}, {"o": ["Oui, j'ai des produits pour mon magasin.", "Yes, I have products for my shop."]}, {"y": ["Ask to see the goods and the invoice.", "Montrez-moi les marchandises et la facture, s'il vous plaît.", "Donnez-moi votre passeport, merci.", "Les marchandises sont interdites, au revoir."]}, {"o": ["Voici la facture.", "Here is the invoice."]}, {"y": ["Explain that customs duty must be paid.", "Vous devez payer les droits de douane.", "Vous devez payer le taxi.", "Vous n'avez pas de valise."]}]}]});


/* A0 lessons 7-14 open only when their audio has been recorded and deployed (steps.json exists). Until then the hub shows them as "Coming soon". */
window.PRO_READY=window.PRO_READY||{};
window.proReadyFilter=function(list){return (list||[]).map(function(e){if(e&&e.lv)return window.PRO_READY[e.lv.toLowerCase()+'-'+e.pro]?e:{ph:1};return (e&&e.pro>6&&!window.PRO_READY[e.pro])?{ph:1}:e;});};
(function(){
 function fire(){try{window.dispatchEvent(new Event('pro-ready'));}catch(e){}}
 function apply(j){Object.keys(j).forEach(function(lv){(j[lv]||[]).forEach(function(k){window.PRO_READY[lv==='a0'?k:lv+'-'+k]=1;});});}
 function fallback(){var left=63,n;function done(){left--;if(left<=0)fire();}
  for(n=1;n<=20;n++)(function(k){fetch('/assets/audio/professional/a1-l'+k+'/steps.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.steps&&j.steps.length)window.PRO_READY['a1-'+k]=1;}).catch(function(){}).then(done);})(n);
  ['a2','b1','b2','c1','c2'].forEach(function(lv){for(n=1;n<=5;n++)(function(k){fetch('/assets/audio/professional/'+lv+'-l'+k+'/steps.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.steps&&j.steps.length)window.PRO_READY[lv+'-'+k]=1;}).catch(function(){}).then(done);})(n);});
  for(n=7;n<=24;n++)(function(k){fetch('/assets/audio/professional/a0-l'+k+'/steps.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&j.steps&&j.steps.length)window.PRO_READY[k]=1;}).catch(function(){}).then(done);})(n);}
 fetch('/assets/audio/professional/ready-index.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j&&(j.a0||j.a1||j.a2)){apply(j);fire();}else fallback();}).catch(fallback);
})();
