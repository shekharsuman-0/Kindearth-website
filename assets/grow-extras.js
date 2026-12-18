/* Extras for Grow Mode: "Did you know?" cards, gentle goals, a weekly real-world action,
   and a picture of your forest to save or share. It only listens to the game; nothing is sent anywhere. */
(function () {
  var G = window.keGrow, I = window.keI18n;
  if (!G || !I) return;
  var panel = G.panel;
  var lang = function () { return I.lang; };
  var pickL = function (o) { return o[lang()] || o.en; };

  /* ---------- Did you know? ---------- */
  var F = function (en, hi, pa) { return { en: en, hi: hi, pa: pa }; };
  var FACTS = {
    bird: F(['Birds', 'Birds spread seeds in their droppings, planting new trees without anyone noticing.'], ['पक्षी', 'पक्षी अपनी बीट में बीज फैलाते हैं और किसी को पता चले बिना नए पेड़ उगा देते हैं।'], ['ਪੰਛੀ', 'ਪੰਛੀ ਆਪਣੀ ਬਿੱਠ ਵਿੱਚ ਬੀਜ ਫੈਲਾਉਂਦੇ ਹਨ ਅਤੇ ਕਿਸੇ ਨੂੰ ਪਤਾ ਲੱਗੇ ਬਿਨਾਂ ਨਵੇਂ ਰੁੱਖ ਉਗਾ ਦਿੰਦੇ ਹਨ।']),
    butterfly: F(['Butterflies', 'Butterflies pollinate flowers, and they like clean, healthy meadows.'], ['तितलियाँ', 'तितलियाँ फूलों का परागण करती हैं और साफ़, स्वस्थ घास के मैदानों को पसंद करती हैं।'], ['ਤਿਤਲੀਆਂ', 'ਤਿਤਲੀਆਂ ਫੁੱਲਾਂ ਦਾ ਪਰਾਗਣ ਕਰਦੀਆਂ ਹਨ ਅਤੇ ਸਾਫ਼, ਸਿਹਤਮੰਦ ਮੈਦਾਨਾਂ ਨੂੰ ਪਸੰਦ ਕਰਦੀਆਂ ਹਨ।']),
    rabbit: F(['Rabbits', 'Rabbits keep grass short, and they are food for foxes and owls, so many animals depend on them.'], ['खरगोश', 'खरगोश घास को छोटा रखते हैं, और लोमड़ी व उल्लू उन्हें खाते हैं, इसलिए कई जानवर उन पर निर्भर हैं।'], ['ਖਰਗੋਸ਼', 'ਖਰਗੋਸ਼ ਘਾਹ ਨੂੰ ਛੋਟਾ ਰੱਖਦੇ ਹਨ, ਅਤੇ ਲੂੰਬੜੀ ਤੇ ਉੱਲੂ ਉਨ੍ਹਾਂ ਨੂੰ ਖਾਂਦੇ ਹਨ, ਇਸ ਲਈ ਕਈ ਜਾਨਵਰ ਉਨ੍ਹਾਂ ਤੇ ਨਿਰਭਰ ਹਨ।']),
    parrot: F(['Parrots', 'Many parrots nest in tree holes, so they need old trees to live in.'], ['तोते', 'कई तोते पेड़ों के खोखलों में घोंसला बनाते हैं, इसलिए उन्हें पुराने पेड़ चाहिए।'], ['ਤੋਤੇ', 'ਕਈ ਤੋਤੇ ਰੁੱਖਾਂ ਦੇ ਖੋਖਲਿਆਂ ਵਿੱਚ ਆਲ੍ਹਣਾ ਬਣਾਉਂਦੇ ਹਨ, ਇਸ ਲਈ ਉਨ੍ਹਾਂ ਨੂੰ ਪੁਰਾਣੇ ਰੁੱਖ ਚਾਹੀਦੇ ਹਨ।']),
    squirrel: F(['Squirrels', 'Squirrels forget where they buried some seeds, and those seeds grow into new trees.'], ['गिलहरियाँ', 'गिलहरियाँ कुछ बीज दबाकर भूल जाती हैं, और वे बीज नए पेड़ बन जाते हैं।'], ['ਗਿਲਹਿਰੀਆਂ', 'ਗਿਲਹਿਰੀਆਂ ਕੁਝ ਬੀਜ ਦੱਬ ਕੇ ਭੁੱਲ ਜਾਂਦੀਆਂ ਹਨ, ਅਤੇ ਉਹ ਬੀਜ ਨਵੇਂ ਰੁੱਖ ਬਣ ਜਾਂਦੇ ਹਨ।']),
    deer: F(['Deer', 'Tigers and leopards need deer to eat, and deer need healthy forest and grass. One thing leads to another.'], ['हिरण', 'बाघ और तेंदुओं को खाने के लिए हिरण चाहिए, और हिरणों को स्वस्थ जंगल और घास। एक चीज़ दूसरी से जुड़ी है।'], ['ਹਿਰਨ', 'ਬਾਘ ਅਤੇ ਤੇਂਦੂਏ ਨੂੰ ਖਾਣ ਲਈ ਹਿਰਨ ਚਾਹੀਦੇ ਹਨ, ਅਤੇ ਹਿਰਨਾਂ ਨੂੰ ਸਿਹਤਮੰਦ ਜੰਗਲ ਅਤੇ ਘਾਹ। ਇੱਕ ਚੀਜ਼ ਦੂਜੀ ਨਾਲ ਜੁੜੀ ਹੈ।']),
    peacock: F(['Peacocks', 'Peacocks sleep up in tall trees at night, so they need trees as well as open ground.'], ['मोर', 'मोर रात को ऊँचे पेड़ों पर सोते हैं, इसलिए उन्हें खुली ज़मीन के साथ पेड़ भी चाहिए।'], ['ਮੋਰ', 'ਮੋਰ ਰਾਤ ਨੂੰ ਉੱਚੇ ਰੁੱਖਾਂ ਤੇ ਸੌਂਦੇ ਹਨ, ਇਸ ਲਈ ਉਨ੍ਹਾਂ ਨੂੰ ਖੁੱਲ੍ਹੀ ਜ਼ਮੀਨ ਦੇ ਨਾਲ ਰੁੱਖ ਵੀ ਚਾਹੀਦੇ ਹਨ।']),
    fox: F(['Foxes', 'Foxes eat rodents and insects, which helps protect crops and forests.'], ['लोमड़ियाँ', 'लोमड़ियाँ चूहे और कीड़े खाती हैं, जिससे फ़सलें और जंगल बचे रहते हैं।'], ['ਲੂੰਬੜੀਆਂ', 'ਲੂੰਬੜੀਆਂ ਚੂਹੇ ਅਤੇ ਕੀੜੇ ਖਾਂਦੀਆਂ ਹਨ, ਜਿਸ ਨਾਲ ਫ਼ਸਲਾਂ ਅਤੇ ਜੰਗਲ ਬਚੇ ਰਹਿੰਦੇ ਹਨ।']),
    monkey: F(['Monkeys', 'Monkeys eat fruit and carry seeds as they travel, so they help forests spread.'], ['बंदर', 'बंदर फल खाते हैं और सफ़र में बीज ले जाते हैं, इसलिए वे जंगल फैलाने में मदद करते हैं।'], ['ਬਾਂਦਰ', 'ਬਾਂਦਰ ਫਲ ਖਾਂਦੇ ਹਨ ਅਤੇ ਸਫ਼ਰ ਵਿੱਚ ਬੀਜ ਲੈ ਜਾਂਦੇ ਹਨ, ਇਸ ਲਈ ਉਹ ਜੰਗਲ ਫੈਲਾਉਣ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ।']),
    owl: F(['Owls', 'Owls hunt rodents at night, and many nest in hollows of old trees.'], ['उल्लू', 'उल्लू रात को चूहों का शिकार करते हैं, और कई पुराने पेड़ों के खोखलों में घोंसला बनाते हैं।'], ['ਉੱਲੂ', 'ਉੱਲੂ ਰਾਤ ਨੂੰ ਚੂਹਿਆਂ ਦਾ ਸ਼ਿਕਾਰ ਕਰਦੇ ਹਨ, ਅਤੇ ਕਈ ਪੁਰਾਣੇ ਰੁੱਖਾਂ ਦੇ ਖੋਖਲਿਆਂ ਵਿੱਚ ਆਲ੍ਹਣਾ ਬਣਾਉਂਦੇ ਹਨ।']),
    elephant: F(['Elephants', 'Elephants carry seeds over long distances, and they need long safe paths between forests.'], ['हाथी', 'हाथी बीजों को दूर-दूर तक ले जाते हैं, और उन्हें जंगलों के बीच लंबे सुरक्षित रास्ते चाहिए।'], ['ਹਾਥੀ', 'ਹਾਥੀ ਬੀਜਾਂ ਨੂੰ ਦੂਰ-ਦੂਰ ਤੱਕ ਲੈ ਜਾਂਦੇ ਹਨ, ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਜੰਗਲਾਂ ਵਿਚਕਾਰ ਲੰਮੇ ਸੁਰੱਖਿਅਤ ਰਸਤੇ ਚਾਹੀਦੇ ਹਨ।']),
    hornbill: F(['Hornbills', 'Hornbills spread forest tree seeds and nest in big, old tree cavities.'], ['धनेश', 'धनेश जंगल के पेड़ों के बीज फैलाते हैं और बड़े, पुराने पेड़ों के खोखलों में घोंसला बनाते हैं।'], ['ਧਨੇਸ਼', 'ਧਨੇਸ਼ ਜੰਗਲ ਦੇ ਰੁੱਖਾਂ ਦੇ ਬੀਜ ਫੈਲਾਉਂਦੇ ਹਨ ਅਤੇ ਵੱਡੇ, ਪੁਰਾਣੇ ਰੁੱਖਾਂ ਦੇ ਖੋਖਲਿਆਂ ਵਿੱਚ ਆਲ੍ਹਣਾ ਬਣਾਉਂਦੇ ਹਨ।']),
    tiger: F(['Tigers', 'Where tigers live, there is usually a healthy forest with plenty of prey and water.'], ['बाघ', 'जहाँ बाघ रहते हैं, वहाँ आमतौर पर पर्याप्त शिकार और पानी वाला स्वस्थ जंगल होता है।'], ['ਬਾਘ', 'ਜਿੱਥੇ ਬਾਘ ਰਹਿੰਦੇ ਹਨ, ਉੱਥੇ ਆਮ ਤੌਰ ਤੇ ਕਾਫ਼ੀ ਸ਼ਿਕਾਰ ਅਤੇ ਪਾਣੀ ਵਾਲਾ ਸਿਹਤਮੰਦ ਜੰਗਲ ਹੁੰਦਾ ਹੈ।']),
    fawn: F(['A fawn', 'Young deer hide quietly in the undergrowth while their mothers feed.'], ['हिरण का बच्चा', 'हिरण के बच्चे चुपचाप झाड़ियों में छिपे रहते हैं जब तक उनकी माँ चरती है।'], ['ਹਿਰਨ ਦਾ ਬੱਚਾ', 'ਹਿਰਨ ਦੇ ਬੱਚੇ ਚੁੱਪਚਾਪ ਝਾੜੀਆਂ ਵਿੱਚ ਲੁਕੇ ਰਹਿੰਦੇ ਹਨ ਜਦੋਂ ਤੱਕ ਉਨ੍ਹਾਂ ਦੀ ਮਾਂ ਚਰਦੀ ਹੈ।']),
    fish: F(['Fish', 'Fish need clean, oxygen-rich water. Plastic and mud make it harder for them to breathe.'], ['मछलियाँ', 'मछलियों को साफ़, ऑक्सीजन वाला पानी चाहिए। प्लास्टिक और कीचड़ से उनका साँस लेना मुश्किल हो जाता है।'], ['ਮੱਛੀਆਂ', 'ਮੱਛੀਆਂ ਨੂੰ ਸਾਫ਼, ਆਕਸੀਜਨ ਵਾਲਾ ਪਾਣੀ ਚਾਹੀਦਾ ਹੈ। ਪਲਾਸਟਿਕ ਅਤੇ ਚਿੱਕੜ ਨਾਲ ਉਨ੍ਹਾਂ ਲਈ ਸਾਹ ਲੈਣਾ ਔਖਾ ਹੋ ਜਾਂਦਾ ਹੈ।']),
    silver: F(['A shoal of fish', 'Many small fish swim in shoals for safety, and they are food for birds, otters and bigger fish.'], ['मछलियों का झुंड', 'कई छोटी मछलियाँ सुरक्षा के लिए झुंड में तैरती हैं, और वे पक्षियों, ऊदबिलावों और बड़ी मछलियों का भोजन हैं।'], ['ਮੱਛੀਆਂ ਦਾ ਝੁੰਡ', 'ਕਈ ਛੋਟੀਆਂ ਮੱਛੀਆਂ ਸੁਰੱਖਿਆ ਲਈ ਝੁੰਡ ਵਿੱਚ ਤੈਰਦੀਆਂ ਹਨ, ਅਤੇ ਉਹ ਪੰਛੀਆਂ, ਊਦਬਿਲਾਵਾਂ ਅਤੇ ਵੱਡੀਆਂ ਮੱਛੀਆਂ ਦਾ ਭੋਜਨ ਹਨ।']),
    frog: F(['Frogs', 'Frogs breathe partly through their skin, so they are an early warning of polluted water.'], ['मेंढक', 'मेंढक आंशिक रूप से त्वचा से साँस लेते हैं, इसलिए वे प्रदूषित पानी की पहली चेतावनी हैं।'], ['ਡੱਡੂ', 'ਡੱਡੂ ਅੰਸ਼ਕ ਤੌਰ ਤੇ ਚਮੜੀ ਰਾਹੀਂ ਸਾਹ ਲੈਂਦੇ ਹਨ, ਇਸ ਲਈ ਉਹ ਪ੍ਰਦੂਸ਼ਿਤ ਪਾਣੀ ਦੀ ਪਹਿਲੀ ਚੇਤਾਵਨੀ ਹਨ।']),
    duck: F(['Ducks', 'Ducks like calm, clean water with plants, and they carry plant seeds between ponds.'], ['बत्तखें', 'बत्तखों को पौधों वाला शांत, साफ़ पानी पसंद है, और वे तालाबों के बीच पौधों के बीज ले जाती हैं।'], ['ਬਤਖ਼ਾਂ', 'ਬਤਖ਼ਾਂ ਨੂੰ ਪੌਦਿਆਂ ਵਾਲਾ ਸ਼ਾਂਤ, ਸਾਫ਼ ਪਾਣੀ ਪਸੰਦ ਹੈ, ਅਤੇ ਉਹ ਛੱਪੜਾਂ ਵਿਚਕਾਰ ਪੌਦਿਆਂ ਦੇ ਬੀਜ ਲੈ ਜਾਂਦੀਆਂ ਹਨ।']),
    lotus: F(['Lotus', 'Lotus grows in still, clean water, and its leaves give shade and shelter to fish and frogs.'], ['कमल', 'कमल ठहरे, साफ़ पानी में उगता है, और उसके पत्ते मछलियों और मेंढकों को छाया और आसरा देते हैं।'], ['ਕਮਲ', 'ਕਮਲ ਖੜ੍ਹੇ, ਸਾਫ਼ ਪਾਣੀ ਵਿੱਚ ਉੱਗਦਾ ਹੈ, ਅਤੇ ਉਸਦੇ ਪੱਤੇ ਮੱਛੀਆਂ ਤੇ ਡੱਡੂਆਂ ਨੂੰ ਛਾਂ ਅਤੇ ਆਸਰਾ ਦਿੰਦੇ ਹਨ।']),
    bluefish: F(['Colourful fish', 'Colourful fish are most at home in clear water with plants to hide in.'], ['रंगीन मछलियाँ', 'रंगीन मछलियाँ पौधों वाले साफ़ पानी में सबसे ज़्यादा सहज रहती हैं।'], ['ਰੰਗੀਨ ਮੱਛੀਆਂ', 'ਰੰਗੀਨ ਮੱਛੀਆਂ ਪੌਦਿਆਂ ਵਾਲੇ ਸਾਫ਼ ਪਾਣੀ ਵਿੱਚ ਸਭ ਤੋਂ ਵੱਧ ਸਹਿਜ ਰਹਿੰਦੀਆਂ ਹਨ।']),
    turtle: F(['Turtles', 'Turtles help clean rivers, and they need quiet sandy banks to lay their eggs.'], ['कछुए', 'कछुए नदियों को साफ़ रखने में मदद करते हैं, और अंडे देने के लिए उन्हें शांत रेतीले किनारे चाहिए।'], ['ਕੱਛੂ', 'ਕੱਛੂ ਦਰਿਆਵਾਂ ਨੂੰ ਸਾਫ਼ ਰੱਖਣ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ, ਅਤੇ ਆਂਡੇ ਦੇਣ ਲਈ ਉਨ੍ਹਾਂ ਨੂੰ ਸ਼ਾਂਤ ਰੇਤਲੇ ਕਿਨਾਰੇ ਚਾਹੀਦੇ ਹਨ।']),
    kingfisher: F(['Kingfishers', 'A kingfisher needs clear water to spot fish from above.'], ['किंगफ़िशर', 'किंगफ़िशर को ऊपर से मछली देखने के लिए साफ़ पानी चाहिए।'], ['ਕਿੰਗਫ਼ਿਸ਼ਰ', 'ਕਿੰਗਫ਼ਿਸ਼ਰ ਨੂੰ ਉੱਪਰੋਂ ਮੱਛੀ ਦੇਖਣ ਲਈ ਸਾਫ਼ ਪਾਣੀ ਚਾਹੀਦਾ ਹੈ।']),
    rohu: F(['Big river fish', 'Big river fish need deep, clean pools and a free-flowing river to travel and breed.'], ['बड़ी नदी की मछलियाँ', 'बड़ी नदी की मछलियों को गहरे, साफ़ गड्ढे और बहती नदी चाहिए, ताकि वे सफ़र और प्रजनन कर सकें।'], ['ਵੱਡੇ ਦਰਿਆ ਦੀਆਂ ਮੱਛੀਆਂ', 'ਵੱਡੇ ਦਰਿਆ ਦੀਆਂ ਮੱਛੀਆਂ ਨੂੰ ਡੂੰਘੇ, ਸਾਫ਼ ਪਾਣੀ ਦੇ ਟੋਏ ਅਤੇ ਵਗਦਾ ਦਰਿਆ ਚਾਹੀਦਾ ਹੈ, ਤਾਂ ਜੋ ਉਹ ਸਫ਼ਰ ਅਤੇ ਪ੍ਰਜਨਨ ਕਰ ਸਕਣ।']),
    heron: F(['Herons', 'Herons wade in calm shallows, and they stay only where fish are plentiful.'], ['बगुले', 'बगुले शांत उथले पानी में चलते हैं, और वहीं रहते हैं जहाँ मछलियाँ भरपूर हों।'], ['ਬਗਲੇ', 'ਬਗਲੇ ਸ਼ਾਂਤ ਡੂੰਘੇ ਨਾ ਪਾਣੀ ਵਿੱਚ ਤੁਰਦੇ ਹਨ, ਅਤੇ ਉੱਥੇ ਹੀ ਰਹਿੰਦੇ ਹਨ ਜਿੱਥੇ ਮੱਛੀਆਂ ਭਰਪੂਰ ਹੋਣ।']),
    otter: F(['Otters', 'Otters are a sign of a healthy river: they need clean water, plenty of fish and quiet banks.'], ['ऊदबिलाव', 'ऊदबिलाव स्वस्थ नदी की निशानी हैं: उन्हें साफ़ पानी, ढेर सारी मछलियाँ और शांत किनारे चाहिए।'], ['ਊਦਬਿਲਾਵ', 'ਊਦਬਿਲਾਵ ਸਿਹਤਮੰਦ ਦਰਿਆ ਦੀ ਨਿਸ਼ਾਨੀ ਹਨ: ਉਨ੍ਹਾਂ ਨੂੰ ਸਾਫ਼ ਪਾਣੀ, ਬਹੁਤ ਸਾਰੀਆਂ ਮੱਛੀਆਂ ਅਤੇ ਸ਼ਾਂਤ ਕਿਨਾਰੇ ਚਾਹੀਦੇ ਹਨ।']),
    dolphin: F(['River dolphins', 'River dolphins need deep, clean, free-flowing water, and pollution and noisy boats hurt them.'], ['नदी की डॉल्फ़िन', 'नदी की डॉल्फ़िन को गहरा, साफ़, बहता पानी चाहिए, और प्रदूषण व शोर करती नावें उन्हें नुकसान पहुँचाती हैं।'], ['ਦਰਿਆਈ ਡਾਲਫਿਨ', 'ਦਰਿਆਈ ਡਾਲਫਿਨ ਨੂੰ ਡੂੰਘਾ, ਸਾਫ਼, ਵਗਦਾ ਪਾਣੀ ਚਾਹੀਦਾ ਹੈ, ਅਤੇ ਪ੍ਰਦੂਸ਼ਣ ਤੇ ਸ਼ੋਰ ਕਰਦੀਆਂ ਕਿਸ਼ਤੀਆਂ ਉਨ੍ਹਾਂ ਨੂੰ ਨੁਕਸਾਨ ਪਹੁੰਚਾਉਂਦੀਆਂ ਹਨ।']),
    firefly: F(['Fireflies', 'Fireflies need dark, clean, damp places, and bright lights at night can confuse them.'], ['जुगनू', 'जुगनुओं को अँधेरी, साफ़, नम जगहें चाहिए, और रात की तेज़ रोशनी उन्हें भ्रमित कर सकती है।'], ['ਜੁਗਨੂੰ', 'ਜੁਗਨੂੰਆਂ ਨੂੰ ਹਨੇਰੀਆਂ, ਸਾਫ਼, ਸਿੱਲ੍ਹੀਆਂ ਥਾਵਾਂ ਚਾਹੀਦੀਆਂ ਹਨ, ਅਤੇ ਰਾਤ ਦੀ ਤੇਜ਼ ਰੋਸ਼ਨੀ ਉਨ੍ਹਾਂ ਨੂੰ ਉਲਝਾ ਸਕਦੀ ਹੈ।']),
    moth: F(['Moths', 'Moths pollinate night-blooming flowers while the bees are asleep.'], ['पतंगे', 'पतंगे रात में खिलने वाले फूलों का परागण करते हैं जब मधुमक्खियाँ सो रही होती हैं।'], ['ਪਤੰਗੇ', 'ਪਤੰਗੇ ਰਾਤ ਨੂੰ ਖਿੜਨ ਵਾਲੇ ਫੁੱਲਾਂ ਦਾ ਪਰਾਗਣ ਕਰਦੇ ਹਨ ਜਦੋਂ ਮਧੂ-ਮੱਖੀਆਂ ਸੁੱਤੀਆਂ ਹੁੰਦੀਆਂ ਹਨ।']),
    hedgehog: F(['Hedgehogs', 'Hedgehogs eat insects and slugs, which helps keep gardens and forests in balance.'], ['हेजहॉग', 'हेजहॉग कीड़े और घोंघे खाते हैं, जिससे बगीचे और जंगल संतुलित रहते हैं।'], ['ਹੇਜਹੌਗ', 'ਹੇਜਹੌਗ ਕੀੜੇ ਅਤੇ ਘੋਗੇ ਖਾਂਦੇ ਹਨ, ਜਿਸ ਨਾਲ ਬਾਗ਼ ਅਤੇ ਜੰਗਲ ਸੰਤੁਲਿਤ ਰਹਿੰਦੇ ਹਨ।']),
    bat: F(['Bats', 'Many bats pollinate flowers and spread seeds at night, and others eat huge numbers of insects.'], ['चमगादड़', 'कई चमगादड़ रात में फूलों का परागण करते हैं और बीज फैलाते हैं, और बाकी बहुत सारे कीड़े खाते हैं।'], ['ਚਮਗਿੱਦੜ', 'ਕਈ ਚਮਗਿੱਦੜ ਰਾਤ ਨੂੰ ਫੁੱਲਾਂ ਦਾ ਪਰਾਗਣ ਕਰਦੇ ਹਨ ਅਤੇ ਬੀਜ ਫੈਲਾਉਂਦੇ ਹਨ, ਅਤੇ ਬਾਕੀ ਬਹੁਤ ਸਾਰੇ ਕੀੜੇ ਖਾਂਦੇ ਹਨ।']),
    porcupine: F(['Porcupines', 'Porcupines are shy night animals that eat roots, fruit and bark.'], ['साही', 'साही शर्मीले रात के जानवर हैं जो जड़ें, फल और छाल खाते हैं।'], ['ਸੇਹ', 'ਸੇਹ ਸ਼ਰਮੀਲੇ ਰਾਤ ਦੇ ਜਾਨਵਰ ਹਨ ਜੋ ਜੜ੍ਹਾਂ, ਫਲ ਅਤੇ ਛਿੱਲ ਖਾਂਦੇ ਹਨ।']),
    wolf: F(['Wolves', 'Wolves keep grazers moving, which stops them from eating one place bare.'], ['भेड़िये', 'भेड़िये चरने वाले जानवरों को चलते रखते हैं, जिससे वे किसी एक जगह की घास खत्म नहीं कर पाते।'], ['ਬਘਿਆੜ', 'ਬਘਿਆੜ ਚਰਨ ਵਾਲੇ ਜਾਨਵਰਾਂ ਨੂੰ ਚਲਦੇ ਰੱਖਦੇ ਹਨ, ਜਿਸ ਨਾਲ ਉਹ ਕਿਸੇ ਇੱਕ ਥਾਂ ਦਾ ਘਾਹ ਖ਼ਤਮ ਨਹੀਂ ਕਰ ਪਾਉਂਦੇ।']),
    leopard: F(['Leopards', 'Leopards are quiet, adaptable night hunters that need cover and prey to survive.'], ['तेंदुए', 'तेंदुए शांत, अनुकूलनशील रात के शिकारी हैं, जिन्हें जीने के लिए आड़ और शिकार चाहिए।'], ['ਤੇਂਦੂਏ', 'ਤੇਂਦੂਏ ਸ਼ਾਂਤ, ਢਲ ਜਾਣ ਵਾਲੇ ਰਾਤ ਦੇ ਸ਼ਿਕਾਰੀ ਹਨ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਜਿਊਣ ਲਈ ਓਟ ਅਤੇ ਸ਼ਿਕਾਰ ਚਾਹੀਦਾ ਹੈ।']),
    nightjar: F(['Nightjars', 'Nightjars are well-camouflaged ground-nesters that catch moths and other insects at dusk and night.'], ['नाइटजार', 'नाइटजार ज़मीन पर घोंसला बनाने वाले, अच्छी तरह छिपने वाले पक्षी हैं जो शाम और रात को पतंगे और कीड़े पकड़ते हैं।'], ['ਨਾਈਟਜਾਰ', 'ਨਾਈਟਜਾਰ ਜ਼ਮੀਨ ਤੇ ਆਲ੍ਹਣਾ ਬਣਾਉਣ ਵਾਲੇ, ਚੰਗੀ ਤਰ੍ਹਾਂ ਲੁਕਣ ਵਾਲੇ ਪੰਛੀ ਹਨ ਜੋ ਸ਼ਾਮ ਅਤੇ ਰਾਤ ਨੂੰ ਪਤੰਗੇ ਤੇ ਕੀੜੇ ਫੜਦੇ ਹਨ।']),
    crocodile: F(['Crocodiles', 'Crocodiles need quiet river banks and sandbars to nest, which is why sand mining harms them.'], ['मगरमच्छ', 'मगरमच्छों को घोंसले के लिए शांत नदी किनारे और रेत के टीले चाहिए, इसीलिए रेत खनन उन्हें नुकसान पहुँचाता है।'], ['ਮਗਰਮੱਛ', 'ਮਗਰਮੱਛਾਂ ਨੂੰ ਆਲ੍ਹਣੇ ਲਈ ਸ਼ਾਂਤ ਦਰਿਆ ਕਿਨਾਰੇ ਅਤੇ ਰੇਤ ਦੇ ਟਿੱਲੇ ਚਾਹੀਦੇ ਹਨ, ਇਸੇ ਲਈ ਰੇਤ ਦੀ ਖੁਦਾਈ ਉਨ੍ਹਾਂ ਨੂੰ ਨੁਕਸਾਨ ਪਹੁੰਚਾਉਂਦੀ ਹੈ।'])
  };
  FACTS.goldfish = FACTS.bluefish;
  FACTS.treeMonkey = FACTS.monkey;
  FACTS.owlFly = FACTS.owl;

  var toast = panel.querySelector('.fact'), toastTitle = toast.querySelector('.fact-title'), toastText = toast.querySelector('.fact-text');
  var queue = [], showing = false, hideTimer, seen = {};
  function pump() {
    if (showing || !queue.length) return;
    var item = queue.shift();
    showing = true;
    toastTitle.textContent = item.title;
    toastText.textContent = item.text;
    toast.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(close, item.ms || 15000);
  }
  function close() { toast.hidden = true; showing = false; clearTimeout(hideTimer); setTimeout(pump, 500); }
  toast.querySelector('.fact-close').addEventListener('click', close);
  // other scripts can add their own cards
  window.keFacts = {
    push: function (title, text) { queue.push({ title: I.t('Did you know?') + ' · ' + title, text: text, ms: 16000 }); pump(); },
    busy: function () { return showing || queue.length > 0; }
  };
  function factFor(name) {
    var f = FACTS[name];
    if (!f) return null;
    var d = pickL(f);
    return { title: I.t('Did you know?') + ' · ' + d[0], text: d[1] };
  }
  G.on('species', function (names) {
    names.forEach(function (n) {
      if (seen[n]) return;
      seen[n] = true;
      var it = factFor(n);
      if (it) queue.push(it);
    });
    pump();
  });
  // a few facts about the things the player stops
  var THREAT_FACTS = {
    dozer: F(['Soil', 'Tree roots hold soil on a slope. Without them, rain washes the soil into rivers.'], ['मिट्टी', 'पेड़ों की जड़ें ढलान पर मिट्टी को थामती हैं। उनके बिना बारिश मिट्टी को नदियों में बहा देती है।'], ['ਮਿੱਟੀ', 'ਰੁੱਖਾਂ ਦੀਆਂ ਜੜ੍ਹਾਂ ਢਲਾਣ ਤੇ ਮਿੱਟੀ ਨੂੰ ਫੜ ਕੇ ਰੱਖਦੀਆਂ ਹਨ। ਉਨ੍ਹਾਂ ਤੋਂ ਬਿਨਾਂ ਮੀਂਹ ਮਿੱਟੀ ਨੂੰ ਦਰਿਆਵਾਂ ਵਿੱਚ ਵਹਾ ਦਿੰਦਾ ਹੈ।']),
    dredger: F(['River sand', 'Sand on a riverbed filters water and gives fish and turtles a place to breed.'], ['नदी की रेत', 'नदी के तल की रेत पानी को छानती है और मछलियों व कछुओं को प्रजनन की जगह देती है।'], ['ਦਰਿਆ ਦੀ ਰੇਤ', 'ਦਰਿਆ ਦੇ ਤਲ ਦੀ ਰੇਤ ਪਾਣੀ ਨੂੰ ਛਾਣਦੀ ਹੈ ਅਤੇ ਮੱਛੀਆਂ ਤੇ ਕੱਛੂਆਂ ਨੂੰ ਬੱਚੇ ਪੈਦਾ ਕਰਨ ਦੀ ਥਾਂ ਦਿੰਦੀ ਹੈ।'])
  };
  G.on('machine', function (id) {
    var f = THREAT_FACTS[id];
    if (!f) return;
    var d = pickL(f);
    queue.push({ title: I.t('Did you know?') + ' · ' + d[0], text: d[1] });
    pump();
  });

  /* ---------- gentle goals ---------- */
  var count = { scared: 0, guided: 0, fireOut: 0 }, gone = {}, steady = 0, goalIdx = 0, lastPlanted = 0, last = null;
  var GOALS = [
    F('Plant 10 trees', '10 पेड़ लगाएँ', '10 ਰੁੱਖ ਲਗਾਓ'),
    F('Bring back 3 kinds of fish', '3 तरह की मछलियाँ वापस लाएँ', '3 ਕਿਸਮਾਂ ਦੀਆਂ ਮੱਛੀਆਂ ਵਾਪਸ ਲਿਆਓ'),
    F('Send the bulldozers away', 'बुलडोज़रों को भगाएँ', 'ਬੁਲਡੋਜ਼ਰਾਂ ਨੂੰ ਭਜਾਓ'),
    F('Chase off a poacher', 'एक शिकारी को भगाएँ', 'ਇੱਕ ਸ਼ਿਕਾਰੀ ਨੂੰ ਭਜਾਓ'),
    F('Keep the forest above 60% healthy for a minute', 'जंगल को एक मिनट तक 60% से ऊपर स्वस्थ रखें', 'ਜੰਗਲ ਨੂੰ ਇੱਕ ਮਿੰਟ ਲਈ 60% ਤੋਂ ਉੱਪਰ ਸਿਹਤਮੰਦ ਰੱਖੋ'),
    F('Guide a visitor kindly', 'किसी आगंतुक को प्यार से समझाएँ', 'ਕਿਸੇ ਮਹਿਮਾਨ ਨੂੰ ਪਿਆਰ ਨਾਲ ਸਮਝਾਓ'),
    F('Bring back the tiger', 'बाघ को वापस लाएँ', 'ਬਾਘ ਨੂੰ ਵਾਪਸ ਲਿਆਓ'),
    F('Put out a forest fire', 'जंगल की आग बुझाएँ', 'ਜੰਗਲ ਦੀ ਅੱਗ ਬੁਝਾਓ')
  ];
  var CHECKS = [
    function (s) { return s.planted >= 10; },
    function (s) { return s.fish >= 3; },
    function () { return !!gone.dozer; },
    function () { return count.scared >= 1; },
    function () { return steady >= 60; },
    function () { return count.guided >= 1; },
    function (s) { return s.names.indexOf('tiger') >= 0; },
    function () { return count.fireOut >= 1; }
  ];
  var goalLine = panel.querySelector('.grow-goal');
  function showGoal() {
    goalLine.textContent = goalIdx < GOALS.length ? I.t('Goal') + ': ' + pickL(GOALS[goalIdx]) : I.t('All goals complete. Keep caring for it.');
  }
  G.on('poacher:scared', function () { count.scared++; });
  G.on('tourist:guided', function () { count.guided++; });
  G.on('fire:out', function (d) { if (!d.rain) count.fireOut++; });
  G.on('machine', function (id) { gone[id] = true; });
  G.on('tick', function (s) {
    if (last && s.planted < lastPlanted) { count = { scared: 0, guided: 0, fireOut: 0 }; gone = {}; steady = 0; goalIdx = 0; seen = {}; queue = []; close(); }
    lastPlanted = s.planted; last = s;
    steady = s.land >= 0.6 ? steady + 1 : 0;
    // a finished goal is never lost, and several can be finished in a single second
    var guard = 0;
    while (goalIdx < GOALS.length && CHECKS[goalIdx](s) && guard++ < GOALS.length) {
      queue.push({ title: I.t('Goal complete'), text: pickL(GOALS[goalIdx]), ms: 9000 });
      goalIdx++;
    }
    pump();
    showGoal();
  });

  /* ---------- this week, do one real thing ---------- */
  var WEEK = [
    F('Carry a cloth bag and say no to one plastic bag every day.', 'कपड़े का थैला साथ रखें और रोज़ एक प्लास्टिक थैली को ना कहें।', 'ਕੱਪੜੇ ਦਾ ਥੈਲਾ ਨਾਲ ਰੱਖੋ ਅਤੇ ਰੋਜ਼ ਇੱਕ ਪਲਾਸਟਿਕ ਦੇ ਲਿਫ਼ਾਫ਼ੇ ਨੂੰ ਨਾਂਹ ਕਹੋ।'),
    F('Plant or water one tree near you, and ask a neighbour to join.', 'अपने पास एक पेड़ लगाएँ या उसे पानी दें, और किसी पड़ोसी को साथ आने को कहें।', 'ਆਪਣੇ ਨੇੜੇ ਇੱਕ ਰੁੱਖ ਲਗਾਓ ਜਾਂ ਉਸਨੂੰ ਪਾਣੀ ਦਿਓ, ਅਤੇ ਕਿਸੇ ਗੁਆਂਢੀ ਨੂੰ ਨਾਲ ਆਉਣ ਲਈ ਕਹੋ।'),
    F('Pick up ten pieces of litter on your next walk.', 'अपनी अगली सैर पर दस कचरे के टुकड़े उठाएँ।', 'ਆਪਣੀ ਅਗਲੀ ਸੈਰ ਤੇ ਕੂੜੇ ਦੇ ਦਸ ਟੁਕੜੇ ਚੁੱਕੋ।'),
    F('Carry a refillable water bottle for a whole week.', 'पूरे हफ़्ते दोबारा भरने वाली पानी की बोतल साथ रखें।', 'ਪੂਰਾ ਹਫ਼ਤਾ ਦੁਬਾਰਾ ਭਰੀ ਜਾ ਸਕਣ ਵਾਲੀ ਪਾਣੀ ਦੀ ਬੋਤਲ ਨਾਲ ਰੱਖੋ।'),
    F('Find out which river or forest is closest to you, and who looks after it.', 'पता करें कि आपके सबसे नज़दीक कौन-सी नदी या जंगल है, और उसकी देखभाल कौन करता है।', 'ਪਤਾ ਕਰੋ ਕਿ ਤੁਹਾਡੇ ਸਭ ਤੋਂ ਨੇੜੇ ਕਿਹੜਾ ਦਰਿਆ ਜਾਂ ਜੰਗਲ ਹੈ, ਅਤੇ ਉਸਦੀ ਸੰਭਾਲ ਕੌਣ ਕਰਦਾ ਹੈ।'),
    F('Use recycled paper, or write on both sides of every page.', 'रीसाइकल किया हुआ कागज़ इस्तेमाल करें, या हर पन्ने के दोनों तरफ़ लिखें।', 'ਰੀਸਾਈਕਲ ਕੀਤਾ ਕਾਗਜ਼ ਵਰਤੋ, ਜਾਂ ਹਰ ਪੰਨੇ ਦੇ ਦੋਵੇਂ ਪਾਸੇ ਲਿਖੋ।'),
    F('Never feed wild animals, and tell one friend why.', 'जंगली जानवरों को कभी खाना न दें, और एक दोस्त को बताएँ कि क्यों।', 'ਜੰਗਲੀ ਜਾਨਵਰਾਂ ਨੂੰ ਕਦੇ ਖਾਣਾ ਨਾ ਦਿਓ, ਅਤੇ ਇੱਕ ਦੋਸਤ ਨੂੰ ਦੱਸੋ ਕਿ ਕਿਉਂ।'),
    F('Take a short walk without headphones and listen to the birds.', 'बिना हेडफ़ोन के थोड़ी सैर करें और पक्षियों को सुनें।', 'ਬਿਨਾਂ ਹੈੱਡਫ਼ੋਨ ਦੇ ਥੋੜ੍ਹੀ ਸੈਰ ਕਰੋ ਅਤੇ ਪੰਛੀਆਂ ਨੂੰ ਸੁਣੋ।')
  ];
  var weekText = panel.querySelector('.week-text'), weekBtn = panel.querySelector('[data-grow="week"]'), weekIdx = Math.floor(Math.random() * WEEK.length);
  function showWeek() { weekText.textContent = pickL(WEEK[weekIdx]); }
  weekBtn.addEventListener('click', function () { weekIdx = (weekIdx + 1 + Math.floor(Math.random() * (WEEK.length - 1))) % WEEK.length; showWeek(); });
  showWeek();
  I.onChange(function () { showWeek(); showGoal(); });
  showGoal();

  /* ---------- save a picture of your forest ---------- */
  var shareBtn = panel.querySelector('[data-grow="share"]');
  function savePicture() {
    var svg = G.svg, vb = svg.viewBox.baseVal;
    if (!vb || !vb.width) return;
    var st = G.state(), clone = svg.cloneNode(true);
    clone.querySelectorAll('.gone, .wither, .fading, .lifted-fade').forEach(function (n) { n.remove(); });
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', vb.width); clone.setAttribute('height', vb.height);
    var img = new Image();
    img.onload = function () {
      var cw = 1080, pad = 40, sw = cw - pad * 2, sh = Math.round(sw * vb.height / vb.width), ch = 150 + sh + 250;
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var g = c.getContext('2d'), night = st.night;
      g.fillStyle = night ? '#1c2420' : '#F5EFE6'; g.fillRect(0, 0, cw, ch);
      g.fillStyle = night ? '#F5EFE6' : '#4A3728'; g.textAlign = 'center';
      g.font = '600 52px Georgia, serif'; g.fillText('My KindEarth forest', cw / 2, 90);
      g.save(); g.beginPath();
      if (g.roundRect) g.roundRect(pad, 120, sw, sh, 28); else g.rect(pad, 120, sw, sh);
      g.clip(); g.drawImage(img, pad, 120, sw, sh); g.restore();
      var y = 120 + sh + 60;
      [['Forest', st.land, '#7E9266'], ['River', st.water, '#26686C'], ['Air', st.air, '#7fb6cc']].forEach(function (b, i) {
        var x = pad + i * (sw / 3), bw = sw / 3 - 24;
        g.textAlign = 'left'; g.font = '600 26px Arial, sans-serif'; g.fillStyle = night ? '#F5EFE6' : '#4A3728';
        g.fillText(I.t(b[0]) + '  ' + Math.round(b[1] * 100) + '%', x, y);
        g.fillStyle = night ? '#3a463f' : '#ddd3c2'; g.fillRect(x, y + 14, bw, 14);
        g.fillStyle = b[2]; g.fillRect(x, y + 14, bw * b[1], 14);
      });
      g.textAlign = 'center'; g.fillStyle = night ? '#c9c0b1' : '#7A6858'; g.font = '28px Arial, sans-serif';
      g.fillText(st.names.length + ' kinds of wildlife have come back', cw / 2, y + 90);
      g.font = '600 30px Georgia, serif'; g.fillStyle = night ? '#F5EFE6' : '#26686C';
      g.fillText('kindearth.app', cw / 2, y + 150);
      c.toBlob(function (blob) {
        if (!blob) return;
        var file = new File([blob], 'my-kindearth-forest.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'My KindEarth forest' }).catch(function () { download(blob); });
        } else download(blob);
      }, 'image/png');
    };
    img.onerror = function () { G.say('Sorry, the picture could not be made on this device.'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }
  function download(blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'my-kindearth-forest.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  shareBtn.addEventListener('click', savePicture);
})();
