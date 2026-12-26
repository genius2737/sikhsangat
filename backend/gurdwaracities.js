// Cities people search for Gurdwaras in, with the middle of each city rounded to 2 decimals (about 1 km), so the first
// step of a city search (where is it?) needs no network. Shared by the app (src/gurdwaras/find.ts) and the server
// (backend/gurdwarafind.js, which reads these cities ahead). It holds no Gurdwara: only cities, and only positions that
// are well known. A city that is not here is looked up on OpenStreetMap, as before.
// Each row: name, country, latitude, longitude, other ways it is written (common spellings, Gurmukhi, Devanagari).
// Zero dependencies, plain data and pure functions. Tests: backend/gurdwarafind.test.js, src/gurdwaras/find.test.mjs.
const ROWS = [
  // India: Punjab, Chandigarh, Haryana, Himachal, Jammu and Kashmir
  ['Amritsar', 'India', 31.63, 74.87, 'amritsar sahib|amritser|amritsir|amritsir sahib|ambarsar|amritsar city|ਅੰਮ੍ਰਿਤਸਰ|ਅੰਮ੍ਰਿਤਸਰ ਸਾਹਿਬ|ਅੰਬਰਸਰ|अमृतसर|अमृतसर साहिब'],
  ['Ludhiana', 'India', 30.90, 75.86, 'ludhiyana|ludiana|ਲੁਧਿਆਣਾ|लुधियाना'],
  ['Jalandhar', 'India', 31.33, 75.58, 'jullundur|jalandar|jalandhar city|ਜਲੰਧਰ|जालंधर|जालन्धर'],
  ['Patiala', 'India', 30.34, 76.39, 'patyala|pattiala|ਪਟਿਆਲਾ|पटियाला'],
  ['Bathinda', 'India', 30.21, 74.95, 'bhatinda|batinda|ਬਠਿੰਡਾ|बठिंडा|भटिंडा'],
  ['Mohali', 'India', 30.70, 76.72, 'sas nagar|sahibzada ajit singh nagar|ਮੋਹਾਲੀ|ਮੁਹਾਲੀ|मोहाली'],
  ['Chandigarh', 'India', 30.73, 76.78, 'chandigar|chandigadh|ਚੰਡੀਗੜ੍ਹ|चंडीगढ़|चण्डीगढ़'],
  ['Anandpur Sahib', 'India', 31.24, 76.50, 'anandpur|sri anandpur sahib|ਅਨੰਦਪੁਰ ਸਾਹਿਬ|ਆਨੰਦਪੁਰ ਸਾਹਿਬ|ਸ੍ਰੀ ਅਨੰਦਪੁਰ ਸਾਹਿਬ|आनंदपुर साहिब|आनंदपुर'],
  ['Fatehgarh Sahib', 'India', 30.65, 76.39, 'sirhind|ਫ਼ਤਹਿਗੜ੍ਹ ਸਾਹਿਬ|ਫਤਿਹਗੜ੍ਹ ਸਾਹਿਬ|ਸਰਹਿੰਦ|फतेहगढ़ साहिब|फ़तेहगढ़ साहिब|सरहिंद'],
  ['Talwandi Sabo', 'India', 29.99, 75.08, 'damdama sahib|ਤਲਵੰਡੀ ਸਾਬੋ|ਦਮਦਮਾ ਸਾਹਿਬ|तलवंडी साबो|दमदमा साहिब'],
  ['Tarn Taran', 'India', 31.45, 74.92, 'tarn taran sahib|taran taran|tarantaran|ਤਰਨ ਤਾਰਨ|ਤਰਨ ਤਾਰਨ ਸਾਹਿਬ|ਤਰਨਤਾਰਨ|तरनतारन|तरन तारन'],
  ['Goindwal Sahib', 'India', 31.37, 75.14, 'goindwal|ਗੋਇੰਦਵਾਲ ਸਾਹਿਬ|ਗੋਇੰਦਵਾਲ|गोइंदवाल साहिब|गोइंदवाल'],
  ['Khadur Sahib', 'India', 31.42, 75.10, 'khadoor sahib|ਖਡੂਰ ਸਾਹਿਬ|खडूर साहिब'],
  ['Kiratpur Sahib', 'India', 31.18, 76.57, 'kiratpur|keeratpur sahib|ਕੀਰਤਪੁਰ ਸਾਹਿਬ|ਕੀਰਤਪੁਰ|कीरतपुर साहिब'],
  ['Chamkaur Sahib', 'India', 30.89, 76.42, 'chamkaur|chamkor sahib|ਚਮਕੌਰ ਸਾਹਿਬ|चमकौर साहिब'],
  ['Sultanpur Lodhi', 'India', 31.21, 75.20, 'sultanpur lodi|ਸੁਲਤਾਨਪੁਰ ਲੋਧੀ|सुल्तानपुर लोधी'],
  ['Sri Muktsar Sahib', 'India', 30.47, 74.52, 'muktsar|mukatsar|muktsar sahib|ਮੁਕਤਸਰ|ਮੁਕਤਸਰ ਸਾਹਿਬ|ਸ੍ਰੀ ਮੁਕਤਸਰ ਸਾਹਿਬ|मुक्तसर|मुक्तसर साहिब'],
  ['Gurdaspur', 'India', 32.04, 75.40, 'ਗੁਰਦਾਸਪੁਰ|गुरदासपुर'],
  ['Batala', 'India', 31.82, 75.20, 'ਬਟਾਲਾ|बटाला'],
  ['Pathankot', 'India', 32.27, 75.65, 'ਪਠਾਨਕੋਟ|पठानकोट'],
  ['Hoshiarpur', 'India', 31.53, 75.91, 'hoshiyarpur|ਹੁਸ਼ਿਆਰਪੁਰ|होशियारपुर'],
  ['Kapurthala', 'India', 31.38, 75.38, 'ਕਪੂਰਥਲਾ|कपूरथला'],
  ['Phagwara', 'India', 31.22, 75.77, 'ਫਗਵਾੜਾ|फगवाड़ा'],
  ['Firozpur', 'India', 30.93, 74.62, 'ferozepur|ferozpur|ferozepore|ਫ਼ਿਰੋਜ਼ਪੁਰ|ਫਿਰੋਜ਼ਪੁਰ|फिरोजपुर|फ़िरोज़पुर'],
  ['Faridkot', 'India', 30.68, 74.76, 'ਫ਼ਰੀਦਕੋਟ|ਫਰੀਦਕੋਟ|फरीदकोट|फ़रीदकोट'],
  ['Moga', 'India', 30.82, 75.17, 'ਮੋਗਾ|मोगा'],
  ['Sangrur', 'India', 30.25, 75.84, 'ਸੰਗਰੂਰ|संगरूर'],
  ['Barnala', 'India', 30.37, 75.55, 'ਬਰਨਾਲਾ|बरनाला'],
  ['Rupnagar', 'India', 30.97, 76.52, 'ropar|ਰੂਪਨਗਰ|ਰੋਪੜ|रूपनगर|रोपड़'],
  ['Ambala', 'India', 30.38, 76.78, 'ਅੰਬਾਲਾ|अंबाला|अम्बाला'],
  ['Kurukshetra', 'India', 29.97, 76.88, 'ਕੁਰੂਕਸ਼ੇਤਰ|कुरुक्षेत्र'],
  ['Karnal', 'India', 29.69, 76.99, 'ਕਰਨਾਲ|करनाल'],
  ['Panipat', 'India', 29.39, 76.97, 'ਪਾਣੀਪਤ|पानीपत'],
  ['Sirsa', 'India', 29.53, 75.03, 'ਸਿਰਸਾ|सिरसा'],
  ['Hisar', 'India', 29.15, 75.72, 'hissar|ਹਿਸਾਰ|हिसार'],
  ['Rohtak', 'India', 28.90, 76.61, 'ਰੋਹਤਕ|रोहतक'],
  ['Paonta Sahib', 'India', 30.44, 77.62, 'paonta|poanta sahib|ਪਾਉਂਟਾ ਸਾਹਿਬ|पांवटा साहिब|पाँवटा साहिब'],
  ['Shimla', 'India', 31.10, 77.17, 'simla|ਸ਼ਿਮਲਾ|शिमला'],
  ['Jammu', 'India', 32.73, 74.86, 'ਜੰਮੂ|जम्मू'],
  ['Srinagar', 'India', 34.08, 74.80, 'ਸ੍ਰੀਨਗਰ|श्रीनगर'],
  // India: the rest
  ['Delhi', 'India', 28.65, 77.22, 'new delhi|dehli|dilli|old delhi|delhi ncr|ਦਿੱਲੀ|ਨਵੀਂ ਦਿੱਲੀ|दिल्ली|नई दिल्ली'],
  ['Gurugram', 'India', 28.46, 77.03, 'gurgaon|ਗੁਰੂਗ੍ਰਾਮ|ਗੁੜਗਾਓਂ|गुरुग्राम|गुड़गांव|गुड़गाँव'],
  ['Faridabad', 'India', 28.41, 77.32, 'ਫ਼ਰੀਦਾਬਾਦ|ਫਰੀਦਾਬਾਦ|फरीदाबाद|फ़रीदाबाद'],
  ['Ghaziabad', 'India', 28.67, 77.45, 'ਗਾਜ਼ੀਆਬਾਦ|गाजियाबाद|ग़ाज़ियाबाद'],
  ['Dehradun', 'India', 30.32, 78.03, 'dehra dun|dehradoon|ਦੇਹਰਾਦੂਨ|देहरादून'],
  ['Lucknow', 'India', 26.85, 80.95, 'lakhnau|ਲਖਨਊ|लखनऊ'],
  ['Kanpur', 'India', 26.45, 80.33, 'cawnpore|ਕਾਨਪੁਰ|कानपुर'],
  ['Agra', 'India', 27.18, 78.01, 'ਆਗਰਾ|आगरा'],
  ['Varanasi', 'India', 25.32, 82.97, 'banaras|benares|kashi|ਵਾਰਾਣਸੀ|ਬਨਾਰਸ|वाराणसी|बनारस'],
  ['Patna', 'India', 25.60, 85.17, 'patna sahib|ਪਟਨਾ|ਪਟਨਾ ਸਾਹਿਬ|पटना|पटना साहिब'],
  ['Jaipur', 'India', 26.91, 75.79, 'ਜੈਪੁਰ|जयपुर'],
  ['Ahmedabad', 'India', 23.02, 72.57, 'ahmadabad|amdavad|ਅਹਿਮਦਾਬਾਦ|अहमदाबाद'],
  ['Mumbai', 'India', 19.08, 72.88, 'bombay|ਮੁੰਬਈ|मुंबई|मुम्बई'],
  ['Pune', 'India', 18.52, 73.86, 'poona|ਪੁਣੇ|पुणे'],
  ['Nagpur', 'India', 21.15, 79.09, 'ਨਾਗਪੁਰ|नागपुर'],
  ['Nanded', 'India', 19.15, 77.32, 'hazur sahib|hazoor sahib|huzur sahib|nander|ਨਾਂਦੇੜ|ਨੰਦੇੜ|ਹਜ਼ੂਰ ਸਾਹਿਬ|ਹਜੂਰ ਸਾਹਿਬ|नांदेड़|नांदेड|हजूर साहिब|हुजूर साहिब'],
  ['Hyderabad', 'India', 17.39, 78.49, 'hydrabad|haidarabad|hyderbad|hyderabd|hyderabad deccan|ਹੈਦਰਾਬਾਦ|हैदराबाद'],
  ['Secunderabad', 'India', 17.44, 78.50, 'sikandrabad|ਸਿਕੰਦਰਾਬਾਦ|सिकंदराबाद'],
  ['Bidar', 'India', 17.91, 77.52, 'nanak jhira|ਬਿਦਰ|बीदर'],
  ['Bengaluru', 'India', 12.97, 77.59, 'bangalore|banglore|bengalooru|ਬੰਗਲੌਰ|ਬੈਂਗਲੁਰੂ|बेंगलुरु|बैंगलोर|बंगलौर'],
  ['Chennai', 'India', 13.08, 80.27, 'madras|ਚੇਨਈ|चेन्नई'],
  ['Visakhapatnam', 'India', 17.69, 83.22, 'vizag|vishakhapatnam|ਵਿਸ਼ਾਖਾਪਟਨਮ|विशाखापत्तनम'],
  ['Kolkata', 'India', 22.57, 88.36, 'calcutta|kolkatta|ਕੋਲਕਾਤਾ|ਕਲਕੱਤਾ|कोलकाता|कलकत्ता'],
  ['Jamshedpur', 'India', 22.80, 86.20, 'tatanagar|ਜਮਸ਼ੇਦਪੁਰ|जमशेदपुर'],
  ['Ranchi', 'India', 23.34, 85.31, 'ਰਾਂਚੀ|रांची|राँची'],
  ['Raipur', 'India', 21.25, 81.63, 'ਰਾਏਪੁਰ|रायपुर'],
  ['Indore', 'India', 22.72, 75.86, 'ਇੰਦੌਰ|इंदौर|इन्दौर'],
  ['Bhopal', 'India', 23.26, 77.41, 'ਭੋਪਾਲ|भोपाल'],
  ['Guwahati', 'India', 26.14, 91.74, 'gauhati|ਗੁਹਾਟੀ|गुवाहाटी'],
  // Pakistan
  ['Lahore', 'Pakistan', 31.55, 74.34, 'lahor|ਲਾਹੌਰ|लाहौर'],
  ['Nankana Sahib', 'Pakistan', 31.45, 73.70, 'nankana|nankana saheb|ਨਨਕਾਣਾ ਸਾਹਿਬ|ਨਨਕਾਣਾ|ननकाना साहिब|ननकाना'],
  ['Hasan Abdal', 'Pakistan', 33.82, 72.69, 'panja sahib|hassan abdal|ਹਸਨ ਅਬਦਾਲ|ਪੰਜਾ ਸਾਹਿਬ|हसन अब्दाल|पंजा साहिब'],
  ['Karachi', 'Pakistan', 24.86, 67.00, 'ਕਰਾਚੀ|कराची'],
  ['Islamabad', 'Pakistan', 33.68, 73.05, 'ਇਸਲਾਮਾਬਾਦ|इस्लामाबाद'],
  // United Kingdom and Ireland
  ['London', 'UK', 51.51, -0.13, 'ਲੰਡਨ|लंदन|लन्दन'],
  ['Southall', 'UK', 51.51, -0.38, 'south hall|southhall|southal|ਸਾਊਥਾਲ|ਸਾਊਥਹਾਲ|साउथहॉल|साउथॉल'],
  ['Hounslow', 'UK', 51.47, -0.36, 'ਹਾਊਂਸਲੋ|हाउंसलो'],
  ['Slough', 'UK', 51.51, -0.59, 'ਸਲੋਹ|स्लाउ'],
  ['Ilford', 'UK', 51.56, 0.07, 'ਇਲਫੋਰਡ|इलफोर्ड'],
  ['Gravesend', 'UK', 51.44, 0.37, 'ਗ੍ਰੇਵਜ਼ੈਂਡ|ग्रेव्सेंड'],
  ['Birmingham', 'UK', 52.48, -1.90, 'birmingam|birminghum|ਬਰਮਿੰਘਮ|बर्मिंघम'],
  ['Smethwick', 'UK', 52.49, -1.97, 'smethick|ਸਮੈਦਿਕ|स्मेथिक'],
  ['Wolverhampton', 'UK', 52.59, -2.13, 'wolverhamton|ਵੁਲਵਰਹੈਂਪਟਨ|वॉल्वरहैम्प्टन'],
  ['Walsall', 'UK', 52.59, -1.98, 'ਵਾਲਸਾਲ|वॉल्सॉल'],
  ['Coventry', 'UK', 52.41, -1.51, 'ਕਵੈਂਟਰੀ|कोवेंट्री'],
  ['Leicester', 'UK', 52.64, -1.13, 'lester|liecester|ਲੈਸਟਰ|लेस्टर'],
  ['Derby', 'UK', 52.92, -1.48, 'ਡਰਬੀ|डर्बी'],
  ['Nottingham', 'UK', 52.95, -1.15, 'ਨੌਟਿੰਘਮ|नॉटिंघम'],
  ['Leeds', 'UK', 53.80, -1.55, 'ਲੀਡਜ਼|लीड्स'],
  ['Bradford', 'UK', 53.79, -1.75, 'ਬਰੈਡਫੋਰਡ|ब्रैडफोर्ड'],
  ['Huddersfield', 'UK', 53.65, -1.78, 'ਹਡਰਜ਼ਫੀਲਡ|हडर्सफील्ड'],
  ['Manchester', 'UK', 53.48, -2.24, 'ਮਾਨਚੈਸਟਰ|मैनचेस्टर'],
  ['Luton', 'UK', 51.88, -0.42, 'ਲੂਟਨ|ल्यूटन'],
  ['Bedford', 'UK', 52.14, -0.47, 'ਬੈਡਫੋਰਡ|बेडफोर्ड'],
  ['Southampton', 'UK', 50.90, -1.40, 'ਸਾਊਥੈਂਪਟਨ|साउथैम्प्टन'],
  ['Glasgow', 'UK', 55.86, -4.25, 'ਗਲਾਸਗੋ|ग्लासगो'],
  ['Edinburgh', 'UK', 55.95, -3.19, 'edinburg|edinbra|ਐਡਿਨਬਰਾ|एडिनबरा'],
  ['Cardiff', 'UK', 51.48, -3.18, 'ਕਾਰਡਿਫ|कार्डिफ'],
  ['Dublin', 'Ireland', 53.35, -6.26, 'ਡਬਲਿਨ|डबलिन'],
  // Canada
  ['Brampton', 'Canada', 43.73, -79.76, 'bramton|brampten|bramptan|ਬਰੈਂਪਟਨ|ਬਰੈਮਪਟਨ|ब्रैम्पटन|ब्रैंपटन'],
  ['Mississauga', 'Canada', 43.59, -79.64, 'missisauga|mississagua|misissauga|ਮਿਸੀਸਾਗਾ|मिसिसॉगा'],
  ['Toronto', 'Canada', 43.65, -79.38, 'tronto|ਟੋਰਾਂਟੋ|ਟਰਾਂਟੋ|टोरंटो|टोरोंटो'],
  ['Surrey', 'Canada', 49.19, -122.85, 'surrey bc|surey bc|ਸਰੀ|सरे'],
  ['Vancouver', 'Canada', 49.28, -123.12, 'vancuver|ਵੈਨਕੂਵਰ|वैंकूवर'],
  ['Abbotsford', 'Canada', 49.05, -122.30, 'abbotsford bc|abbottsford|abotsford|ਐਬਟਸਫੋਰਡ|ਐਬਸਫੋਰਡ|एबॉट्सफ़ोर्ड'],
  ['Calgary', 'Canada', 51.05, -114.07, 'calgery|ਕੈਲਗਰੀ|कैलगरी'],
  ['Edmonton', 'Canada', 53.55, -113.49, 'edminton|ਐਡਮਿੰਟਨ|ਐਡਮੰਟਨ|एडमोंटन'],
  ['Winnipeg', 'Canada', 49.90, -97.14, 'winipeg|ਵਿਨੀਪੈਗ|विनिपेग'],
  ['Montreal', 'Canada', 45.50, -73.57, 'ਮਾਂਟਰੀਅਲ|मॉन्ट्रियल'],
  ['Ottawa', 'Canada', 45.42, -75.70, 'ਓਟਾਵਾ|ओटावा'],
  // United States
  ['New York', 'USA', 40.71, -74.01, 'new york city|nyc|newyork|ਨਿਊਯਾਰਕ|न्यूयॉर्क'],
  ['Fremont', 'USA', 37.55, -121.99, 'fremont ca|ਫਰੀਮੌਂਟ|फ्रीमोंट'],
  ['San Jose', 'USA', 37.34, -121.89, 'sanjose|ਸੈਨ ਹੋਜ਼ੇ|सैन होज़े'],
  ['San Francisco', 'USA', 37.77, -122.42, 'ਸੈਨ ਫਰਾਂਸਿਸਕੋ|सैन फ्रांसिस्को'],
  ['Yuba City', 'USA', 39.14, -121.62, 'yubacity|yuba|ਯੂਬਾ ਸਿਟੀ|यूबा सिटी'],
  ['Sacramento', 'USA', 38.58, -121.49, 'ਸੈਕਰਾਮੈਂਟੋ|सैक्रामेंटो'],
  ['Stockton', 'USA', 37.96, -121.29, 'ਸਟਾਕਟਨ|स्टॉकटन'],
  ['Fresno', 'USA', 36.74, -119.79, 'ਫਰਿਜ਼ਨੋ|फ्रेस्नो'],
  ['Bakersfield', 'USA', 35.37, -119.02, 'ਬੇਕਰਸਫੀਲਡ|बेकर्सफील्ड'],
  ['Los Angeles', 'USA', 34.05, -118.24, 'ਲਾਸ ਏਂਜਲਸ|लॉस एंजिल्स'],
  ['Seattle', 'USA', 47.61, -122.33, 'ਸਿਆਟਲ|सिएटल'],
  ['Chicago', 'USA', 41.88, -87.63, 'ਸ਼ਿਕਾਗੋ|शिकागो'],
  ['Houston', 'USA', 29.76, -95.37, 'ਹਿਊਸਟਨ|ह्यूस्टन'],
  ['Dallas', 'USA', 32.78, -96.80, 'ਡੈਲਸ|डलास'],
  ['Indianapolis', 'USA', 39.77, -86.16, 'ਇੰਡੀਆਨਾਪੋਲਿਸ|इंडियानापोलिस'],
  ['Washington DC', 'USA', 38.91, -77.04, 'washington d c|ਵਾਸ਼ਿੰਗਟਨ ਡੀ ਸੀ|वाशिंगटन डीसी'],
  // Australia and New Zealand
  ['Melbourne', 'Australia', -37.81, 144.96, 'melborne|melbourn|ਮੈਲਬੌਰਨ|ਮੈਲਬਰਨ|मेलबर्न|मेलबॉर्न'],
  ['Sydney', 'Australia', -33.87, 151.21, 'sidney|ਸਿਡਨੀ|सिडनी'],
  ['Brisbane', 'Australia', -27.47, 153.03, 'ਬ੍ਰਿਸਬੇਨ|ब्रिस्बेन'],
  ['Perth', 'Australia', -31.95, 115.86, 'ਪਰਥ|पर्थ'],
  ['Adelaide', 'Australia', -34.93, 138.60, 'ਐਡੀਲੇਡ|एडिलेड'],
  ['Auckland', 'New Zealand', -36.85, 174.76, 'aukland|ਆਕਲੈਂਡ|ऑकलैंड'],
  // Elsewhere
  ['Dubai', 'UAE', 25.20, 55.27, 'ਦੁਬਈ|दुबई'],
  ['Singapore', 'Singapore', 1.29, 103.85, 'ਸਿੰਗਾਪੁਰ|सिंगापुर'],
  ['Kuala Lumpur', 'Malaysia', 3.14, 101.69, 'ਕੁਆਲਾਲੰਪੁਰ|कुआलालंपुर'],
  ['Hong Kong', 'Hong Kong', 22.32, 114.17, 'hongkong|ਹਾਂਗਕਾਂਗ|हांगकांग'],
  ['Bangkok', 'Thailand', 13.76, 100.50, 'ਬੈਂਕਾਕ|बैंकॉक'],
  ['Kathmandu', 'Nepal', 27.72, 85.32, 'ਕਾਠਮੰਡੂ|काठमांडू'],
  ['Nairobi', 'Kenya', -1.29, 36.82, 'ਨੈਰੋਬੀ|नैरोबी'],
  ['Paris', 'France', 48.86, 2.35, 'ਪੈਰਿਸ|पेरिस'],
  ['Milan', 'Italy', 45.46, 9.19, 'milano|ਮਿਲਾਨ|मिलान'],
  ['Rome', 'Italy', 41.90, 12.50, 'roma|ਰੋਮ|रोम'],
  ['Frankfurt', 'Germany', 50.11, 8.68, 'ਫਰੈਂਕਫਰਟ|फ्रैंकफर्ट'],
  ['Vienna', 'Austria', 48.21, 16.37, 'wien|ਵਿਆਨਾ|वियना'],
];

// Words that may follow a city's name and mean the same place ("Hyderabad, Telangana, India"). Any other word after the
// name ("Hyderabad, Sindh") means another place, which is then looked up on the map.
const AFTER = {
  India: 'india bharat hindustan in punjab pb haryana himachal pradesh hp jammu kashmir jk delhi ncr uttar up uttarakhand bihar rajasthan gujarat maharashtra telangana ts andhra ap karnataka tamil nadu west bengal wb jharkhand chhattisgarh madhya mp assam ਭਾਰਤ ਪੰਜਾਬ भारत पंजाब',
  Pakistan: 'pakistan pk punjab ਪਾਕਿਸਤਾਨ पाकिस्तान',
  UK: 'uk u k gb united kingdom great britain england scotland wales london middlesex kent essex berkshire west midlands east yorkshire hampshire bedfordshire',
  Ireland: 'ireland ie',
  Canada: 'canada ca ontario on b c bc british columbia alberta ab manitoba mb quebec qc ਕੈਨੇਡਾ कनाडा',
  USA: 'usa us u s a united states of america california ca texas tx washington wa illinois il indiana ny',
  Australia: 'australia au victoria vic nsw new south wales queensland qld western south wa sa',
  'New Zealand': 'new zealand nz', UAE: 'uae u a e united arab emirates', Malaysia: 'malaysia', Thailand: 'thailand', Nepal: 'nepal',
  Kenya: 'kenya', France: 'france', Italy: 'italy', Germany: 'germany', Austria: 'austria', Singapore: 'singapore', 'Hong Kong': 'hong kong china',
};

const CITIES = ROWS.map(([name, country, lat, lon, also]) => ({ name, country, lat, lon, label: name === country ? name : `${name}, ${country}`, also: also.split('|') }));

// Letters, marks and digits only, lower case, one space between words. Accents on Latin letters are dropped; Gurmukhi and
// Devanagari signs are kept (they are part of the word), written the one way Unicode composes them.
function fold(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase()
    .replace(/[\u200b-\u200f]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}
const BY_NAME = new Map();
for (const c of CITIES) for (const n of [c.name, ...c.also]) { const k = fold(n); if (k && !BY_NAME.has(k)) BY_NAME.set(k, c); }
const afterOf = Object.fromEntries(Object.entries(AFTER).map(([k, v]) => [k, new Set(fold(v).split(' '))]));

// The city a person typed, or null: its name or another way it is written, alone or followed by its state or country.
function cityOf(text) {
  const key = fold(text);
  if (!key) return null;
  const whole = BY_NAME.get(key);
  if (whole) return whole;
  const words = key.split(' ');
  for (let n = words.length - 1; n > 0; n--) {
    const c = BY_NAME.get(words.slice(0, n).join(' '));
    if (c && words.slice(n).every((w) => afterOf[c.country].has(w))) return c;
  }
  return null;
}

// Cities that start with what is typed so far, for the row of suggestions under the box (it never asks the network).
function suggest(text, max = 5) {
  const key = fold(text);
  if (key.length < 2) return [];
  const out = [];
  for (const [k, c] of BY_NAME) if (k.startsWith(key) && !out.includes(c)) out.push(c);
  return out.slice(0, max);
}

// "Did you mean" after a place was not found: names one or two letters away, the nearest first. Never used on its own.
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i), before = null;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, before[j - 2] + 1);
      row.push(v);
    }
    before = prev; prev = row;
  }
  return prev[b.length];
}
function didYouMean(text, max = 3) {
  const key = fold(text).slice(0, 60);
  if (key.length < 4) return [];
  const best = new Map();
  for (const [k, c] of BY_NAME) {
    if (Math.abs(k.length - key.length) > 2) continue;
    const d = distance(key, k);
    if (d <= (key.length < 6 ? 1 : 2) && d < (best.get(c) ?? 9)) best.set(c, d);
  }
  return [...best].sort((a, b) => a[1] - b[1]).slice(0, max).map(([c]) => c);
}

module.exports = { CITIES, cityOf, suggest, didYouMean, fold };
