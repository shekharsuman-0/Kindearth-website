/* Grow Mode in English, Hindi and Punjabi: the buttons and labels, the "learn and act" guide,
   the facts and the goals. The wording of the short in-game messages stays in English for now.
   These translations are a first draft and should be read by a native speaker before launch. */
(function () {
  var panel = document.querySelector('.grow-panel');
  if (!panel) return;
  var listeners = [];

  var UI = {
    hi: {
      'Close-up': 'नज़दीक से',
      'Placard': 'तख़्ती',
      'Zoom in': 'ज़ूम बढ़ाएँ',
      'Zoom out': 'ज़ूम घटाएँ',
      'Someone is littering': 'कोई कचरा फैला रहा है',
      'Someone is throwing rubbish into the river': 'कोई नदी में कचरा फेंक रहा है',
      'Someone is shooing a stray away': 'कोई आवारा जानवर को भगा रहा है',
      'A stray is being driven away': 'एक आवारा जानवर को भगाया जा रहा है',
      'A volunteer sets down water for a thirsty stray': 'एक स्वयंसेवक प्यासे आवारा जानवर के लिए पानी रख रहा है',
      'A worker is pruning a street tree too hard': 'एक कर्मचारी सड़क के पेड़ को बहुत बेरहमी से काट रहा है',
      'A street tree is being cut back': 'सड़क के पेड़ की डालियाँ काटी जा रही हैं',
      'A poacher is hunting a wild animal': 'एक शिकारी जंगली जानवर का शिकार कर रहा है',
      'A wild animal is being hunted': 'एक जंगली जानवर का शिकार हो रहा है',
      'A visitor is littering in the forest': 'एक आगंतुक जंगल में कचरा फैला रहा है',
      'A volunteer at work': 'एक स्वयंसेवक काम पर',
      'A bulldozer is clearing the forest': 'एक बुलडोज़र जंगल साफ़ कर रहा है',
      'A digger is tearing up the land': 'एक खुदाई मशीन ज़मीन उधेड़ रही है',
      'A dredger is mining sand from the river': 'एक ड्रेजर नदी से रेत निकाल रहा है',
      'Heavy machinery at work': 'भारी मशीनें काम पर',
      'A timber truck is being loaded with felled logs': 'एक लकड़ी के ट्रक में कटे हुए लट्ठे लादे जा रहे हैं',
      'A sand truck is being filled with sand from the river mine': 'रेत के एक ट्रक में नदी की खदान से रेत भरी जा रही है',
      'A truck is being loaded': 'एक ट्रक लादा जा रहा है',
      'Sewage is pouring into the river from the drains': 'नालों से सीवेज नदी में बह रहा है',
      'Volunteers are holding a placard': 'स्वयंसेवक तख़्ती थामे हैं',
      'The new tree is in. The dry street trees are greening, and the dead one has new leaves.': 'नया पेड़ लग गया। सूखे सड़क के पेड़ हरे हो रहे हैं, और मरे हुए पेड़ में नए पत्ते आ गए हैं।',
      'Town health': 'शहर का स्वास्थ्य',
      'well': 'स्वस्थ',
      'Sick': 'बीमार',
      'Lives lost': 'खोए जीवन',
      'simulated': 'सिमुलेशन',
      'Many residents are ill: coughs from the smoky air, and stomach illness from dirty water. This is what pollution does to people.': 'कई निवासी बीमार हैं: धुएँ वाली हवा से खाँसी, और गंदे पानी से पेट की बीमारी। प्रदूषण लोगों के साथ यही करता है।',
      'A resident has died of an illness made worse by the dirty air and water. Cleaner air and water save lives.': 'एक निवासी की मौत एक ऐसी बीमारी से हुई जो गंदी हवा और पानी से और बिगड़ गई थी। साफ़ हवा और पानी जान बचाते हैं।',
      'A timber truck is being loaded with felled logs, one by one.': 'एक लकड़ी का ट्रक कटे हुए लट्ठों से, एक-एक करके, लादा जा रहा है।',
      'A sand truck is being filled with sand dug from the river, load by load.': 'रेत का एक ट्रक नदी से खोदी गई रेत से, खेप-दर-खेप, भरा जा रहा है।',
      'The trucks are held outside the yards. Nothing is loaded while the volunteers stand there.': 'ट्रक यार्डों के बाहर रुके हैं। जब तक स्वयंसेवक वहाँ खड़े हैं, कुछ नहीं लादा जाता।',
      'Volunteers are standing at the yard gates. The trucks cannot be loaded.': 'स्वयंसेवक यार्ड के फाटकों पर खड़े हैं। ट्रक नहीं लादे जा सकते।',
      'Forest ›': 'जंगल ›',
      '‹ Town': '‹ शहर',
      'Build a shelter': 'आश्रय बनाएँ',
      'Volunteers have built an open shelter on the pavement. A safe, shady place to rest.': 'स्वयंसेवकों ने फुटपाथ पर एक खुला आश्रय बनाया है। आराम के लिए सुरक्षित, छायादार जगह।',
      'The strays learn quickly where it is safe. They come to rest in the shelter, away from the traffic.': 'आवारा जानवर जल्दी सीख जाते हैं कि कहाँ सुरक्षित है। वे ट्रैफ़िक से दूर, आश्रय में आराम करने आते हैं।',
      'There are shelters all along the street now.': 'अब पूरी सड़क पर आश्रय बने हैं।',
      'A stray is resting in the shelter, out of the traffic. Everyone moves more smoothly now.': 'एक आवारा जानवर ट्रैफ़िक से दूर आश्रय में आराम कर रहा है। अब सबकी आवाजाही ज़्यादा सहज है।',
      'A truck waits while a stray crosses. Everyone gets where they are going.': 'एक ट्रक रुका है, एक आवारा जानवर सड़क पार कर रहा है। सब अपनी मंज़िल तक पहुँचेंगे।',
      'A loaded log truck rolls out through the forbidden gate, across the bridge and away.': 'लकड़ी से लदा एक ट्रक वर्जित गेट से निकलकर पुल पार करता हुआ चला गया।',
      'A sand truck leaves the river for the road. Sand is being carried off, load by load.': 'रेत का एक ट्रक नदी से निकलकर सड़क पर जा रहा है। रेत ढोकर ले जाई जा रही है, एक-एक खेप में।',
      'The trucks are held at the gate. Nothing leaves while the volunteers stand there.': 'ट्रक गेट पर रुके हैं। जब तक स्वयंसेवक वहाँ खड़े हैं, कुछ बाहर नहीं जाता।',
      'Volunteers are standing at the gate. The loaded trucks cannot get through.': 'स्वयंसेवक गेट पर खड़े हैं। लदे हुए ट्रक आगे नहीं जा सकते।',
      'Town ›': 'शहर ›',
      '‹ Forest': '‹ जंगल',
      'Town kindness': 'शहर में दया',
      'kind': 'दयालु',
      'Care for the town': 'शहर की देखभाल',
      'Stand up for kindness': 'दया के लिए आवाज़ उठाएँ',
      'Clean the street': 'सड़क साफ़ करें',
      'Care for the strays': 'आवारा जानवरों की देखभाल',
      'Vet camp': 'पशु चिकित्सा शिविर',
      'Put up bins': 'कूड़ेदान लगाएँ',
      'Plant a street tree': 'सड़क किनारे पेड़ लगाएँ',
      'Build a treatment plant': 'सीवेज ट्रीटमेंट प्लांट बनाएँ',
      'Stop dumping in the river': 'नदी में गंदगी डालना रोकें',
      'Stop cruelty to animals': 'जानवरों पर क्रूरता रोकें',
      'Stop harsh pruning': 'पेड़ों की बेरहम छँटाई रोकें',
      'Volunteers at the pipe': 'पाइप पर स्वयंसेवक',
      'Standing with strays': 'आवारा जानवरों के साथ',
      'Protecting trees': 'पेड़ों की रक्षा',
      'The town beside the river. People live here, and what they do reaches the water. Help them be kind.': 'नदी के किनारे का शहर। यहाँ लोग रहते हैं, और वे जो करते हैं वह पानी तक पहुँचता है। उन्हें दयालु बनने में मदद करें।',
      'Back in the forest. The river runs on, and the town is just downstream.': 'जंगल में वापस। नदी बहती रहती है, और शहर बस आगे बहाव की तरफ़ है।',
      'Someone dropped litter on the street.': 'किसी ने सड़क पर कचरा गिरा दिया।',
      'Another wrapper on the pavement. Tap it to clear it.': 'फुटपाथ पर एक और रैपर। उसे हटाने के लिए छुएँ।',
      'Litter on the street ends up in the river when it rains.': 'सड़क का कचरा बारिश में नदी में पहुँच जाता है।',
      'Rubbish tossed over the railing into the river.': 'रेलिंग के पार से कचरा नदी में फेंका गया।',
      'That bottle is now floating downstream.': 'वह बोतल अब बहाव के साथ तैर रही है।',
      'Someone is shooing a stray away. Stand up for them: stray animals feel fear and thirst too.': 'कोई एक आवारा जानवर को भगा रहा है। उनके लिए आवाज़ उठाएँ: आवारा जानवर भी डर और प्यास महसूस करते हैं।',
      'A volunteer set down water. The strays are drinking.': 'एक स्वयंसेवक ने पानी रखा। आवारा जानवर पी रहे हैं।',
      'A crew is cutting a street tree back hard. Trees are shade and clean air for the whole street.': 'एक दल सड़क के पेड़ को बेरहमी से छाँट रहा है। पेड़ पूरी सड़क के लिए छाया और साफ़ हवा हैं।',
      'The crew has put the saws down. The tree will grow back, slowly.': 'दल ने आरे रख दिए। पेड़ धीरे-धीरे फिर बढ़ेगा।',
      'Guides are on the street with placards. People are picking up after themselves.': 'मार्गदर्शक तख़्तियों के साथ सड़क पर हैं। लोग अपना कचरा खुद उठा रहे हैं।',
      'Volunteers are standing at the pipe. The flow is easing while they speak up.': 'स्वयंसेवक पाइप पर खड़े हैं। उनके बोलने पर बहाव कम हो रहा है।',
      'Volunteers are standing with the strays. Nobody is shooing them for now.': 'स्वयंसेवक आवारा जानवरों के साथ खड़े हैं। अभी कोई उन्हें नहीं भगा रहा।',
      'You asked kindly, and they listened. Kindness is catching.': 'आपने प्यार से कहा, और उन्होंने सुना। दया फैलती है।',
      'A volunteer is clearing the street.': 'एक स्वयंसेवक सड़क साफ़ कर रहा है।',
      'Tidy street. The river will thank you.': 'साफ़ सड़क। नदी आपका शुक्रिया अदा करेगी।',
      'The street is clear of litter right now. Keep it that way.': 'अभी सड़क पर कचरा नहीं है। इसे ऐसे ही रखें।',
      'Tap the litter, a stray, a tree, a person or the pipe. Or use the buttons below.': 'कचरे, किसी आवारा जानवर, पेड़, व्यक्ति या पाइप को छुएँ। या नीचे के बटन इस्तेमाल करें।',
      'Engineers are building the treatment plant, one stage at a time.': 'इंजीनियर ट्रीटमेंट प्लांट एक-एक चरण में बना रहे हैं।',
      'The plant is taking shape beside the pipe.': 'पाइप के पास प्लांट आकार ले रहा है।',
      'More tanks, more pipes. Cleaning sewage is slow, careful work.': 'और टंकियाँ, और पाइप। सीवेज साफ़ करना धीमा, सावधानी का काम है।',
      'The treatment plant is finished. The water leaving the pipe is clean now.': 'ट्रीटमेंट प्लांट तैयार है। पाइप से निकलने वाला पानी अब साफ़ है।',
      'A new bin has gone up. A bin in the right place is half the battle.': 'एक नया कूड़ेदान लग गया। सही जगह पर कूड़ेदान आधी जीत है।',
      'Bins make it easy to do the right thing.': 'कूड़ेदान सही काम करना आसान बनाते हैं।',
      'There are bins all along the street now.': 'अब पूरी सड़क पर कूड़ेदान हैं।',
      'A street tree is planted. Shade, cooler air and a home for birds.': 'सड़क किनारे एक पेड़ लगा। छाया, ठंडी हवा और पक्षियों का घर।',
      'A young tree on the pavement. Keep it watered.': 'फुटपाथ पर एक नन्हा पेड़। उसे पानी देते रहें।',
      'The street is lined with trees now. Keep them watered and let them grow.': 'अब सड़क पेड़ों से सजी है। उन्हें पानी दें और बढ़ने दें।',
      'A vet camp has opened: vaccines, sterilisation and a check-up for the strays, and a collar to show they are looked after.': 'पशु चिकित्सा शिविर खुला: आवारा जानवरों के लिए टीके, नसबंदी और जाँच, और यह दिखाने के लिए एक पट्टा कि उनकी देखभाल हो रही है।',
      'The strays now have a water point of their own, and they use it.': 'आवारा जानवरों के पास अब अपना पानी का ठिकाना है, और वे उसका उपयोग करते हैं।',
      'A stray looks thirsty, especially in the heat. Tap it, or use Care for the strays.': 'एक आवारा जानवर प्यासा लग रहा है, ख़ासकर गर्मी में। उसे छुएँ, या आवारा जानवरों की देखभाल दबाएँ।',
      'A cow is nosing through plastic. Litter on the street is a danger to the animals, too.': 'एक गाय प्लास्टिक में मुँह मार रही है। सड़क का कचरा जानवरों के लिए भी ख़तरा है।',
      'Trees need shade, water and a gentle hand.': 'पेड़ों को छाया, पानी और कोमल हाथ चाहिए।',
      'Back to KindEarth': 'KindEarth पर वापस', 'Grow Mode': 'ग्रो मोड', 'Learn & act': 'सीखें और करें', 'More': 'और', 'Day / night': 'दिन / रात', 'Sound': 'आवाज़',
      'Lighter animation': 'हल्का एनिमेशन', 'Save a picture': 'तस्वीर सहेजें', 'Language': 'भाषा', 'Start over': 'फिर से शुरू करें', 'Forest': 'जंगल', 'River': 'नदी', 'Air': 'हवा',
      'healthy': 'स्वस्थ', 'clean': 'साफ़', 'fresh': 'ताज़ा', 'Care for nature': 'प्रकृति की देखभाल', 'Stand up for nature': 'प्रकृति के लिए आवाज़ उठाएँ',
      'Plant a tree': 'पेड़ लगाएँ', 'Clean the river': 'नदी साफ़ करें', 'Clean the land': 'ज़मीन साफ़ करें', 'Put out the fire': 'आग बुझाएँ', 'Stop the bulldozers': 'बुलडोज़र रोकें',
      'Stop sand mining': 'रेत खनन रोकें', 'Stop the poachers': 'शिकारियों को रोकें', 'Stop littering': 'कचरा फैलाना रोकें', 'Protest on': 'विरोध जारी', 'Patrol on': 'गश्त जारी',
      'Guides on': 'मार्गदर्शक तैनात', 'Spring': 'वसंत', 'Summer': 'गर्मी', 'Monsoon': 'मानसून', 'Autumn': 'पतझड़', 'Winter': 'सर्दी', 'Season': 'मौसम', 'held': 'रुका हुआ', 'Show me another': 'एक और दिखाएँ',
      'This week, do one real thing': 'इस हफ़्ते एक असली काम करें', 'Close': 'बंद करें', 'Why it matters': 'यह क्यों ज़रूरी है', 'What you can do': 'आप क्या कर सकते हैं',
      'Who to approach': 'किससे संपर्क करें', 'Why it matters, and how to help for real': 'यह क्यों ज़रूरी है, और असल में कैसे मदद करें', 'Did you know?': 'क्या आप जानते हैं?',
      'Goal': 'लक्ष्य', 'Goal complete': 'लक्ष्य पूरा', 'All goals complete. Keep caring for it.': 'सारे लक्ष्य पूरे हुए। देखभाल जारी रखें।',
      'The forest is badly hurt. Felled trees mean bare soil, no shade and nowhere for animals to live. Plant trees, keep machines away and pick up litter.': 'जंगल बुरी तरह घायल है। कटे पेड़ों का मतलब है नंगी मिट्टी, कोई छाया नहीं और जानवरों के रहने की जगह नहीं। पेड़ लगाएँ, मशीनों को दूर रखें और कचरा उठाएँ।',
      'The forest is recovering. Trees hold the soil, give shade and shelter animals. It needs care every day, especially in a dry summer.': 'जंगल ठीक हो रहा है। पेड़ मिट्टी को थामते हैं, छाया देते हैं और जानवरों को आसरा देते हैं। उसे हर दिन देखभाल चाहिए, ख़ासकर सूखी गर्मी में।',
      'A healthy forest. Keep guarding it from fire, felling, poachers and litter.': 'एक स्वस्थ जंगल। इसे आग, कटाई, शिकारियों और कचरे से बचाते रहें।',
      'The river is dirty from litter, mud washed off bare hills, and sand mining. Clean it, plant trees on the slopes and stop the dredgers.': 'नदी कचरे, नंगी पहाड़ियों से बहकर आई मिट्टी और रेत खनन से गंदी है। उसे साफ़ करें, ढलानों पर पेड़ लगाएँ और ड्रेजर रोकें।',
      'The river is clearing. Fish and frogs return as the water gets cleaner. Keep the litter out and the banks calm.': 'नदी साफ़ हो रही है। पानी साफ़ होने पर मछलियाँ और मेंढक लौटते हैं। कचरा बाहर रखें और किनारों को शांत रखें।',
      'A clean river. It stays clean only while people look after it.': 'एक साफ़ नदी। वह तभी तक साफ़ रहती है जब तक लोग उसकी देखभाल करते हैं।',
      'The air is smoky and dusty. It gets cleaner as trees grow and the land and river are cared for.': 'हवा में धुआँ और धूल है। जैसे-जैसे पेड़ बढ़ते हैं और ज़मीन और नदी की देखभाल होती है, वह साफ़ होती जाती है।',
      'The air is getting fresher. Trees catch dust and cool the air, and clean water means less smoke and dust.': 'हवा ताज़ा हो रही है। पेड़ धूल रोकते हैं और हवा को ठंडा करते हैं।',
      'Fresh air. Healthy forests and rivers do this for everyone, all the time.': 'ताज़ा हवा। स्वस्थ जंगल और नदियाँ यह सबके लिए, हमेशा करते हैं।'
    },
    pa: {
      'Close-up': 'ਨੇੜਿਓਂ',
      'Placard': 'ਤਖ਼ਤੀ',
      'Zoom in': 'ਜ਼ੂਮ ਵਧਾਓ',
      'Zoom out': 'ਜ਼ੂਮ ਘਟਾਓ',
      'Someone is littering': 'ਕੋਈ ਕੂੜਾ ਫੈਲਾ ਰਿਹਾ ਹੈ',
      'Someone is throwing rubbish into the river': 'ਕੋਈ ਦਰਿਆ ਵਿੱਚ ਕੂੜਾ ਸੁੱਟ ਰਿਹਾ ਹੈ',
      'Someone is shooing a stray away': 'ਕੋਈ ਆਵਾਰਾ ਜਾਨਵਰ ਨੂੰ ਭਜਾ ਰਿਹਾ ਹੈ',
      'A stray is being driven away': 'ਇੱਕ ਆਵਾਰਾ ਜਾਨਵਰ ਨੂੰ ਭਜਾਇਆ ਜਾ ਰਿਹਾ ਹੈ',
      'A volunteer sets down water for a thirsty stray': 'ਇੱਕ ਵਲੰਟੀਅਰ ਪਿਆਸੇ ਆਵਾਰਾ ਜਾਨਵਰ ਲਈ ਪਾਣੀ ਰੱਖ ਰਿਹਾ ਹੈ',
      'A worker is pruning a street tree too hard': 'ਇੱਕ ਕਰਮਚਾਰੀ ਸੜਕ ਦੇ ਰੁੱਖ ਨੂੰ ਬਹੁਤ ਬੇਰਹਿਮੀ ਨਾਲ ਕੱਟ ਰਿਹਾ ਹੈ',
      'A street tree is being cut back': 'ਸੜਕ ਦੇ ਰੁੱਖ ਦੀਆਂ ਟਹਿਣੀਆਂ ਵੱਢੀਆਂ ਜਾ ਰਹੀਆਂ ਹਨ',
      'A poacher is hunting a wild animal': 'ਇੱਕ ਸ਼ਿਕਾਰੀ ਜੰਗਲੀ ਜਾਨਵਰ ਦਾ ਸ਼ਿਕਾਰ ਕਰ ਰਿਹਾ ਹੈ',
      'A wild animal is being hunted': 'ਇੱਕ ਜੰਗਲੀ ਜਾਨਵਰ ਦਾ ਸ਼ਿਕਾਰ ਹੋ ਰਿਹਾ ਹੈ',
      'A visitor is littering in the forest': 'ਇੱਕ ਮਹਿਮਾਨ ਜੰਗਲ ਵਿੱਚ ਕੂੜਾ ਫੈਲਾ ਰਿਹਾ ਹੈ',
      'A volunteer at work': 'ਇੱਕ ਵਲੰਟੀਅਰ ਕੰਮ ਉੱਤੇ',
      'A bulldozer is clearing the forest': 'ਇੱਕ ਬੁਲਡੋਜ਼ਰ ਜੰਗਲ ਸਾਫ਼ ਕਰ ਰਿਹਾ ਹੈ',
      'A digger is tearing up the land': 'ਇੱਕ ਖੁਦਾਈ ਮਸ਼ੀਨ ਜ਼ਮੀਨ ਪੁੱਟ ਰਹੀ ਹੈ',
      'A dredger is mining sand from the river': 'ਇੱਕ ਡਰੈਜਰ ਦਰਿਆ ਵਿੱਚੋਂ ਰੇਤ ਕੱਢ ਰਿਹਾ ਹੈ',
      'Heavy machinery at work': 'ਭਾਰੀ ਮਸ਼ੀਨਾਂ ਕੰਮ ਉੱਤੇ',
      'A timber truck is being loaded with felled logs': 'ਲੱਕੜ ਦੇ ਇੱਕ ਟਰੱਕ ਵਿੱਚ ਕੱਟੇ ਹੋਏ ਲੱਠੇ ਲੱਦੇ ਜਾ ਰਹੇ ਹਨ',
      'A sand truck is being filled with sand from the river mine': 'ਰੇਤ ਦੇ ਇੱਕ ਟਰੱਕ ਵਿੱਚ ਦਰਿਆ ਦੀ ਖਾਣ ਤੋਂ ਰੇਤ ਭਰੀ ਜਾ ਰਹੀ ਹੈ',
      'A truck is being loaded': 'ਇੱਕ ਟਰੱਕ ਲੱਦਿਆ ਜਾ ਰਿਹਾ ਹੈ',
      'Sewage is pouring into the river from the drains': 'ਨਾਲਿਆਂ ਤੋਂ ਸੀਵਰੇਜ ਦਰਿਆ ਵਿੱਚ ਵਹਿ ਰਿਹਾ ਹੈ',
      'Volunteers are holding a placard': 'ਵਲੰਟੀਅਰ ਤਖ਼ਤੀ ਫੜੀ ਖੜ੍ਹੇ ਹਨ',
      'The new tree is in. The dry street trees are greening, and the dead one has new leaves.': 'ਨਵਾਂ ਰੁੱਖ ਲੱਗ ਗਿਆ। ਸੁੱਕੇ ਸੜਕ ਦੇ ਰੁੱਖ ਹਰੇ ਹੋ ਰਹੇ ਹਨ, ਅਤੇ ਮਰੇ ਹੋਏ ਰੁੱਖ ਵਿੱਚ ਨਵੇਂ ਪੱਤੇ ਆ ਗਏ ਹਨ।',
      'Town health': 'ਸ਼ਹਿਰ ਦੀ ਸਿਹਤ',
      'well': 'ਤੰਦਰੁਸਤ',
      'Sick': 'ਬਿਮਾਰ',
      'Lives lost': 'ਗੁਆਚੀਆਂ ਜਾਨਾਂ',
      'simulated': 'ਸਿਮੂਲੇਸ਼ਨ',
      'Many residents are ill: coughs from the smoky air, and stomach illness from dirty water. This is what pollution does to people.': 'ਕਈ ਵਾਸੀ ਬਿਮਾਰ ਹਨ: ਧੂੰਏਂ ਵਾਲੀ ਹਵਾ ਨਾਲ ਖੰਘ, ਅਤੇ ਗੰਦੇ ਪਾਣੀ ਨਾਲ ਪੇਟ ਦੀ ਬਿਮਾਰੀ। ਪ੍ਰਦੂਸ਼ਣ ਲੋਕਾਂ ਨਾਲ ਇਹੀ ਕਰਦਾ ਹੈ।',
      'A resident has died of an illness made worse by the dirty air and water. Cleaner air and water save lives.': 'ਇੱਕ ਵਾਸੀ ਦੀ ਮੌਤ ਇੱਕ ਅਜਿਹੀ ਬਿਮਾਰੀ ਨਾਲ ਹੋਈ ਜੋ ਗੰਦੀ ਹਵਾ ਅਤੇ ਪਾਣੀ ਨਾਲ ਹੋਰ ਵਿਗੜ ਗਈ ਸੀ। ਸਾਫ਼ ਹਵਾ ਅਤੇ ਪਾਣੀ ਜਾਨਾਂ ਬਚਾਉਂਦੇ ਹਨ।',
      'A timber truck is being loaded with felled logs, one by one.': 'ਲੱਕੜ ਦਾ ਇੱਕ ਟਰੱਕ ਕੱਟੇ ਹੋਏ ਲੱਠਿਆਂ ਨਾਲ, ਇੱਕ-ਇੱਕ ਕਰਕੇ, ਲੱਦਿਆ ਜਾ ਰਿਹਾ ਹੈ।',
      'A sand truck is being filled with sand dug from the river, load by load.': 'ਰੇਤ ਦਾ ਇੱਕ ਟਰੱਕ ਦਰਿਆ ਵਿੱਚੋਂ ਪੁੱਟੀ ਰੇਤ ਨਾਲ, ਖੇਪ-ਦਰ-ਖੇਪ, ਭਰਿਆ ਜਾ ਰਿਹਾ ਹੈ।',
      'The trucks are held outside the yards. Nothing is loaded while the volunteers stand there.': 'ਟਰੱਕ ਯਾਰਡਾਂ ਦੇ ਬਾਹਰ ਰੁਕੇ ਹਨ। ਜਦੋਂ ਤੱਕ ਵਲੰਟੀਅਰ ਉੱਥੇ ਖੜ੍ਹੇ ਹਨ, ਕੁਝ ਨਹੀਂ ਲੱਦਿਆ ਜਾਂਦਾ।',
      'Volunteers are standing at the yard gates. The trucks cannot be loaded.': 'ਵਲੰਟੀਅਰ ਯਾਰਡ ਦੇ ਗੇਟਾਂ ਉੱਤੇ ਖੜ੍ਹੇ ਹਨ। ਟਰੱਕ ਨਹੀਂ ਲੱਦੇ ਜਾ ਸਕਦੇ।',
      'Forest ›': 'ਜੰਗਲ ›',
      '‹ Town': '‹ ਸ਼ਹਿਰ',
      'Build a shelter': 'ਆਸਰਾ ਬਣਾਓ',
      'Volunteers have built an open shelter on the pavement. A safe, shady place to rest.': 'ਵਲੰਟੀਅਰਾਂ ਨੇ ਫੁੱਟਪਾਥ ਉੱਤੇ ਇੱਕ ਖੁੱਲ੍ਹਾ ਆਸਰਾ ਬਣਾਇਆ ਹੈ। ਆਰਾਮ ਲਈ ਸੁਰੱਖਿਅਤ, ਛਾਂ ਵਾਲੀ ਥਾਂ।',
      'The strays learn quickly where it is safe. They come to rest in the shelter, away from the traffic.': 'ਆਵਾਰਾ ਜਾਨਵਰ ਜਲਦੀ ਸਿੱਖ ਜਾਂਦੇ ਹਨ ਕਿ ਕਿੱਥੇ ਸੁਰੱਖਿਅਤ ਹੈ। ਉਹ ਟ੍ਰੈਫ਼ਿਕ ਤੋਂ ਦੂਰ, ਆਸਰੇ ਵਿੱਚ ਆਰਾਮ ਕਰਨ ਆਉਂਦੇ ਹਨ।',
      'There are shelters all along the street now.': 'ਹੁਣ ਸਾਰੀ ਸੜਕ ਉੱਤੇ ਆਸਰੇ ਬਣੇ ਹੋਏ ਹਨ।',
      'A stray is resting in the shelter, out of the traffic. Everyone moves more smoothly now.': 'ਇੱਕ ਆਵਾਰਾ ਜਾਨਵਰ ਟ੍ਰੈਫ਼ਿਕ ਤੋਂ ਦੂਰ ਆਸਰੇ ਵਿੱਚ ਆਰਾਮ ਕਰ ਰਿਹਾ ਹੈ। ਹੁਣ ਸਭ ਦੀ ਆਵਾਜਾਈ ਵੱਧ ਸੁਖਾਲੀ ਹੈ।',
      'A truck waits while a stray crosses. Everyone gets where they are going.': 'ਇੱਕ ਟਰੱਕ ਰੁਕਿਆ ਹੈ, ਇੱਕ ਆਵਾਰਾ ਜਾਨਵਰ ਸੜਕ ਪਾਰ ਕਰ ਰਿਹਾ ਹੈ। ਸਭ ਆਪਣੀ ਮੰਜ਼ਿਲ ਤੱਕ ਪਹੁੰਚਣਗੇ।',
      'A loaded log truck rolls out through the forbidden gate, across the bridge and away.': 'ਲੱਕੜ ਨਾਲ ਲੱਦਿਆ ਇੱਕ ਟਰੱਕ ਵਰਜਿਤ ਗੇਟ ਵਿੱਚੋਂ ਨਿਕਲ ਕੇ ਪੁਲ ਪਾਰ ਕਰਦਾ ਚਲਾ ਗਿਆ।',
      'A sand truck leaves the river for the road. Sand is being carried off, load by load.': 'ਰੇਤ ਦਾ ਇੱਕ ਟਰੱਕ ਦਰਿਆ ਤੋਂ ਨਿਕਲ ਕੇ ਸੜਕ ਵੱਲ ਜਾ ਰਿਹਾ ਹੈ। ਰੇਤ ਢੋਈ ਜਾ ਰਹੀ ਹੈ, ਇੱਕ-ਇੱਕ ਖੇਪ ਕਰ ਕੇ।',
      'The trucks are held at the gate. Nothing leaves while the volunteers stand there.': 'ਟਰੱਕ ਗੇਟ ਉੱਤੇ ਰੁਕੇ ਹਨ। ਜਦੋਂ ਤੱਕ ਵਲੰਟੀਅਰ ਉੱਥੇ ਖੜ੍ਹੇ ਹਨ, ਕੁਝ ਬਾਹਰ ਨਹੀਂ ਜਾਂਦਾ।',
      'Volunteers are standing at the gate. The loaded trucks cannot get through.': 'ਵਲੰਟੀਅਰ ਗੇਟ ਉੱਤੇ ਖੜ੍ਹੇ ਹਨ। ਲੱਦੇ ਹੋਏ ਟਰੱਕ ਅੱਗੇ ਨਹੀਂ ਜਾ ਸਕਦੇ।',
      'Town ›': 'ਸ਼ਹਿਰ ›',
      '‹ Forest': '‹ ਜੰਗਲ',
      'Town kindness': 'ਸ਼ਹਿਰ ਵਿੱਚ ਦਇਆ',
      'kind': 'ਦਿਆਲੂ',
      'Care for the town': 'ਸ਼ਹਿਰ ਦੀ ਸੰਭਾਲ',
      'Stand up for kindness': 'ਦਇਆ ਲਈ ਆਵਾਜ਼ ਚੁੱਕੋ',
      'Clean the street': 'ਸੜਕ ਸਾਫ਼ ਕਰੋ',
      'Care for the strays': 'ਆਵਾਰਾ ਜਾਨਵਰਾਂ ਦੀ ਸੰਭਾਲ',
      'Vet camp': 'ਪਸ਼ੂ ਇਲਾਜ ਕੈਂਪ',
      'Put up bins': 'ਕੂੜੇਦਾਨ ਲਗਾਓ',
      'Plant a street tree': 'ਸੜਕ ਕਿਨਾਰੇ ਰੁੱਖ ਲਗਾਓ',
      'Build a treatment plant': 'ਸੀਵਰੇਜ ਟ੍ਰੀਟਮੈਂਟ ਪਲਾਂਟ ਬਣਾਓ',
      'Stop dumping in the river': 'ਦਰਿਆ ਵਿੱਚ ਗੰਦ ਪਾਉਣਾ ਰੋਕੋ',
      'Stop cruelty to animals': 'ਜਾਨਵਰਾਂ ਉੱਤੇ ਜ਼ੁਲਮ ਰੋਕੋ',
      'Stop harsh pruning': 'ਰੁੱਖਾਂ ਦੀ ਬੇਰਹਿਮ ਛਾਂਗਾਈ ਰੋਕੋ',
      'Volunteers at the pipe': 'ਪਾਈਪ ਉੱਤੇ ਵਲੰਟੀਅਰ',
      'Standing with strays': 'ਆਵਾਰਾ ਜਾਨਵਰਾਂ ਦੇ ਨਾਲ',
      'Protecting trees': 'ਰੁੱਖਾਂ ਦੀ ਰਾਖੀ',
      'The town beside the river. People live here, and what they do reaches the water. Help them be kind.': 'ਦਰਿਆ ਕੰਢੇ ਦਾ ਸ਼ਹਿਰ। ਇੱਥੇ ਲੋਕ ਰਹਿੰਦੇ ਹਨ, ਅਤੇ ਉਹ ਜੋ ਕਰਦੇ ਹਨ ਉਹ ਪਾਣੀ ਤੱਕ ਪਹੁੰਚਦਾ ਹੈ। ਉਨ੍ਹਾਂ ਨੂੰ ਦਿਆਲੂ ਬਣਨ ਵਿੱਚ ਮਦਦ ਕਰੋ।',
      'Back in the forest. The river runs on, and the town is just downstream.': 'ਜੰਗਲ ਵਿੱਚ ਵਾਪਸ। ਦਰਿਆ ਵਗਦਾ ਰਹਿੰਦਾ ਹੈ, ਅਤੇ ਸ਼ਹਿਰ ਬਸ ਅੱਗੇ ਵਹਾਅ ਵੱਲ ਹੈ।',
      'Someone dropped litter on the street.': 'ਕਿਸੇ ਨੇ ਸੜਕ ਉੱਤੇ ਕੂੜਾ ਸੁੱਟ ਦਿੱਤਾ।',
      'Another wrapper on the pavement. Tap it to clear it.': 'ਫੁੱਟਪਾਥ ਉੱਤੇ ਇੱਕ ਹੋਰ ਰੈਪਰ। ਇਸਨੂੰ ਹਟਾਉਣ ਲਈ ਛੂਹੋ।',
      'Litter on the street ends up in the river when it rains.': 'ਸੜਕ ਦਾ ਕੂੜਾ ਬਾਰਿਸ਼ ਵਿੱਚ ਦਰਿਆ ਵਿੱਚ ਪਹੁੰਚ ਜਾਂਦਾ ਹੈ।',
      'Rubbish tossed over the railing into the river.': 'ਰੇਲਿੰਗ ਦੇ ਪਾਰੋਂ ਕੂੜਾ ਦਰਿਆ ਵਿੱਚ ਸੁੱਟਿਆ ਗਿਆ।',
      'That bottle is now floating downstream.': 'ਉਹ ਬੋਤਲ ਹੁਣ ਵਹਾਅ ਦੇ ਨਾਲ ਤੈਰ ਰਹੀ ਹੈ।',
      'Someone is shooing a stray away. Stand up for them: stray animals feel fear and thirst too.': 'ਕੋਈ ਇੱਕ ਆਵਾਰਾ ਜਾਨਵਰ ਨੂੰ ਭਜਾ ਰਿਹਾ ਹੈ। ਉਨ੍ਹਾਂ ਲਈ ਆਵਾਜ਼ ਚੁੱਕੋ: ਆਵਾਰਾ ਜਾਨਵਰ ਵੀ ਡਰ ਅਤੇ ਪਿਆਸ ਮਹਿਸੂਸ ਕਰਦੇ ਹਨ।',
      'A volunteer set down water. The strays are drinking.': 'ਇੱਕ ਵਲੰਟੀਅਰ ਨੇ ਪਾਣੀ ਰੱਖਿਆ। ਆਵਾਰਾ ਜਾਨਵਰ ਪੀ ਰਹੇ ਹਨ।',
      'A crew is cutting a street tree back hard. Trees are shade and clean air for the whole street.': 'ਇੱਕ ਟੋਲੀ ਸੜਕ ਦੇ ਰੁੱਖ ਨੂੰ ਬੇਰਹਿਮੀ ਨਾਲ ਛਾਂਗ ਰਹੀ ਹੈ। ਰੁੱਖ ਪੂਰੀ ਸੜਕ ਲਈ ਛਾਂ ਅਤੇ ਸਾਫ਼ ਹਵਾ ਹਨ।',
      'The crew has put the saws down. The tree will grow back, slowly.': 'ਟੋਲੀ ਨੇ ਆਰੀਆਂ ਰੱਖ ਦਿੱਤੀਆਂ। ਰੁੱਖ ਹੌਲੀ-ਹੌਲੀ ਫਿਰ ਵਧੇਗਾ।',
      'Guides are on the street with placards. People are picking up after themselves.': 'ਮਾਰਗਦਰਸ਼ਕ ਤਖ਼ਤੀਆਂ ਲੈ ਕੇ ਸੜਕ ਉੱਤੇ ਹਨ। ਲੋਕ ਆਪਣਾ ਕੂੜਾ ਆਪ ਚੁੱਕ ਰਹੇ ਹਨ।',
      'Volunteers are standing at the pipe. The flow is easing while they speak up.': 'ਵਲੰਟੀਅਰ ਪਾਈਪ ਉੱਤੇ ਖੜ੍ਹੇ ਹਨ। ਉਨ੍ਹਾਂ ਦੇ ਬੋਲਣ ਨਾਲ ਵਹਾਅ ਘੱਟ ਰਿਹਾ ਹੈ।',
      'Volunteers are standing with the strays. Nobody is shooing them for now.': 'ਵਲੰਟੀਅਰ ਆਵਾਰਾ ਜਾਨਵਰਾਂ ਦੇ ਨਾਲ ਖੜ੍ਹੇ ਹਨ। ਹੁਣ ਕੋਈ ਉਨ੍ਹਾਂ ਨੂੰ ਨਹੀਂ ਭਜਾ ਰਿਹਾ।',
      'You asked kindly, and they listened. Kindness is catching.': 'ਤੁਸੀਂ ਪਿਆਰ ਨਾਲ ਕਿਹਾ, ਅਤੇ ਉਨ੍ਹਾਂ ਨੇ ਸੁਣਿਆ। ਦਇਆ ਫੈਲਦੀ ਹੈ।',
      'A volunteer is clearing the street.': 'ਇੱਕ ਵਲੰਟੀਅਰ ਸੜਕ ਸਾਫ਼ ਕਰ ਰਿਹਾ ਹੈ।',
      'Tidy street. The river will thank you.': 'ਸਾਫ਼ ਸੜਕ। ਦਰਿਆ ਤੁਹਾਡਾ ਸ਼ੁਕਰੀਆ ਕਰੇਗਾ।',
      'The street is clear of litter right now. Keep it that way.': 'ਹੁਣ ਸੜਕ ਉੱਤੇ ਕੂੜਾ ਨਹੀਂ ਹੈ। ਇਸਨੂੰ ਇੰਝ ਹੀ ਰੱਖੋ।',
      'Tap the litter, a stray, a tree, a person or the pipe. Or use the buttons below.': 'ਕੂੜੇ, ਕਿਸੇ ਆਵਾਰਾ ਜਾਨਵਰ, ਰੁੱਖ, ਵਿਅਕਤੀ ਜਾਂ ਪਾਈਪ ਨੂੰ ਛੂਹੋ। ਜਾਂ ਹੇਠਲੇ ਬਟਨ ਵਰਤੋ।',
      'Engineers are building the treatment plant, one stage at a time.': 'ਇੰਜੀਨੀਅਰ ਟ੍ਰੀਟਮੈਂਟ ਪਲਾਂਟ ਇੱਕ-ਇੱਕ ਪੜਾਅ ਵਿੱਚ ਬਣਾ ਰਹੇ ਹਨ।',
      'The plant is taking shape beside the pipe.': 'ਪਾਈਪ ਕੋਲ ਪਲਾਂਟ ਸ਼ਕਲ ਲੈ ਰਿਹਾ ਹੈ।',
      'More tanks, more pipes. Cleaning sewage is slow, careful work.': 'ਹੋਰ ਟੈਂਕ, ਹੋਰ ਪਾਈਪ। ਸੀਵਰੇਜ ਸਾਫ਼ ਕਰਨਾ ਹੌਲੀ, ਸਾਵਧਾਨੀ ਦਾ ਕੰਮ ਹੈ।',
      'The treatment plant is finished. The water leaving the pipe is clean now.': 'ਟ੍ਰੀਟਮੈਂਟ ਪਲਾਂਟ ਤਿਆਰ ਹੈ। ਪਾਈਪ ਵਿੱਚੋਂ ਨਿਕਲਣ ਵਾਲਾ ਪਾਣੀ ਹੁਣ ਸਾਫ਼ ਹੈ।',
      'A new bin has gone up. A bin in the right place is half the battle.': 'ਇੱਕ ਨਵਾਂ ਕੂੜੇਦਾਨ ਲੱਗ ਗਿਆ। ਸਹੀ ਥਾਂ ਉੱਤੇ ਕੂੜੇਦਾਨ ਅੱਧੀ ਜਿੱਤ ਹੈ।',
      'Bins make it easy to do the right thing.': 'ਕੂੜੇਦਾਨ ਸਹੀ ਕੰਮ ਕਰਨਾ ਆਸਾਨ ਬਣਾਉਂਦੇ ਹਨ।',
      'There are bins all along the street now.': 'ਹੁਣ ਪੂਰੀ ਸੜਕ ਉੱਤੇ ਕੂੜੇਦਾਨ ਹਨ।',
      'A street tree is planted. Shade, cooler air and a home for birds.': 'ਸੜਕ ਕਿਨਾਰੇ ਇੱਕ ਰੁੱਖ ਲੱਗਾ। ਛਾਂ, ਠੰਢੀ ਹਵਾ ਅਤੇ ਪੰਛੀਆਂ ਦਾ ਘਰ।',
      'A young tree on the pavement. Keep it watered.': 'ਫੁੱਟਪਾਥ ਉੱਤੇ ਇੱਕ ਨਿੱਕਾ ਰੁੱਖ। ਇਸਨੂੰ ਪਾਣੀ ਦਿੰਦੇ ਰਹੋ।',
      'The street is lined with trees now. Keep them watered and let them grow.': 'ਹੁਣ ਸੜਕ ਰੁੱਖਾਂ ਨਾਲ ਸਜੀ ਹੈ। ਉਨ੍ਹਾਂ ਨੂੰ ਪਾਣੀ ਦਿਓ ਅਤੇ ਵਧਣ ਦਿਓ।',
      'A vet camp has opened: vaccines, sterilisation and a check-up for the strays, and a collar to show they are looked after.': 'ਪਸ਼ੂ ਇਲਾਜ ਕੈਂਪ ਖੁੱਲ੍ਹਿਆ: ਆਵਾਰਾ ਜਾਨਵਰਾਂ ਲਈ ਟੀਕੇ, ਨਸਬੰਦੀ ਅਤੇ ਜਾਂਚ, ਅਤੇ ਇਹ ਦੱਸਣ ਲਈ ਇੱਕ ਪੱਟਾ ਕਿ ਉਨ੍ਹਾਂ ਦੀ ਸੰਭਾਲ ਹੋ ਰਹੀ ਹੈ।',
      'The strays now have a water point of their own, and they use it.': 'ਆਵਾਰਾ ਜਾਨਵਰਾਂ ਕੋਲ ਹੁਣ ਆਪਣਾ ਪਾਣੀ ਦਾ ਠਿਕਾਣਾ ਹੈ, ਅਤੇ ਉਹ ਉਸਨੂੰ ਵਰਤਦੇ ਹਨ।',
      'A stray looks thirsty, especially in the heat. Tap it, or use Care for the strays.': 'ਇੱਕ ਆਵਾਰਾ ਜਾਨਵਰ ਪਿਆਸਾ ਲੱਗਦਾ ਹੈ, ਖ਼ਾਸ ਕਰ ਕੇ ਗਰਮੀ ਵਿੱਚ। ਉਸਨੂੰ ਛੂਹੋ, ਜਾਂ ਆਵਾਰਾ ਜਾਨਵਰਾਂ ਦੀ ਸੰਭਾਲ ਦਬਾਓ।',
      'A cow is nosing through plastic. Litter on the street is a danger to the animals, too.': 'ਇੱਕ ਗਾਂ ਪਲਾਸਟਿਕ ਵਿੱਚ ਮੂੰਹ ਮਾਰ ਰਹੀ ਹੈ। ਸੜਕ ਦਾ ਕੂੜਾ ਜਾਨਵਰਾਂ ਲਈ ਵੀ ਖ਼ਤਰਾ ਹੈ।',
      'Trees need shade, water and a gentle hand.': 'ਰੁੱਖਾਂ ਨੂੰ ਛਾਂ, ਪਾਣੀ ਅਤੇ ਕੋਮਲ ਹੱਥ ਚਾਹੀਦਾ ਹੈ।',
      'Back to KindEarth': 'KindEarth ਤੇ ਵਾਪਸ', 'Grow Mode': 'ਗ੍ਰੋ ਮੋਡ', 'Learn & act': 'ਸਿੱਖੋ ਅਤੇ ਕਰੋ', 'More': 'ਹੋਰ', 'Day / night': 'ਦਿਨ / ਰਾਤ', 'Sound': 'ਆਵਾਜ਼',
      'Lighter animation': 'ਹਲਕਾ ਐਨੀਮੇਸ਼ਨ', 'Save a picture': 'ਤਸਵੀਰ ਸੰਭਾਲੋ', 'Language': 'ਭਾਸ਼ਾ', 'Start over': 'ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ', 'Forest': 'ਜੰਗਲ', 'River': 'ਦਰਿਆ', 'Air': 'ਹਵਾ',
      'healthy': 'ਸਿਹਤਮੰਦ', 'clean': 'ਸਾਫ਼', 'fresh': 'ਤਾਜ਼ਾ', 'Care for nature': 'ਕੁਦਰਤ ਦੀ ਸੰਭਾਲ', 'Stand up for nature': 'ਕੁਦਰਤ ਲਈ ਆਵਾਜ਼ ਉਠਾਓ',
      'Plant a tree': 'ਰੁੱਖ ਲਗਾਓ', 'Clean the river': 'ਦਰਿਆ ਸਾਫ਼ ਕਰੋ', 'Clean the land': 'ਜ਼ਮੀਨ ਸਾਫ਼ ਕਰੋ', 'Put out the fire': 'ਅੱਗ ਬੁਝਾਓ', 'Stop the bulldozers': 'ਬੁਲਡੋਜ਼ਰ ਰੋਕੋ',
      'Stop sand mining': 'ਰੇਤ ਦੀ ਖੁਦਾਈ ਰੋਕੋ', 'Stop the poachers': 'ਸ਼ਿਕਾਰੀਆਂ ਨੂੰ ਰੋਕੋ', 'Stop littering': 'ਕੂੜਾ ਫੈਲਾਉਣਾ ਰੋਕੋ', 'Protest on': 'ਵਿਰੋਧ ਜਾਰੀ', 'Patrol on': 'ਗਸ਼ਤ ਜਾਰੀ',
      'Guides on': 'ਮਾਰਗਦਰਸ਼ਕ ਤਾਇਨਾਤ', 'Spring': 'ਬਸੰਤ', 'Summer': 'ਗਰਮੀ', 'Monsoon': 'ਮੌਨਸੂਨ', 'Autumn': 'ਪੱਤਝੜ', 'Winter': 'ਸਰਦੀ', 'Season': 'ਮੌਸਮ', 'held': 'ਰੁਕਿਆ', 'Show me another': 'ਇੱਕ ਹੋਰ ਦਿਖਾਓ',
      'This week, do one real thing': 'ਇਸ ਹਫ਼ਤੇ ਇੱਕ ਅਸਲੀ ਕੰਮ ਕਰੋ', 'Close': 'ਬੰਦ ਕਰੋ', 'Why it matters': 'ਇਹ ਕਿਉਂ ਜ਼ਰੂਰੀ ਹੈ', 'What you can do': 'ਤੁਸੀਂ ਕੀ ਕਰ ਸਕਦੇ ਹੋ',
      'Who to approach': 'ਕਿਸ ਨਾਲ ਸੰਪਰਕ ਕਰੋ', 'Why it matters, and how to help for real': 'ਇਹ ਕਿਉਂ ਜ਼ਰੂਰੀ ਹੈ, ਅਤੇ ਅਸਲ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰੀਏ', 'Did you know?': 'ਕੀ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ?',
      'Goal': 'ਟੀਚਾ', 'Goal complete': 'ਟੀਚਾ ਪੂਰਾ', 'All goals complete. Keep caring for it.': 'ਸਾਰੇ ਟੀਚੇ ਪੂਰੇ ਹੋਏ। ਸੰਭਾਲ ਜਾਰੀ ਰੱਖੋ।',
      'The forest is badly hurt. Felled trees mean bare soil, no shade and nowhere for animals to live. Plant trees, keep machines away and pick up litter.': 'ਜੰਗਲ ਬੁਰੀ ਤਰ੍ਹਾਂ ਜ਼ਖ਼ਮੀ ਹੈ। ਕੱਟੇ ਰੁੱਖਾਂ ਦਾ ਮਤਲਬ ਹੈ ਨੰਗੀ ਮਿੱਟੀ, ਕੋਈ ਛਾਂ ਨਹੀਂ ਅਤੇ ਜਾਨਵਰਾਂ ਲਈ ਰਹਿਣ ਦੀ ਥਾਂ ਨਹੀਂ। ਰੁੱਖ ਲਗਾਓ, ਮਸ਼ੀਨਾਂ ਨੂੰ ਦੂਰ ਰੱਖੋ ਅਤੇ ਕੂੜਾ ਚੁੱਕੋ।',
      'The forest is recovering. Trees hold the soil, give shade and shelter animals. It needs care every day, especially in a dry summer.': 'ਜੰਗਲ ਠੀਕ ਹੋ ਰਿਹਾ ਹੈ। ਰੁੱਖ ਮਿੱਟੀ ਨੂੰ ਫੜ ਕੇ ਰੱਖਦੇ ਹਨ, ਛਾਂ ਦਿੰਦੇ ਹਨ ਅਤੇ ਜਾਨਵਰਾਂ ਨੂੰ ਆਸਰਾ ਦਿੰਦੇ ਹਨ। ਇਸਨੂੰ ਹਰ ਰੋਜ਼ ਸੰਭਾਲ ਚਾਹੀਦੀ ਹੈ, ਖ਼ਾਸ ਕਰਕੇ ਸੁੱਕੀ ਗਰਮੀ ਵਿੱਚ।',
      'A healthy forest. Keep guarding it from fire, felling, poachers and litter.': 'ਇੱਕ ਸਿਹਤਮੰਦ ਜੰਗਲ। ਇਸਨੂੰ ਅੱਗ, ਕਟਾਈ, ਸ਼ਿਕਾਰੀਆਂ ਅਤੇ ਕੂੜੇ ਤੋਂ ਬਚਾਉਂਦੇ ਰਹੋ।',
      'The river is dirty from litter, mud washed off bare hills, and sand mining. Clean it, plant trees on the slopes and stop the dredgers.': 'ਦਰਿਆ ਕੂੜੇ, ਨੰਗੀਆਂ ਪਹਾੜੀਆਂ ਤੋਂ ਵਗ ਕੇ ਆਈ ਮਿੱਟੀ ਅਤੇ ਰੇਤ ਦੀ ਖੁਦਾਈ ਨਾਲ ਗੰਦਾ ਹੈ। ਇਸਨੂੰ ਸਾਫ਼ ਕਰੋ, ਢਲਾਣਾਂ ਤੇ ਰੁੱਖ ਲਗਾਓ ਅਤੇ ਡਰੈਜਰ ਰੋਕੋ।',
      'The river is clearing. Fish and frogs return as the water gets cleaner. Keep the litter out and the banks calm.': 'ਦਰਿਆ ਸਾਫ਼ ਹੋ ਰਿਹਾ ਹੈ। ਪਾਣੀ ਸਾਫ਼ ਹੋਣ ਤੇ ਮੱਛੀਆਂ ਅਤੇ ਡੱਡੂ ਵਾਪਸ ਆਉਂਦੇ ਹਨ। ਕੂੜਾ ਬਾਹਰ ਰੱਖੋ ਅਤੇ ਕਿਨਾਰਿਆਂ ਨੂੰ ਸ਼ਾਂਤ ਰੱਖੋ।',
      'A clean river. It stays clean only while people look after it.': 'ਇੱਕ ਸਾਫ਼ ਦਰਿਆ। ਇਹ ਉਦੋਂ ਤੱਕ ਹੀ ਸਾਫ਼ ਰਹਿੰਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਲੋਕ ਇਸਦੀ ਸੰਭਾਲ ਕਰਦੇ ਹਨ।',
      'The air is smoky and dusty. It gets cleaner as trees grow and the land and river are cared for.': 'ਹਵਾ ਵਿੱਚ ਧੂੰਆਂ ਅਤੇ ਧੂੜ ਹੈ। ਜਿਵੇਂ ਰੁੱਖ ਵਧਦੇ ਹਨ ਅਤੇ ਜ਼ਮੀਨ ਤੇ ਦਰਿਆ ਦੀ ਸੰਭਾਲ ਹੁੰਦੀ ਹੈ, ਇਹ ਸਾਫ਼ ਹੁੰਦੀ ਜਾਂਦੀ ਹੈ।',
      'The air is getting fresher. Trees catch dust and cool the air, and clean water means less smoke and dust.': 'ਹਵਾ ਤਾਜ਼ਾ ਹੋ ਰਹੀ ਹੈ। ਰੁੱਖ ਧੂੜ ਰੋਕਦੇ ਹਨ ਅਤੇ ਹਵਾ ਨੂੰ ਠੰਢਾ ਕਰਦੇ ਹਨ।',
      'Fresh air. Healthy forests and rivers do this for everyone, all the time.': 'ਤਾਜ਼ਾ ਹਵਾ। ਸਿਹਤਮੰਦ ਜੰਗਲ ਅਤੇ ਦਰਿਆ ਇਹ ਸਭ ਲਈ, ਹਮੇਸ਼ਾ ਕਰਦੇ ਹਨ।'
    }
  };

  // the learn-and-act guide, in the same order as it is written in the page:
  // intro, then for each topic: heading, "why", the "what you can do" list, the "who to approach" list
  var LEARN = {
    hi: {
      intro: 'खेल में आपने जो कुछ रोका, वह असल ज़िंदगी में भी होता है। यहाँ बताया गया है कि यह क्यों ज़रूरी है, हम सब क्या कर सकते हैं, और किसे बताना चाहिए। यह सामान्य जानकारी है, जो भारत को ध्यान में रखकर लिखी गई है: कानून, कार्यालय और फ़ोन नंबर हर जगह अलग होते हैं, इसलिए अपने स्थानीय प्राधिकरण की आधिकारिक वेबसाइट देखें। KindEarth कोई सरकारी संस्था नहीं है। किसी से भी टकराव न करें और खुद को खतरे में न डालें। जगह और समय नोट करें, सुरक्षित दूरी से फ़ोटो लें और सूचना दें।',
      topics: [
        ['अवैध कटाई और जंगलों का सफ़ाया',
          'जंगल मिट्टी को थामे रखते हैं, ज़मीन को छाया और ठंडक देते हैं, कार्बन जमा करते हैं और ज़मीन के ज़्यादातर जानवरों को घर देते हैं। जब पहाड़ियाँ साफ़ हो जाती हैं तो मिट्टी बहकर नदियों में चली जाती है, झरने सूख सकते हैं और वन्यजीव बेघर हो जाते हैं।',
          ['देशी पेड़ लगाएँ और जो पेड़ पहले से खड़े हैं उनकी रक्षा करें।', 'रीसाइकल किया हुआ कागज़ और कानूनी, प्रमाणित स्रोतों की लकड़ी ही खरीदें। पूछें कि लकड़ी कहाँ से आई।', 'जहाँ पेड़ नहीं कटने चाहिए वहाँ कटते दिखें तो आवाज़ उठाएँ।', 'किसी स्थानीय पौधारोपण और वन-संरक्षण समूह से जुड़ें या उसकी मदद करें।'],
          ['स्थानीय वन विभाग: नज़दीकी वन कार्यालय या रेंज अधिकारी।', 'अगर अवैध कटाई अभी हो रही हो तो पुलिस आपातकालीन नंबर (भारत में 112)।', 'राज्य प्रदूषण नियंत्रण बोर्ड या पर्यावरण विभाग, और बड़े मामलों में भारत का राष्ट्रीय हरित अधिकरण।']],
        ['अवैध रेत खनन',
          'रेत नदी के तल और किनारों को थामे रखती है, पानी को छानती है और मछलियों, कछुओं व पक्षियों को प्रजनन की जगह देती है। बिना अनुमति या ज़रूरत से ज़्यादा रेत निकालने से नदी गहरी हो जाती है, किनारे और पुल ढह सकते हैं और भूजल का स्तर गिरता है।',
          ['नई नदी-रेत का कम उपयोग करें: बिल्डरों से रीसाइकल की हुई सामग्री और निर्मित रेत (एम-सैंड) के बारे में पूछें।', 'रेत से लदे ट्रक अगर अजीब समय पर या बिना अनुमति वाली जगह से आते दिखें तो सूचना दें। उन्हें खुद न रोकें।', 'अपनी नदी पर नज़र रखने वाले स्थानीय समूहों का साथ दें।'],
          ['ज़िला प्रशासन: ज़िलाधिकारी और ज़िला खनन कार्यालय।', 'राज्य का खनन या भू-विज्ञान विभाग।', 'अगर अभी हो रहा हो तो पुलिस आपातकालीन नंबर (भारत में 112), और नदी को नुकसान के लिए राज्य प्रदूषण नियंत्रण बोर्ड या राष्ट्रीय हरित अधिकरण।']],
        ['कचरा और प्रदूषित नदी',
          'प्लास्टिक सड़ता नहीं है। वह मछलियों, पक्षियों और कछुओं का दम घोंटता है, नालियाँ बंद करता है, छोटे-छोटे टुकड़ों में टूटकर हमारे खाने-पानी तक पहुँच जाता है और नदियों के सहारे समुद्र तक चला जाता है।',
          ['थैला और बोतल साथ रखें, एकल-उपयोग प्लास्टिक को ना कहें और अपना कचरा घर ले जाएँ।', 'सूखा और गीला कचरा अलग-अलग रखें।', 'नदी या समुद्र तट की सफ़ाई में शामिल हों, या पड़ोसियों के साथ खुद शुरू करें।', 'कचरा फेंके जाने और बंद नालियों की सूचना दें।'],
          ['आपका नगर निगम, पंचायत या स्थानीय निकाय।', 'भारत सरकार का स्वच्छता ऐप, कचरे की शिकायतों के लिए।', 'जब कोई फ़ैक्टरी या नाला नदी में कचरा डाल रहा हो तो राज्य प्रदूषण नियंत्रण बोर्ड।']],
        ['शिकार और वन्यजीव तस्करी',
          'जब जानवरों को जंगल से पकड़ लिया जाता है तो जंगल अपने बीज फैलाने वाले, घास चरने वाले और शिकारी जानवर खो देता है, जो उसे स्वस्थ रखते हैं। जानवरों और उनके अंगों का अवैध व्यापार प्रजातियों को विलुप्ति की ओर धकेलता है।',
          ['जंगली जानवर, हाथीदाँत, खाल, पंख या वन्यजीवों से बनी कोई चीज़ कभी न खरीदें।', 'जानवर बेचने वाली पोस्ट को शेयर या लाइक न करें।', 'वन्यजीवों से सम्मानजनक दूरी रखें और उन्हें कभी खाना न दें।', 'उन रेंजरों और संरक्षण संगठनों का साथ दें जिन पर आपको भरोसा हो।'],
          ['आपके इलाके का वन विभाग और वन्यजीव वार्डन।', 'अगर आप होते हुए देखें तो पुलिस आपातकालीन नंबर (भारत में 112)।', 'भारत का वन्यजीव अपराध नियंत्रण ब्यूरो सूचना लेता है: उसकी आधिकारिक वेबसाइट पर दिए संपर्क का उपयोग करें।']],
        ['प्रकृति में सलीके से जाना',
          'जब कोई जगह सुंदर और मशहूर हो जाती है तो ज़्यादा लोग आते हैं, और भले लोग भी अनजाने में नुकसान कर सकते हैं। कचरा, शोर, जानवरों को खिलाना और रास्ते से हटकर चलना, सब मिलकर असर डालते हैं। प्रकृति सबके लिए है, इसलिए उसे ऐसा बनाए रखने में सबका हिस्सा है।',
          ['अपना सारा कचरा घर ले जाएँ, फलों के छिलके और टिश्यू भी।', 'पगडंडी पर ही चलें और निशान लगे रास्तों पर रहें।', 'जंगली जानवरों को कभी न खिलाएँ, और फ़ोटो या वीडियो के लिए भी सम्मानजनक दूरी रखें।', 'शोर कम रखें, और वन्यजीवों के पास ड्रोन और स्पीकर घर पर छोड़ दें।', 'पौधे, पत्थर, सीपियाँ और पंख जहाँ हैं वहीं रहने दें। सिर्फ़ तस्वीरें लें, सिर्फ़ पदचिह्न छोड़ें।', 'अगर आप किसी जगह के बारे में फ़िल्म बनाएँ या पोस्ट करें तो लोगों को यह भी दिखाएँ कि उसकी देखभाल कैसे करें।'],
          ['पार्क या जंगल का स्टाफ़, या स्थानीय वन विभाग, अगर आपको नुकसान या किसी को परेशानी में देखें।', 'आपका स्थानीय नगर निकाय, अगर कोई सार्वजनिक जगह कचरे से भरी हो।']],
        ['हमारे शहर, हमारी नदियाँ और सड़क के जानवर',
          'नदियों और जानवरों को ज़्यादातर नुकसान इंसानों का किया हुआ है, और ज़्यादातर शहरों में: नालियों में बहकर जाने वाला कचरा, सीधे नदी में गिरता सीवेज और गंदा पानी, सड़क के जानवर जिन्हें भगाया जाता है, भूखा रखा जाता है या चोट पहुँचाई जाती है, और शहर के पेड़ जो इतनी बेरहमी से छाँटे जाते हैं कि वे मर जाते हैं। अच्छी बात यह है कि इसे पलटना भी इंसान के ही हाथ में है, और अक्सर शुरुआत एक पड़ोसी से होती है।',
          ['कूड़ेदान का इस्तेमाल करें, अपना कचरा घर ले जाएँ, और सूखा व गीला कचरा अलग रखें।', 'नदी, नाली या रेलिंग के पार कभी कुछ न फेंकें, और किसी को ऐसा करते देखें तो प्यार से कहें।', 'गर्मी में सड़क के जानवरों के लिए पानी का कटोरा रखें, और उन्हें कभी न मारें, न दौड़ाएँ, न चोट पहुँचाएँ।', 'जानवरों को ऐसा बचा खाना न दें जो उन्हें नुकसान करे। घायल जानवर को पशु चिकित्सक या किसी भरोसेमंद बचाव संस्था के पास ले जाएँ।', 'अगर आपके पास किसी पेड़ को बहुत बेरहमी से छाँटा जा रहा हो, तो पूछें कि काम किसलिए है और स्थानीय प्रशासन को बताएँ।', 'अपनी सोसायटी या स्थानीय निकाय की अनुमति से अपने घर या इमारत के बाहर एक देशी पेड़ लगाएँ और उसे पानी दें।'],
          ['कचरे, बंद नालियों और शहर के पेड़ों के लिए आपका नगर निगम या स्थानीय निकाय।', 'कचरे की शिकायत के लिए भारत सरकार का स्वच्छता ऐप।', 'जब कोई नाला या कारखाना नदी में सीवेज या कचरा डाल रहा हो, तब राज्य प्रदूषण नियंत्रण बोर्ड।', 'जानवरों पर क्रूरता के लिए कोई स्थानीय पशु कल्याण संस्था या भारतीय पशु कल्याण बोर्ड। भारत में पशु क्रूरता निवारण अधिनियम, 1960 के तहत जानवरों पर क्रूरता अपराध है।', 'जब पेड़ अवैध रूप से या बहुत बेरहमी से काटे या छाँटे जा रहे हों, तब वन विभाग या स्थानीय वृक्ष अधिकारी।']]
      ]
    },
    pa: {
      intro: 'ਖੇਡ ਵਿੱਚ ਤੁਸੀਂ ਜੋ ਕੁਝ ਰੋਕਿਆ, ਉਹ ਅਸਲ ਜ਼ਿੰਦਗੀ ਵਿੱਚ ਵੀ ਹੁੰਦਾ ਹੈ। ਇੱਥੇ ਦੱਸਿਆ ਗਿਆ ਹੈ ਕਿ ਇਹ ਕਿਉਂ ਜ਼ਰੂਰੀ ਹੈ, ਅਸੀਂ ਸਾਰੇ ਕੀ ਕਰ ਸਕਦੇ ਹਾਂ, ਅਤੇ ਕਿਸ ਨੂੰ ਦੱਸਣਾ ਚਾਹੀਦਾ ਹੈ। ਇਹ ਆਮ ਜਾਣਕਾਰੀ ਹੈ, ਜੋ ਭਾਰਤ ਨੂੰ ਧਿਆਨ ਵਿੱਚ ਰੱਖ ਕੇ ਲਿਖੀ ਗਈ ਹੈ: ਕਾਨੂੰਨ, ਦਫ਼ਤਰ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ ਹਰ ਥਾਂ ਵੱਖਰੇ ਹੁੰਦੇ ਹਨ, ਇਸ ਲਈ ਆਪਣੇ ਸਥਾਨਕ ਅਧਿਕਾਰੀਆਂ ਦੀ ਸਰਕਾਰੀ ਵੈੱਬਸਾਈਟ ਦੇਖੋ। KindEarth ਕੋਈ ਸਰਕਾਰੀ ਸੰਸਥਾ ਨਹੀਂ ਹੈ। ਕਿਸੇ ਨਾਲ ਟਕਰਾਅ ਨਾ ਕਰੋ ਅਤੇ ਆਪਣੇ ਆਪ ਨੂੰ ਖ਼ਤਰੇ ਵਿੱਚ ਨਾ ਪਾਓ। ਥਾਂ ਅਤੇ ਸਮਾਂ ਨੋਟ ਕਰੋ, ਸੁਰੱਖਿਅਤ ਦੂਰੀ ਤੋਂ ਫ਼ੋਟੋ ਲਓ ਅਤੇ ਸੂਚਨਾ ਦਿਓ।',
      topics: [
        ['ਗੈਰ-ਕਾਨੂੰਨੀ ਕਟਾਈ ਅਤੇ ਜੰਗਲਾਂ ਦਾ ਸਫ਼ਾਇਆ',
          'ਜੰਗਲ ਮਿੱਟੀ ਨੂੰ ਫੜ ਕੇ ਰੱਖਦੇ ਹਨ, ਜ਼ਮੀਨ ਨੂੰ ਛਾਂ ਅਤੇ ਠੰਢਕ ਦਿੰਦੇ ਹਨ, ਕਾਰਬਨ ਜਮ੍ਹਾਂ ਕਰਦੇ ਹਨ ਅਤੇ ਧਰਤੀ ਦੇ ਜ਼ਿਆਦਾਤਰ ਜਾਨਵਰਾਂ ਨੂੰ ਘਰ ਦਿੰਦੇ ਹਨ। ਜਦੋਂ ਪਹਾੜੀਆਂ ਸਾਫ਼ ਹੋ ਜਾਂਦੀਆਂ ਹਨ ਤਾਂ ਮਿੱਟੀ ਰੁੜ੍ਹ ਕੇ ਦਰਿਆਵਾਂ ਵਿੱਚ ਚਲੀ ਜਾਂਦੀ ਹੈ, ਚਸ਼ਮੇ ਸੁੱਕ ਸਕਦੇ ਹਨ ਅਤੇ ਜੰਗਲੀ ਜੀਵ ਬੇਘਰ ਹੋ ਜਾਂਦੇ ਹਨ।',
          ['ਦੇਸੀ ਰੁੱਖ ਲਗਾਓ ਅਤੇ ਜੋ ਰੁੱਖ ਪਹਿਲਾਂ ਹੀ ਖੜ੍ਹੇ ਹਨ ਉਨ੍ਹਾਂ ਦੀ ਰਾਖੀ ਕਰੋ।', 'ਰੀਸਾਈਕਲ ਕੀਤਾ ਕਾਗਜ਼ ਅਤੇ ਕਾਨੂੰਨੀ, ਪ੍ਰਮਾਣਿਤ ਸਰੋਤਾਂ ਦੀ ਲੱਕੜ ਹੀ ਖਰੀਦੋ। ਪੁੱਛੋ ਕਿ ਲੱਕੜ ਕਿੱਥੋਂ ਆਈ ਹੈ।', 'ਜਿੱਥੇ ਰੁੱਖ ਨਹੀਂ ਕੱਟੇ ਜਾਣੇ ਚਾਹੀਦੇ ਉੱਥੇ ਕੱਟੇ ਜਾਂਦੇ ਦਿਖਣ ਤਾਂ ਆਵਾਜ਼ ਉਠਾਓ।', 'ਕਿਸੇ ਸਥਾਨਕ ਰੁੱਖ-ਲਗਾਓ ਅਤੇ ਜੰਗਲ-ਸੁਰੱਖਿਆ ਸਮੂਹ ਨਾਲ ਜੁੜੋ ਜਾਂ ਉਸਦੀ ਮਦਦ ਕਰੋ।'],
          ['ਸਥਾਨਕ ਜੰਗਲਾਤ ਵਿਭਾਗ: ਨੇੜਲਾ ਜੰਗਲਾਤ ਦਫ਼ਤਰ ਜਾਂ ਰੇਂਜ ਅਫ਼ਸਰ।', 'ਜੇ ਗੈਰ-ਕਾਨੂੰਨੀ ਕਟਾਈ ਹੁਣੇ ਹੋ ਰਹੀ ਹੋਵੇ ਤਾਂ ਪੁਲਿਸ ਐਮਰਜੈਂਸੀ ਨੰਬਰ (ਭਾਰਤ ਵਿੱਚ 112)।', 'ਰਾਜ ਪ੍ਰਦੂਸ਼ਣ ਕੰਟਰੋਲ ਬੋਰਡ ਜਾਂ ਵਾਤਾਵਰਣ ਵਿਭਾਗ, ਅਤੇ ਵੱਡੇ ਮਾਮਲਿਆਂ ਵਿੱਚ ਭਾਰਤ ਦਾ ਰਾਸ਼ਟਰੀ ਹਰਿਤ ਟ੍ਰਿਬਿਊਨਲ।']],
        ['ਗੈਰ-ਕਾਨੂੰਨੀ ਰੇਤ ਦੀ ਖੁਦਾਈ',
          'ਰੇਤ ਦਰਿਆ ਦੇ ਤਲ ਅਤੇ ਕਿਨਾਰਿਆਂ ਨੂੰ ਫੜ ਕੇ ਰੱਖਦੀ ਹੈ, ਪਾਣੀ ਨੂੰ ਛਾਣਦੀ ਹੈ ਅਤੇ ਮੱਛੀਆਂ, ਕੱਛੂਆਂ ਤੇ ਪੰਛੀਆਂ ਨੂੰ ਬੱਚੇ ਪੈਦਾ ਕਰਨ ਦੀ ਥਾਂ ਦਿੰਦੀ ਹੈ। ਬਿਨਾਂ ਇਜਾਜ਼ਤ ਜਾਂ ਲੋੜ ਤੋਂ ਵੱਧ ਰੇਤ ਕੱਢਣ ਨਾਲ ਦਰਿਆ ਡੂੰਘਾ ਹੋ ਜਾਂਦਾ ਹੈ, ਕਿਨਾਰੇ ਅਤੇ ਪੁਲ ਢਹਿ ਸਕਦੇ ਹਨ ਅਤੇ ਜ਼ਮੀਨਦੋਜ਼ ਪਾਣੀ ਦਾ ਪੱਧਰ ਡਿੱਗਦਾ ਹੈ।',
          ['ਨਵੀਂ ਦਰਿਆਈ ਰੇਤ ਘੱਟ ਵਰਤੋ: ਬਿਲਡਰਾਂ ਤੋਂ ਰੀਸਾਈਕਲ ਕੀਤੀ ਸਮੱਗਰੀ ਅਤੇ ਬਣਾਈ ਹੋਈ ਰੇਤ (ਐਮ-ਸੈਂਡ) ਬਾਰੇ ਪੁੱਛੋ।', 'ਰੇਤ ਨਾਲ ਲੱਦੇ ਟਰੱਕ ਜੇ ਅਜੀਬ ਸਮੇਂ ਜਾਂ ਬਿਨਾਂ ਇਜਾਜ਼ਤ ਵਾਲੀ ਥਾਂ ਤੋਂ ਆਉਂਦੇ ਦਿਖਣ ਤਾਂ ਸੂਚਨਾ ਦਿਓ। ਉਨ੍ਹਾਂ ਨੂੰ ਆਪ ਨਾ ਰੋਕੋ।', 'ਆਪਣੇ ਦਰਿਆ ਤੇ ਨਜ਼ਰ ਰੱਖਣ ਵਾਲੇ ਸਥਾਨਕ ਸਮੂਹਾਂ ਦਾ ਸਾਥ ਦਿਓ।'],
          ['ਜ਼ਿਲ੍ਹਾ ਪ੍ਰਸ਼ਾਸਨ: ਡਿਪਟੀ ਕਮਿਸ਼ਨਰ ਅਤੇ ਜ਼ਿਲ੍ਹਾ ਮਾਈਨਿੰਗ ਦਫ਼ਤਰ।', 'ਰਾਜ ਦਾ ਮਾਈਨਿੰਗ ਜਾਂ ਭੂ-ਵਿਗਿਆਨ ਵਿਭਾਗ।', 'ਜੇ ਹੁਣੇ ਹੋ ਰਿਹਾ ਹੋਵੇ ਤਾਂ ਪੁਲਿਸ ਐਮਰਜੈਂਸੀ ਨੰਬਰ (ਭਾਰਤ ਵਿੱਚ 112), ਅਤੇ ਦਰਿਆ ਨੂੰ ਨੁਕਸਾਨ ਲਈ ਰਾਜ ਪ੍ਰਦੂਸ਼ਣ ਕੰਟਰੋਲ ਬੋਰਡ ਜਾਂ ਰਾਸ਼ਟਰੀ ਹਰਿਤ ਟ੍ਰਿਬਿਊਨਲ।']],
        ['ਕੂੜਾ ਅਤੇ ਪ੍ਰਦੂਸ਼ਿਤ ਦਰਿਆ',
          'ਪਲਾਸਟਿਕ ਗਲਦਾ ਨਹੀਂ। ਇਹ ਮੱਛੀਆਂ, ਪੰਛੀਆਂ ਅਤੇ ਕੱਛੂਆਂ ਦਾ ਦਮ ਘੁੱਟਦਾ ਹੈ, ਨਾਲੀਆਂ ਬੰਦ ਕਰਦਾ ਹੈ, ਛੋਟੇ-ਛੋਟੇ ਟੁਕੜਿਆਂ ਵਿੱਚ ਟੁੱਟ ਕੇ ਸਾਡੇ ਖਾਣੇ-ਪਾਣੀ ਤੱਕ ਪਹੁੰਚ ਜਾਂਦਾ ਹੈ ਅਤੇ ਦਰਿਆਵਾਂ ਰਾਹੀਂ ਸਮੁੰਦਰ ਤੱਕ ਚਲਾ ਜਾਂਦਾ ਹੈ।',
          ['ਥੈਲਾ ਅਤੇ ਬੋਤਲ ਨਾਲ ਰੱਖੋ, ਇੱਕ ਵਾਰ ਵਰਤੇ ਜਾਣ ਵਾਲੇ ਪਲਾਸਟਿਕ ਨੂੰ ਨਾਂਹ ਕਹੋ ਅਤੇ ਆਪਣਾ ਕੂੜਾ ਘਰ ਲੈ ਜਾਓ।', 'ਸੁੱਕਾ ਅਤੇ ਗਿੱਲਾ ਕੂੜਾ ਵੱਖ-ਵੱਖ ਰੱਖੋ।', 'ਦਰਿਆ ਜਾਂ ਸਮੁੰਦਰੀ ਕਿਨਾਰੇ ਦੀ ਸਫ਼ਾਈ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੋ, ਜਾਂ ਗੁਆਂਢੀਆਂ ਨਾਲ ਆਪ ਸ਼ੁਰੂ ਕਰੋ।', 'ਕੂੜਾ ਸੁੱਟੇ ਜਾਣ ਅਤੇ ਬੰਦ ਨਾਲੀਆਂ ਦੀ ਸੂਚਨਾ ਦਿਓ।'],
          ['ਤੁਹਾਡਾ ਨਗਰ ਨਿਗਮ, ਪੰਚਾਇਤ ਜਾਂ ਸਥਾਨਕ ਸੰਸਥਾ।', 'ਭਾਰਤ ਸਰਕਾਰ ਦੀ ਸਵੱਛਤਾ ਐਪ, ਕੂੜੇ ਦੀਆਂ ਸ਼ਿਕਾਇਤਾਂ ਲਈ।', 'ਜਦੋਂ ਕੋਈ ਫ਼ੈਕਟਰੀ ਜਾਂ ਨਾਲਾ ਦਰਿਆ ਵਿੱਚ ਕੂੜਾ ਸੁੱਟ ਰਿਹਾ ਹੋਵੇ ਤਾਂ ਰਾਜ ਪ੍ਰਦੂਸ਼ਣ ਕੰਟਰੋਲ ਬੋਰਡ।']],
        ['ਸ਼ਿਕਾਰ ਅਤੇ ਜੰਗਲੀ ਜੀਵਾਂ ਦੀ ਤਸਕਰੀ',
          'ਜਦੋਂ ਜਾਨਵਰਾਂ ਨੂੰ ਜੰਗਲ ਵਿੱਚੋਂ ਫੜ ਲਿਆ ਜਾਂਦਾ ਹੈ ਤਾਂ ਜੰਗਲ ਆਪਣੇ ਬੀਜ ਫੈਲਾਉਣ ਵਾਲੇ, ਘਾਹ ਚਰਨ ਵਾਲੇ ਅਤੇ ਸ਼ਿਕਾਰੀ ਜਾਨਵਰ ਗੁਆ ਦਿੰਦਾ ਹੈ, ਜੋ ਉਸਨੂੰ ਸਿਹਤਮੰਦ ਰੱਖਦੇ ਹਨ। ਜਾਨਵਰਾਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਅੰਗਾਂ ਦਾ ਗੈਰ-ਕਾਨੂੰਨੀ ਵਪਾਰ ਪ੍ਰਜਾਤੀਆਂ ਨੂੰ ਖ਼ਤਮ ਹੋਣ ਵੱਲ ਧੱਕਦਾ ਹੈ।',
          ['ਜੰਗਲੀ ਜਾਨਵਰ, ਹਾਥੀ ਦੰਦ, ਖੱਲਾਂ, ਖੰਭ ਜਾਂ ਜੰਗਲੀ ਜੀਵਾਂ ਤੋਂ ਬਣੀ ਕੋਈ ਚੀਜ਼ ਕਦੇ ਨਾ ਖਰੀਦੋ।', 'ਜਾਨਵਰ ਵੇਚਣ ਵਾਲੀਆਂ ਪੋਸਟਾਂ ਨੂੰ ਸਾਂਝਾ ਜਾਂ ਲਾਈਕ ਨਾ ਕਰੋ।', 'ਜੰਗਲੀ ਜੀਵਾਂ ਤੋਂ ਸਤਿਕਾਰਯੋਗ ਦੂਰੀ ਰੱਖੋ ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਕਦੇ ਖਾਣਾ ਨਾ ਦਿਓ।', 'ਉਨ੍ਹਾਂ ਰੇਂਜਰਾਂ ਅਤੇ ਸੰਭਾਲ ਸੰਸਥਾਵਾਂ ਦਾ ਸਾਥ ਦਿਓ ਜਿਨ੍ਹਾਂ ਤੇ ਤੁਹਾਨੂੰ ਭਰੋਸਾ ਹੋਵੇ।'],
          ['ਤੁਹਾਡੇ ਇਲਾਕੇ ਦਾ ਜੰਗਲਾਤ ਵਿਭਾਗ ਅਤੇ ਜੰਗਲੀ ਜੀਵ ਵਾਰਡਨ।', 'ਜੇ ਤੁਸੀਂ ਹੁੰਦਾ ਦੇਖੋ ਤਾਂ ਪੁਲਿਸ ਐਮਰਜੈਂਸੀ ਨੰਬਰ (ਭਾਰਤ ਵਿੱਚ 112)।', 'ਭਾਰਤ ਦਾ ਜੰਗਲੀ ਜੀਵ ਅਪਰਾਧ ਨਿਯੰਤਰਣ ਬਿਊਰੋ ਸੂਚਨਾ ਲੈਂਦਾ ਹੈ: ਉਸਦੀ ਸਰਕਾਰੀ ਵੈੱਬਸਾਈਟ ਤੇ ਦਿੱਤੇ ਸੰਪਰਕ ਦੀ ਵਰਤੋਂ ਕਰੋ।']],
        ['ਕੁਦਰਤ ਵਿੱਚ ਸਲੀਕੇ ਨਾਲ ਜਾਣਾ',
          'ਜਦੋਂ ਕੋਈ ਥਾਂ ਸੋਹਣੀ ਅਤੇ ਮਸ਼ਹੂਰ ਹੋ ਜਾਂਦੀ ਹੈ ਤਾਂ ਵੱਧ ਲੋਕ ਆਉਂਦੇ ਹਨ, ਅਤੇ ਭਲੇ ਲੋਕ ਵੀ ਅਣਜਾਣੇ ਵਿੱਚ ਨੁਕਸਾਨ ਕਰ ਸਕਦੇ ਹਨ। ਕੂੜਾ, ਸ਼ੋਰ, ਜਾਨਵਰਾਂ ਨੂੰ ਖੁਆਉਣਾ ਅਤੇ ਰਸਤੇ ਤੋਂ ਹਟ ਕੇ ਤੁਰਨਾ, ਸਭ ਮਿਲ ਕੇ ਅਸਰ ਪਾਉਂਦੇ ਹਨ। ਕੁਦਰਤ ਸਭ ਲਈ ਹੈ, ਇਸ ਲਈ ਇਸਨੂੰ ਇਸੇ ਤਰ੍ਹਾਂ ਬਣਾਈ ਰੱਖਣ ਵਿੱਚ ਸਭ ਦਾ ਹਿੱਸਾ ਹੈ।',
          ['ਆਪਣਾ ਸਾਰਾ ਕੂੜਾ ਘਰ ਲੈ ਜਾਓ, ਫਲਾਂ ਦੇ ਛਿਲਕੇ ਅਤੇ ਟਿਸ਼ੂ ਵੀ।', 'ਪਗਡੰਡੀ ਤੇ ਹੀ ਚੱਲੋ ਅਤੇ ਨਿਸ਼ਾਨ ਲੱਗੇ ਰਸਤਿਆਂ ਤੇ ਰਹੋ।', 'ਜੰਗਲੀ ਜਾਨਵਰਾਂ ਨੂੰ ਕਦੇ ਨਾ ਖੁਆਓ, ਅਤੇ ਫ਼ੋਟੋ ਜਾਂ ਵੀਡੀਓ ਲਈ ਵੀ ਸਤਿਕਾਰਯੋਗ ਦੂਰੀ ਰੱਖੋ।', 'ਸ਼ੋਰ ਘੱਟ ਰੱਖੋ, ਅਤੇ ਜੰਗਲੀ ਜੀਵਾਂ ਦੇ ਨੇੜੇ ਡਰੋਨ ਅਤੇ ਸਪੀਕਰ ਘਰ ਛੱਡ ਦਿਓ।', 'ਪੌਦੇ, ਪੱਥਰ, ਸਿੱਪੀਆਂ ਅਤੇ ਖੰਭ ਜਿੱਥੇ ਹਨ ਉੱਥੇ ਹੀ ਰਹਿਣ ਦਿਓ। ਸਿਰਫ਼ ਤਸਵੀਰਾਂ ਲਓ, ਸਿਰਫ਼ ਪੈਰਾਂ ਦੇ ਨਿਸ਼ਾਨ ਛੱਡੋ।', 'ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਥਾਂ ਬਾਰੇ ਫ਼ਿਲਮ ਬਣਾਓ ਜਾਂ ਪੋਸਟ ਕਰੋ ਤਾਂ ਲੋਕਾਂ ਨੂੰ ਇਹ ਵੀ ਦਿਖਾਓ ਕਿ ਉਸਦੀ ਸੰਭਾਲ ਕਿਵੇਂ ਕਰਨੀ ਹੈ।'],
          ['ਪਾਰਕ ਜਾਂ ਜੰਗਲ ਦਾ ਸਟਾਫ਼, ਜਾਂ ਸਥਾਨਕ ਜੰਗਲਾਤ ਵਿਭਾਗ, ਜੇ ਤੁਸੀਂ ਨੁਕਸਾਨ ਜਾਂ ਕਿਸੇ ਨੂੰ ਮੁਸ਼ਕਲ ਵਿੱਚ ਦੇਖੋ।', 'ਤੁਹਾਡੀ ਸਥਾਨਕ ਨਗਰ ਸੰਸਥਾ, ਜੇ ਕੋਈ ਜਨਤਕ ਥਾਂ ਕੂੜੇ ਨਾਲ ਭਰੀ ਹੋਵੇ।']],
        ['ਸਾਡੇ ਸ਼ਹਿਰ, ਸਾਡੇ ਦਰਿਆ ਅਤੇ ਸੜਕ ਦੇ ਜਾਨਵਰ',
          'ਦਰਿਆਵਾਂ ਅਤੇ ਜਾਨਵਰਾਂ ਨੂੰ ਜ਼ਿਆਦਾਤਰ ਨੁਕਸਾਨ ਇਨਸਾਨਾਂ ਦਾ ਕੀਤਾ ਹੋਇਆ ਹੈ, ਅਤੇ ਜ਼ਿਆਦਾਤਰ ਸ਼ਹਿਰਾਂ ਵਿੱਚ: ਨਾਲੀਆਂ ਵਿੱਚ ਵਹਿ ਕੇ ਜਾਣ ਵਾਲਾ ਕੂੜਾ, ਸਿੱਧਾ ਦਰਿਆ ਵਿੱਚ ਡਿੱਗਦਾ ਸੀਵਰੇਜ ਅਤੇ ਗੰਦਾ ਪਾਣੀ, ਸੜਕ ਦੇ ਜਾਨਵਰ ਜਿਨ੍ਹਾਂ ਨੂੰ ਭਜਾਇਆ ਜਾਂਦਾ ਹੈ, ਭੁੱਖਾ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ ਜਾਂ ਸੱਟ ਮਾਰੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਸ਼ਹਿਰ ਦੇ ਰੁੱਖ ਜੋ ਇੰਨੀ ਬੇਰਹਿਮੀ ਨਾਲ ਛਾਂਗੇ ਜਾਂਦੇ ਹਨ ਕਿ ਉਹ ਮਰ ਜਾਂਦੇ ਹਨ। ਚੰਗੀ ਗੱਲ ਇਹ ਹੈ ਕਿ ਇਸਨੂੰ ਪਲਟਣਾ ਵੀ ਇਨਸਾਨ ਦੇ ਹੀ ਹੱਥ ਵਿੱਚ ਹੈ, ਅਤੇ ਅਕਸਰ ਸ਼ੁਰੂਆਤ ਇੱਕ ਗੁਆਂਢੀ ਤੋਂ ਹੁੰਦੀ ਹੈ।',
          ['ਕੂੜੇਦਾਨ ਵਰਤੋ, ਆਪਣਾ ਕੂੜਾ ਘਰ ਲੈ ਜਾਓ, ਅਤੇ ਸੁੱਕਾ ਤੇ ਗਿੱਲਾ ਕੂੜਾ ਵੱਖ ਰੱਖੋ।', 'ਦਰਿਆ, ਨਾਲੀ ਜਾਂ ਰੇਲਿੰਗ ਦੇ ਪਾਰ ਕਦੇ ਕੁਝ ਨਾ ਸੁੱਟੋ, ਅਤੇ ਕਿਸੇ ਨੂੰ ਇੰਝ ਕਰਦੇ ਵੇਖੋ ਤਾਂ ਪਿਆਰ ਨਾਲ ਕਹੋ।', 'ਗਰਮੀ ਵਿੱਚ ਸੜਕ ਦੇ ਜਾਨਵਰਾਂ ਲਈ ਪਾਣੀ ਦਾ ਕੌਲਾ ਰੱਖੋ, ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਕਦੇ ਨਾ ਮਾਰੋ, ਨਾ ਭਜਾਓ, ਨਾ ਸੱਟ ਮਾਰੋ।', 'ਜਾਨਵਰਾਂ ਨੂੰ ਅਜਿਹਾ ਬਚਿਆ ਖਾਣਾ ਨਾ ਦਿਓ ਜੋ ਉਨ੍ਹਾਂ ਨੂੰ ਨੁਕਸਾਨ ਕਰੇ। ਜ਼ਖ਼ਮੀ ਜਾਨਵਰ ਨੂੰ ਪਸ਼ੂਆਂ ਦੇ ਡਾਕਟਰ ਜਾਂ ਕਿਸੇ ਭਰੋਸੇਮੰਦ ਬਚਾਅ ਸੰਸਥਾ ਕੋਲ ਲੈ ਜਾਓ।', 'ਜੇ ਤੁਹਾਡੇ ਨੇੜੇ ਕਿਸੇ ਰੁੱਖ ਨੂੰ ਬਹੁਤ ਬੇਰਹਿਮੀ ਨਾਲ ਛਾਂਗਿਆ ਜਾ ਰਿਹਾ ਹੈ, ਤਾਂ ਪੁੱਛੋ ਕਿ ਕੰਮ ਕਿਸ ਲਈ ਹੈ ਅਤੇ ਸਥਾਨਕ ਪ੍ਰਸ਼ਾਸਨ ਨੂੰ ਦੱਸੋ।', 'ਆਪਣੀ ਸੁਸਾਇਟੀ ਜਾਂ ਸਥਾਨਕ ਸੰਸਥਾ ਦੀ ਇਜਾਜ਼ਤ ਨਾਲ ਆਪਣੇ ਘਰ ਜਾਂ ਇਮਾਰਤ ਦੇ ਬਾਹਰ ਇੱਕ ਦੇਸੀ ਰੁੱਖ ਲਗਾਓ ਅਤੇ ਉਸਨੂੰ ਪਾਣੀ ਦਿਓ।'],
          ['ਕੂੜੇ, ਬੰਦ ਨਾਲੀਆਂ ਅਤੇ ਸ਼ਹਿਰ ਦੇ ਰੁੱਖਾਂ ਲਈ ਤੁਹਾਡਾ ਨਗਰ ਨਿਗਮ ਜਾਂ ਸਥਾਨਕ ਸੰਸਥਾ।', 'ਕੂੜੇ ਦੀ ਸ਼ਿਕਾਇਤ ਲਈ ਭਾਰਤ ਸਰਕਾਰ ਦੀ ਸਵੱਛਤਾ ਐਪ।', 'ਜਦੋਂ ਕੋਈ ਨਾਲਾ ਜਾਂ ਕਾਰਖ਼ਾਨਾ ਦਰਿਆ ਵਿੱਚ ਸੀਵਰੇਜ ਜਾਂ ਕੂੜਾ ਪਾ ਰਿਹਾ ਹੋਵੇ, ਤਾਂ ਰਾਜ ਪ੍ਰਦੂਸ਼ਣ ਕੰਟਰੋਲ ਬੋਰਡ।', 'ਜਾਨਵਰਾਂ ਉੱਤੇ ਜ਼ੁਲਮ ਲਈ ਕੋਈ ਸਥਾਨਕ ਪਸ਼ੂ ਭਲਾਈ ਸੰਸਥਾ ਜਾਂ ਭਾਰਤੀ ਪਸ਼ੂ ਭਲਾਈ ਬੋਰਡ। ਭਾਰਤ ਵਿੱਚ ਪਸ਼ੂ ਜ਼ੁਲਮ ਰੋਕਥਾਮ ਐਕਟ, 1960 ਅਧੀਨ ਜਾਨਵਰਾਂ ਉੱਤੇ ਜ਼ੁਲਮ ਅਪਰਾਧ ਹੈ।', 'ਜਦੋਂ ਰੁੱਖ ਗੈਰ-ਕਾਨੂੰਨੀ ਢੰਗ ਨਾਲ ਜਾਂ ਬਹੁਤ ਬੇਰਹਿਮੀ ਨਾਲ ਕੱਟੇ ਜਾਂ ਛਾਂਗੇ ਜਾ ਰਹੇ ਹੋਣ, ਤਾਂ ਜੰਗਲਾਤ ਵਿਭਾਗ ਜਾਂ ਸਥਾਨਕ ਰੁੱਖ ਅਧਿਕਾਰੀ।']]
      ]
    }
  };

  var lang = 'en';
  try { lang = localStorage.getItem('ke-lang') || 'en'; } catch (e) { /* storage may be off */ }
  if (!UI[lang] && lang !== 'en') lang = 'en';
  var t = function (en) { return (UI[lang] && UI[lang][en]) || en; };

  // remember the English text of an element the first time, so it can always go back
  function put(el, text) {
    if (el.getAttribute('data-en') === null) el.setAttribute('data-en', el.textContent);
    el.textContent = lang === 'en' ? el.getAttribute('data-en') : text;
  }
  function apply() {
    panel.setAttribute('lang', lang === 'en' ? 'en' : lang);
    panel.querySelectorAll('[data-t], .grow-panel button:not(.stage-back):not(.fact-close), button, .action-title, .learn h4, .learn-head h3, .lang-row span').forEach(function (el) {
      if (el.closest('select') || el.querySelector('*')) return;
      if (el.getAttribute('data-en') === null) el.setAttribute('data-en', el.textContent.trim());
      var en = el.getAttribute('data-en');
      el.textContent = lang === 'en' ? en : t(en);
    });
    var L = LEARN[lang], intro = panel.querySelector('.learn-intro');
    if (intro) put(intro, L ? L.intro : '');
    panel.querySelectorAll('.learn-topic').forEach(function (topic, i) {
      var tr = L && L.topics[i];
      var items = [topic.querySelector('summary'), topic.querySelector('p')].concat(Array.prototype.slice.call(topic.querySelectorAll('li')));
      var texts = tr ? [tr[0], tr[1]].concat(tr[2], tr[3]) : [];
      items.forEach(function (el, j) { if (el) put(el, texts[j] || ''); });
    });
    listeners.forEach(function (f) { try { f(lang); } catch (e) { /* ignore */ } });
    if (window.keGrow && window.keGrow.refresh) window.keGrow.refresh();
  }
  function setLang(l) {
    lang = UI[l] || l === 'en' ? l : 'en';
    try { localStorage.setItem('ke-lang', lang); } catch (e) { /* ignore */ }
    var sel = panel.querySelector('[data-grow="lang"]');
    if (sel) sel.value = lang;
    apply();
  }

  window.keI18n = { t: t, get lang() { return lang; }, setLang: setLang, apply: apply, onChange: function (f) { listeners.push(f); } };
  var sel = panel.querySelector('[data-grow="lang"]');
  if (sel) { sel.value = lang; sel.addEventListener('change', function () { setLang(sel.value); }); }
  apply();
})();
