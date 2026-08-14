export interface Verse {
  id: number;
  hindi: string;
  telugu:string;
  transliteration: string;
  meaning: string;
}

export const openingDohas: Verse[] = [
  {
    id: 1,
    hindi: "श्रीगुरु चरन सरोज रज, निज मन मुकुर सुधारि।\nबरनऊँ रघुवर बिमल जसु, जो दायक फल चारि॥",
    telugu:"శ్రీ గురు చరణ సరోజ రజ నిజ మను ముకురు సుధారి ।బరణౌ రఘువర బిమల జసు జో దాయక ఫల చారి ॥",
    transliteration: "Śrī-guru caraṇa saroja raja, nija manu mukura sudhāri |\nBaranauṁ raghubara bimala jasu, jo dāyaka phala cāri ||",
    meaning: "Having polished the mirror of my heart with the dust of my Guru’s lotus feet, I sing the pure glory of Lord Rama, which bestows the four fruits of life (Righteousness, Wealth, Desire, and Liberation)."
  },
  {
    id: 2,
    hindi: "बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।\nबल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥",
    telugu:"బుద్ధిహీన తనుజానికే సుమిరౌ పవన కుమార ।బల బుద్ధి విద్యా దేహు మోహిహరహు కలేశ బికార ॥",
    transliteration: "Buddhihīna tanu jānike, sumirauṁ pavana-kumāra |\nBala buddhi bidyā dehu mohiṁ, harahu kalesa bikāra ||",
    meaning: "Knowing myself to be lacking in wisdom, I remember the Son of the Wind (Hanuman). Grant me strength, wisdom, and knowledge, and remove my sorrows and shortcomings."
  }
];

export const closingDoha: Verse = {
  id: 1,
  hindi: "पवनतनय संकट हरन, मंगल मूरति रूप।\nराम लखन सीता सहित, हृदय बसहु सुरभूप॥",
  telugu:"పవనతనయ సంకట హరణ, మంగళ మూర్తి రూప ।\nరామ లఖన సీతా సహిత్, హృదయ బసహు సురభూప ॥",
  transliteration: "Pavanatanaya saṁkaṭa harana, maṁgala mūrati rūpa |\nRāma lakhana sītā sahita, hṛdaya basahu surabhūpa ||",
  meaning: "O Son of the Wind, destroyer of difficulties, embodiment of auspiciousness. Along with Lord Rama, Lakshmana, and Mother Sita, please reside in my heart, O King of Gods."
};

export const chaupais: Verse[] = [
  {
    id: 1,
    hindi: "जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥",
    telugu:"జయ హనుమాన జ్ఞాన గుణ సాగర । జయ కపీశ తిహుం లోక ఉజాగర ॥",
    transliteration: "Jai Hanumāna jñāna guna sāgara | Jai Kapīsa tihuṁ loka ujāgara ||",
    meaning: "Victory to Lord Hanuman, the ocean of wisdom and virtue! Victory to the Lord of Monkeys, who illuminates the three worlds!"
  },
  {
    id: 2,
    hindi: "राम दूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥",
    telugu:"రామదూత అతులిత బల ధామా ।అంజని పుత్ర పవనసుత నామా ॥",
    transliteration: "Rāma dūta atulita bala dhāmā | Aṁjani-putra pavanasuta nāmā ||",
    meaning: "You are the messenger of Lord Rama, of immeasurable strength, known as Anjana's son and the Son of the Wind."
  },
  {
    id: 3,
    hindi: "महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥",
    telugu:"మహాబీర బిక్రమ బజరంగీ ।కుమతి నివార సుమతి కే సంగీ ॥",
    transliteration: "Mahābīra bikrama bajarangī | Kumati nivāra sumati ke saṅgī ||",
    meaning: "O mighty hero, courageous and strong, remover of negative thoughts and companion of wisdom."
  },
  {
    id: 4,
    hindi: "कंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥",
    telugu:"కంచన బరణ బిరాజ సుబేసా ।కానన కుండల కుంచిత కేసా ॥",
    transliteration: "Kaṁcana barana birāja subesā | Kānana kuṁdala kuṁcita kesā ||",
    meaning: "Of golden complexion and beautifully dressed, wearing ear ornaments and having curly hair."
  },
  {
    id: 5,
    hindi: "हाथ बज्र औ ध्वजा बिराजै। काँधे मूँज जनेऊ साजै॥",
    telugu:"హాథ వజ్ర ఔ ధ్వజా బిరాజై ।కాంధే మూంజ జనేఊ సాజై ॥",
    transliteration: "Hātha bajra au dhvajā birājai | Kāṁdhe mūṁja janeū sājai ||",
    meaning: "In your hands shine a thunderbolt and a flag, while a sacred thread of Munja grass adorns your shoulder."
  },
  {
    id: 6,
    hindi: "शंकर सुवन केसरीनंदन। तेज प्रताप महा जग बंदन॥",
    telugu:"శంకర సువన కేసరీ నందన ।తేజ ప్రతాప మహా జగ వందన ॥",
    transliteration: "Śaṁkara suvana kesarīnandana | Teja pratāpa mahā jaga baṁdana ||",
    meaning: "An incarnation of Shiva and the son of Kesari, your radiant glory is worshipped by the entire world."
  },
  {
    id: 7,
    hindi: "बिद्यावान गुनी अति चातुर। राम काज करिबे को आतुर॥",
    telugu:"విద్యావాన గుణీ అతి చాతుర ।రామ కాజ కరిబే కో ఆతుర ॥",
    transliteration: "Bidyāvāna gunī ati cātura | Rāma kāja karibe ko ātura ||",
    meaning: "You are highly learned, virtuous, and wise, always eager to perform Lord Rama's tasks."
  },
  {
    id: 8,
    hindi: "प्रभु चरित्र सुनिबे को रसिया। राम लखन सीता मन बसिया॥",
    telugu:"ప్రభు చరిత్ర సునిబే కో రసియా ।రామ లఖన సీతా మన బసియా ॥",
    transliteration: "Prabhu caritra sunibe ko rasiyā | Rāma lakhana sītā mana basiyā ||",
    meaning: "You delight in listening to the stories of the Lord. Rama, Lakshmana, and Sita reside in your heart."
  },
  {
    id: 9,
    hindi: "सूक्ष्म रूप धरि सियहिं दिखावा। बिकट रूप धरि लंक जरावा॥",
    telugu:"సూక్ష్మ రూప ధరియ సియహిం దిఖావా ।బికట రూప ధరియ లంక జరావా ॥",
    transliteration: "Sūkṣma rūpa dhari siyahin̐ dikhāvā | Bikaṭa rūpa dhari laṁka jarāvā ||",
    meaning: "Assuming a tiny form, you showed yourself to Sita. Assuming a terrifying form, you burnt the city of Lanka."
  },
  {
    id: 10,
    hindi: "भीम रूप धरि असुर सँहारे। रामचंद्र के काज सवाँरे॥",
    telugu:"భీమ రూప ధరియ అసుర సంహారే ।రామచంద్ర కే కాజ సంవారే ॥",
    transliteration: "Bhīma rūpa dhari asura saṁhāre | Rāmacandra ke kāja savāṁre ||",
    meaning: "Assuming a massive form, you destroyed the demons and fulfilled Lord Rama's tasks."
  },
  {
    id: 11,
    hindi: "लाय सजीवन लखन जियाये। श्रीरघुबीर हरषि उर लाये॥",
    telugu:"లాయ సజీవన లఖన జియాయే ।శ్రీ రఘుబీర హరషి ఉర లాయే ॥",
    transliteration: "Lāya sajīvana lakhana jiyāye | Śrīraghubīra haraṣi ura lāye ||",
    meaning: "You brought the Sanjivani herb and revived Lakshmana. Lord Rama embraced you with joy."
  },
  {
    id: 12,
    hindi: "रघुपति कीन्ही बहुत बड़ाई। तुम मम प्रिय भरतहि सम भाई॥",
    telugu:"రఘుపతి కీన్హీ బహుత బడాయీ ।తుమ మమ ప్రియ భరతహి సమ భాయీ ॥",
    transliteration: "Raghupati kīnhī bahuta baṛāī | Tuma mama priya bharatahi sama bhāī ||",
    meaning: "Lord Rama praised you highly, saying: 'You are as dear to me as my brother Bharata.'"
  },
  {
    id: 13,
    hindi: "सहस बदन तुम्हरो जस गावैं। अस कहि श्रीपति कंठ लगावैं॥",
    telugu:"సహస బదన తుమ్హరో జస గావైం ।అస కహి శ్రీపతి కంఠ లగావైం ॥",
    transliteration: "Sahasa badana tumharo jasa gāvaiṁ | Asa kahi śrīpati kaṁṭha lagāvaiṁ ||",
    meaning: "'May the thousand-mouthed serpent sing your glory,' saying this, Lord Rama embraced you."
  },
  {
    id: 14,
    hindi: "सनकादिक ब्रह्मादि मुनीसा। नारद सारद सहित अहीसा॥",
    telugu:"సనకాదిక బ్రహ్మాది మునీసా ।నారద సారద సహిత అహీసా ॥",
    transliteration: "Sanakādika brahmādi munīsā | Nārada sārada sahita ahīsā ||",
    meaning: "Sages like Sanaka, Lord Brahma, Narada, Goddess Saraswati, and the King of Serpents sing your praises."
  },
  {
    id: 15,
    hindi: "यम कुबेर दिक्पाल जहाँ ते। कबि कोबिद कहि सके कहाँ ते॥",
    telugu:"జమ కుబేర దిగపాల జహాం తే ।కవి కోవిద కహి సకే కహాం తే ॥",
    transliteration: "Yama kubera dikpāla jahām̐ te | Kabi kobida kahi sake kahām̐ te ||",
    meaning: "Yama, Kubera, and the guardians of directions, poets and scholars alike, cannot describe your glory fully."
  },
  {
    id: 16,
    hindi: "तुम उपकार सुग्रीवहिं कीन्हा। राम मिलाय राज पद दीन्हा॥",
    telugu:"తుమ ఉపకార సుగ్రీవహిం కీన్హా ।రామ మిలాయ రాజ పద దీన్హా ॥",
    transliteration: "Tuma upakāra sugrīvahin̐ kīnhā | Rāma milāya rāja pada dīnhā ||",
    meaning: "You helped Sugriva by introducing him to Rama, securing his royal throne for him."
  },
  {
    id: 17,
    hindi: "तुम्हरो मंत्र बिभीषन माना। लंकेस्वर भए सब जग जाना॥",
    telugu:"తుమ్హరో మంత్ర బిభీషణ మానా ।లంకేశ్వర భయే సబ జగ జానా ॥",
    transliteration: "Tumharo maṁtra bibhīṣana mānā | Laṁkesvara bhae saba jaga jānā ||",
    meaning: "Vibhishana followed your advice, and the entire world knows he became the King of Lanka."
  },
  {
    id: 18,
    hindi: "जुग सहस्र जोजन पर भानू। लील्यो ताहि मधुर फल जानू॥",
    telugu:"జుగ సహస్ర యోజన పర భానూ ।లీల్యో తాహి మధుర ఫల జానూ ॥",
    transliteration: "Juga sahasra jojana para bhānū | Līlyo tāhi madhura phala jānū ||",
    meaning: "You swallowed the Sun, situated thousands of miles away, thinking it to be a sweet fruit."
  },
  {
    id: 19,
    hindi: "प्रभु मुद्रिका मेलि मुख माहीं। जलधि लाँघि गये अचरज नाहीं॥",
    telugu:"ప్రభు ముద్రికా మేలి ముఖ మాహీం ।జలధి లాంఘి గయే అచరజ నాహీం ॥",
    transliteration: "Prabhu mudrikā meli mukha māhīṁ | Jaladhi lāṁghi gaye acaraja nāhīṁ ||",
    meaning: "Placing Lord Rama's ring in your mouth, you leapt across the ocean—no wonder it was easy for you."
  },
  {
    id: 20,
    hindi: "दुर्गम काज जगत के जेते। सुगम अनुग्रह तुम्हरे तेते॥",
    telugu:"దుర్గమ కాజ జగత కే జేతే ।సుగమ అనుగ్రహ తుమ్హరే తేతే ॥",
    transliteration: "Durgama kāja jagata ke jete | Sugama anugraha tumhare tete ||",
    meaning: "All difficult tasks in this world become easy by your grace."
  },
  {
    id: 21,
    hindi: "राम दुआरे तुम रखवारे। होत न आज्ञा बिनु पैसारे॥",
    telugu:"రామ దుఆరే తుమ రఖవారే ।హోత న ఆజ్ఞా బిను పైసారే ॥",
    transliteration: "Rāma duāre tuma rakhavāre | Hota na ājñā binu paisāre ||",
    meaning: "You guard Lord Rama's gateway. No one can enter without your permission."
  },
  {
    id: 22,
    hindi: "सब सुख लहै तुम्हारी सरना। तुम रक्षक काहू को डर ना॥",
    telugu:"సబ సుఖ లహై తుమ్హారీ సరనా ।తుమ రక్షక కాహూ కో డరనా ॥",
    transliteration: "Saba sukha lahai tumhārī saranā | Tuma rakṣaka kāhū ko ḍara nā ||",
    meaning: "All happiness is found in your shelter. With you as our protector, why should we fear?"
  },
  {
    id: 23,
    hindi: "आपन तेज सम्हारो आपै। तीनों लोक हाँक तें काँपै॥",
    telugu:"ఆపన తేజ సంహారో ఆపై ।తీనోం లోక హాంక తే కాంపై ॥",
    transliteration: "Āpana teja samhāro āpai | Tīnoṁ loka hām̐ka teṁ kāṁpai ||",
    meaning: "When you unleash your power, all three worlds tremble with fear."
  },
  {
    id: 24,
    hindi: "भूत पिसाच निकट नहिं आवै। महाबीर जब नाम सुनावै॥",
    telugu:"భూత పిశాచ నికట నహిం ఆవై ।మహాబీర జబ నామ సునావై ॥",
    transliteration: "Bhūta pisāca nikaṭa nahin̐ āvai | Mahābīra jaba nāma sunāvai ||",
    meaning: "Evil spirits and ghosts dare not come near when one recites your great name."
  },
  {
    id: 25,
    hindi: "नासै रोग हरै सब पीरा। जपत निरंतर हनुमत बीरा॥",
    telugu:"నాసై రోగ హరై సబ పీరా ।జపత నిరంతర హనుమత బీరా ॥",
    transliteration: "Nāsai roga harai saba pīrā | Japata niraṁtara hanumata bīrā ||",
    meaning: "All diseases are cured and all pains vanish through constant chanting of your name."
  },
  {
    id: 26,
    hindi: "संकट तें हनुमान छुड़ावै। मन क्रम बचन ध्यान जो लावै॥",
    telugu:"సంకట తే హనుమాన ఛుడావై ।మన క్రమ బచన ధ్యాన జో లావై ॥",
    transliteration: "Saṁkaṭa teṁ hanumāna chuṛāvai | Mana krama bacana dhyāna jo lāvai ||",
    meaning: "Hanuman delivers from all difficulties those who contemplate him in thought, word, and deed."
  },
  {
    id: 27,
    hindi: "सब पर राम तपस्वी राजा। तिन के काज सकल तुम साजा॥",
    telugu:"సబ పర రామ తపస్వీ రాజా ।తిన కే కాజ సకల తుమ సాజా ॥",
    transliteration: "Saba para rāma tapasvī rājā | Tina ke kāja sakala tuma sājā ||",
    meaning: "Rama is the supreme ascetic King, and you accomplished all his tasks."
  },
  {
    id: 28,
    hindi: "और मनोरथ जो कोई लावै। सोई अमित जीवन फल पावै॥",
    telugu:"ఔర మనోరథ జో కోయి లావై ।సోయి అమిత జీవన ఫల పావై ॥",
    transliteration: "Aura manoratha jo koī lāvai | Soī amita jīvana phala pāvai ||",
    meaning: "Whoever brings a sincere wish to you obtains the eternal fruits of life."
  },
  {
    id: 29,
    hindi: "चारों जुग परताप तुम्हारा। है परसिद्ध जगत उजियारा॥",
    telugu:"చారోం జుగ పరతాప తుమ్హారా ।హై పరసిద్ధ జగత ఉజియారా ॥",
    transliteration: "Cāroṁ juga paratāpa tumhārā | Hai parasiddha jagata ujiyārā ||",
    meaning: "Your glory shines across all four ages, and your light is famous throughout the universe."
  },
  {
    id: 30,
    hindi: "साधु संत के तुम रखवारे। असुर निकंदन राम दुलारे॥",
    telugu:"సాధు సంత కే తుమ రఖవారే ।అసుర నికందన రామ దులారే ॥",
    transliteration: "Sādhu saṁta ke tuma rakhavāre | Asura nikaṁdana rāma dulāre ||",
    meaning: "You are the protector of saints and sages, the destroyer of demons, and the darling of Rama."
  },
  {
    id: 31,
    hindi: "अष्ट सिद्धि नौ निधि के दाता। अस बर दीन जानकी माता॥",
    telugu:"అష్ట సిద్ధి నౌ నిధి కే దాతా ।అస బర దీన జానకీ మాతా ॥",
    transliteration: "Aṣṭa siddhi nau nidhi ke dātā | Asa bara dīna jānakī mātā ||",
    meaning: "You can bestow the eight supernatural powers and the nine treasures, a boon granted by Mother Sita."
  },
  {
    id: 32,
    hindi: "राम रसायन तुम्हरे पासा। सदा रहो रघुपति के दासा॥",
    telugu:"రామ రసాయన తుమ్హరే పాసా ।సదా రహో రఘుపతి కే దాసా ॥",
    transliteration: "Rāma rasāyana tumhare pāsā | Sadā raho raghupati ke dasa ||",
    meaning: "You possess the chemical essence of Rama's devotion. May you forever remain his servant."
  },
  {
    id: 33,
    hindi: "तुम्हरे भजन राम को पावै। जनम जनम के दुख बिसरावै॥",
    telugu:"తుమ్హరే భజన రామ కో పావై ।జన్మ జన్మ కే దుఖ బిసరావై ॥",
    transliteration: "Tumhare bhajana rāma ko pāvai | Janama janama ke dukha bisarāvai ||",
    meaning: "Singing your praise, one reaches Lord Rama and forgets the sorrows of countless lifetimes."
  },
  {
    id: 34,
    hindi: "अंत काल रघुबर पुर जाई। जहाँ जन्म हरि-भक्त कहाई॥",
    telugu:"అంత కాల రఘువర పుర జాయీ ।జహాం జన్మ హరి భక్త కహాయీ ॥",
    transliteration: "Aṁta kāla raghubara pura jāī | Jahām̐ janma hari-bhakta kahāī ||",
    meaning: "At the end of life, one goes to Rama's abode, where they are known as the devotee of the Lord."
  },
  {
    id: 35,
    hindi: "और देवता चित्त न धरई। हनुमत सेइ सर्ब सुख करई॥",
    telugu:"ఔర దేవతా చిత్త న ధరయీ ।హనుమత సేయి సర్వ సుఖ కరయీ ॥",
    transliteration: "Aura devatā citta na dharaī | Hanumata sei sarba sukha karaī ||",
    meaning: "Without contemplating other deities, one finds all happiness in Hanuman's service."
  },
  {
    id: 36,
    hindi: "संकट कटै मिटै सब पीरा। जो सुमिरै हनुमत बलबीरा॥",
    telugu:"సంకట కటై మిటై సబ పీరా ।జో సుమిరై హనుమత బలబీరా ॥",
    transliteration: "Saṁkaṭa kaṭai miṭai saba pīrā | Jo sumirai hanumata balabīrā ||",
    meaning: "All troubles cease and all pains vanish for those who remember the mighty Hanuman."
  },
  {
    id: 37,
    hindi: "जै जै जै हनुमान गोसाईं। कृपा करहु गुरुदेव की नाईं॥",
    telugu:"జై జై జై హనుమాన గోసాయీం ।కృపా కరహు గురుదేవ కీ నాయీం ॥",
    transliteration: "Jai jai jai hanumāna gosāīm̐ | Kṛpā karahu gurudeva kī nāīm̐ ||",
    meaning: "Victory, victory, victory to Lord Hanuman! Bless me in the manner of a divine teacher."
  },
  {
    id: 38,
    hindi: "जो सत बार पाठ कर कोई। छूटहि बंदि महा सुख होई॥",
    telugu:"జో సత బార పాఠ కర కోయీ ।ఛూటహి బంది మహా సుఖ హోయీ ॥",
    transliteration: "Jo sata bāra pāṭha kara koī | Chūṭahi bandi mahā sukha hoī ||",
    meaning: "Whoever recites this Hanuman Chalisa a hundred times will be freed from bondages and attain great joy."
  },
  {
    id: 39,
    hindi: "जो यह पढ़ै हनुमान चालीसा। होय सिद्धि साखी गौरीसा॥",
    telugu:"జో యహ పడై హనుమాన చాలీసా ।హోయ సిద్ధి సాఖీ గౌరీశా ॥",
    transliteration: "Jo yaha paṛhai hanumāna cālīsā | Hoya siddhi sākhī gaurīsā ||",
    meaning: "Whoever reads this Hanuman Chalisa will attain success and spiritual powers, with Lord Shiva as witness."
  },
  {
    id: 40,
    hindi: "तुलसीदास सदा हरि चेरा। कीजै नाथ हृदय महँ डेरा॥",
    telugu:"తులసీదాస సదా హరి చేరా ।కీజై నాథ హృదయ మహ డేరా ॥",
    transliteration: "Tulasīdāsa sadā hari cerā | Kījai nātha hṛdaya maham̐ ḍerā ||",
    meaning: "Tulsidas is forever the servant of the Lord. O Lord, please reside in my heart."
  }
];
