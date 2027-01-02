import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export const LANGUAGES = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
]

const en = {
  'language.label': 'Interface language',
  'nav.hero': 'Home', 'nav.about': 'About', 'nav.how-it-works': 'How it works', 'nav.features': 'Features',
  'nav.dashboard': 'Validation', 'nav.market-insights': 'Market', 'nav.financial-feasibility': 'Business Twin',
  'nav.feedback': 'Feedback', 'nav.stories': 'Stories', 'nav.validate': 'Validate Your Idea',
  'hero.badge': 'Built for Women Founders Across India',
  'hero.title': 'Test your business idea before you invest a single rupee.',
  'hero.subtitle': 'UDYAM HER turns early-stage intuition into clear feasibility scores, city-level demand data, and realistic break-even timelines—so you launch with certainty.',
  'hero.placeholder': 'Try: Millet snack brand in Pune...', 'hero.cta': 'Check Feasibility',
  'hero.ideas': 'Ideas validated', 'hero.capital': 'Capital protected', 'hero.cities': 'Local benchmarks',
  'market.title': 'Market', 'market.subtitle': 'Where women-led demand is growing—and what to test next.',
  'market.insights': 'Market Insights', 'market.advertising': 'Advertising', 'market.connections': 'Connections',
  'market.opportunities': 'Opportunities', 'market.launchTracker': 'Launch Tracker',
  'businessTwin.title': 'Business Twin', 'businessTwin.subtitle': 'Simulation & Testing',
  'businessTwin.description': 'Validate inputs, modify assumptions, simulate scenarios, compare outcomes, and decide your next step.',
  'businessTwin.validate': 'Validate inputs', 'businessTwin.modify': 'Modify', 'businessTwin.simulate': 'Simulate',
  'businessTwin.compare': 'Compare scenarios', 'businessTwin.decide': 'Decide',
  'businessTwin.decisionTitle': 'Your decision', 'businessTwin.decisionDescription': 'Record what you want to do next. This decision is saved in this browser.',
  'businessTwin.choice': 'Decision', 'businessTwin.pilot': 'Proceed with a cautious pilot', 'businessTwin.revise': 'Revise the assumptions', 'businessTwin.pause': 'Pause before investing',
  'businessTwin.notes': 'Notes', 'businessTwin.notesPlaceholder': 'What will you verify or change next?',
  'businessTwin.saveDecision': 'Save decision', 'businessTwin.saved': 'Decision saved in this browser.', 'businessTwin.report': 'Business Twin report',
  'chat.title': 'Validation AI chat', 'chat.subtitle': 'Ask about your idea, validation score, risks, or next step.',
  'chat.placeholder': 'Write your question…', 'chat.send': 'Send', 'chat.clear': 'Clear chat', 'chat.ai': 'AI response',
  'chat.fallback': 'Rule-based fallback', 'chat.thinking': 'Thinking…',
  'chat.welcome': 'Hello! Ask me about your validation score, customer evidence, costs, or the next step.',
  'chat.suggestion1': 'What should I validate next?', 'chat.suggestion2': 'How can I reduce costs?', 'chat.suggestion3': 'Which funding options should I check?',
  'chat.error': 'The chat could not be reached. Please try again.',
  'advertising.title': 'Advertising & collaborations', 'advertising.subtitle': 'Build a collaboration brief with influencer connections and brand partners.',
  'advertising.demo': 'Illustrative profiles only. Verify audience, availability, pricing, and brand fit before outreach.',
  'advertising.influencers': 'Influencers', 'advertising.brands': 'Brands', 'advertising.all': 'All collaborators',
  'advertising.goal': 'Campaign goal', 'advertising.goalPlaceholder': 'For example: promote a paid pilot',
  'advertising.generate': 'Create collaboration brief', 'advertising.brief': 'Collaboration brief',
  'advertising.selected': 'Selected collaborators', 'advertising.saveBrief': 'Save brief', 'advertising.saved': 'Brief saved in this browser.',
  'advertising.noSelection': 'Select at least one illustrative collaborator.', 'advertising.verification': 'Verification required',
  'connections.title': 'Connections & important contacts', 'connections.subtitle': 'Find government funding desks, partners, equipment suppliers, and support contacts.',
  'connections.demo': 'Illustrative local directory. No real contact details are shown; request verification before outreach.',
  'connections.search': 'Search connections', 'connections.all': 'All', 'connections.government': 'Government & funding',
  'connections.partners': 'Partners', 'connections.suppliers': 'Equipment suppliers', 'connections.contacts': 'Important contacts',
  'connections.save': 'Save to shortlist', 'connections.saved': 'Saved to shortlist', 'connections.request': 'Request verified introduction',
  'connections.requested': 'Demo request saved locally; no message was sent.', 'connections.verification': 'Verification required', 'connections.noResults': 'No connections match your search.',
  'opportunities.title': 'Opportunities for women workers', 'opportunities.subtitle': 'Discover skill-based employment and training opportunities.',
  'opportunities.demo': 'Illustrative opportunities only. Verify the employer, role, skills, and terms before applying.',
  'opportunities.skills': 'Your skills', 'opportunities.skillsPlaceholder': 'For example: sewing, communication, bookkeeping',
  'opportunities.location': 'Location', 'opportunities.type': 'Employment type', 'opportunities.save': 'Save opportunity',
  'opportunities.saved': 'Saved', 'opportunities.request': 'Request employer details', 'opportunities.requested': 'Demo request saved locally; no message was sent.',
  'opportunities.matchResult': 'Matching skills', 'opportunities.noResults': 'No opportunities match your skills yet.',
  'tracker.title': 'Launch Tracker', 'tracker.subtitle': 'Track business tasks, milestones, and progress from one plan.',
  'tracker.addTask': 'Add task', 'tracker.taskPlaceholder': 'New business task…', 'tracker.addMilestone': 'Add milestone',
  'tracker.milestonePlaceholder': 'New milestone…', 'tracker.save': 'Save tracker', 'tracker.saving': 'Saving…',
  'tracker.saved': 'Tracker saved to this workspace.', 'tracker.progress': 'Progress', 'tracker.tasks': 'Tasks',
  'tracker.milestones': 'Milestones', 'tracker.completed': 'completed', 'tracker.delete': 'Delete', 'tracker.loading': 'Loading tracker…',
  'tracker.error': 'The tracker could not be loaded. You can still edit and save it.',
}

const hi = {
  'language.label': 'इंटरफ़ेस की भाषा',
  'nav.hero': 'होम', 'nav.about': 'हमारे बारे में', 'nav.how-it-works': 'यह कैसे काम करता है', 'nav.features': 'विशेषताएँ',
  'nav.dashboard': 'सत्यापन', 'nav.market-insights': 'बाजार', 'nav.financial-feasibility': 'बिज़नेस ट्विन',
  'nav.feedback': 'प्रतिक्रिया', 'nav.stories': 'कहानियाँ', 'nav.validate': 'अपने आइडिया की जाँच करें',
  'hero.badge': 'भारत भर की महिला उद्यमियों के लिए', 'hero.title': 'एक रुपया निवेश करने से पहले अपने बिज़नेस आइडिया की जाँच करें।',
  'hero.subtitle': 'UDYAM HER शुरुआती आइडिया को स्पष्ट feasibility स्कोर, शहर-स्तरीय मांग डेटा और वास्तविक break-even समय-सीमा में बदलता है।',
  'hero.placeholder': 'जैसे: पुणे में मिलेट स्नैक ब्रांड...', 'hero.cta': 'Feasibility जाँचें', 'hero.ideas': 'आइडिया सत्यापित', 'hero.capital': 'पूंजी सुरक्षित', 'hero.cities': 'स्थानीय बेंचमार्क',
  'market.title': 'बाजार', 'market.subtitle': 'महिलाओं के नेतृत्व वाली बढ़ती मांग और अगले परीक्षण।',
  'market.insights': 'बाजार अंतर्दृष्टि', 'market.advertising': 'विज्ञापन', 'market.connections': 'कनेक्शन', 'market.opportunities': 'अवसर', 'market.launchTracker': 'लॉन्च ट्रैकर',
  'businessTwin.title': 'बिज़नेस ट्विन', 'businessTwin.subtitle': 'सिमुलेशन और परीक्षण', 'businessTwin.description': 'इनपुट सत्यापित करें, assumptions बदलें, परिदृश्य सिमुलेट करें, परिणाम तुलना करें और अगला निर्णय लें।',
  'businessTwin.validate': 'इनपुट सत्यापित करें', 'businessTwin.modify': 'बदलें', 'businessTwin.simulate': 'सिमुलेट करें', 'businessTwin.compare': 'परिदृश्य तुलना करें', 'businessTwin.decide': 'निर्णय लें',
  'businessTwin.decisionTitle': 'आपका निर्णय', 'businessTwin.decisionDescription': 'अगला कदम रिकॉर्ड करें। निर्णय इस ब्राउज़र में सहेजा जाएगा।', 'businessTwin.choice': 'निर्णय',
  'businessTwin.pilot': 'सावधानीपूर्ण pilot के साथ आगे बढ़ें', 'businessTwin.revise': 'assumptions बदलें', 'businessTwin.pause': 'invest करने से पहले रुकें',
  'businessTwin.notes': 'नोट्स', 'businessTwin.notesPlaceholder': 'अगले क्या सत्यापित या बदलना चाहती हैं?', 'businessTwin.saveDecision': 'निर्णय सहेजें', 'businessTwin.saved': 'निर्णय इस ब्राउज़र में सहेजा गया।', 'businessTwin.report': 'बिज़नेस ट्विन रिपोर्ट',
  'chat.title': 'सत्यापन AI चैट', 'chat.subtitle': 'अपने आइडिया, सत्यापन स्कोर, जोखिम या अगले कदम के बारे में पूछें।', 'chat.placeholder': 'अपना प्रश्न लिखें...', 'chat.send': 'भेजें', 'chat.clear': 'चैट साफ़ करें', 'chat.ai': 'AI जवाब', 'chat.fallback': 'नियम-आधारित fallback', 'chat.thinking': 'सोच रहा है...', 'chat.welcome': 'नमस्ते! अपने सत्यापन स्कोर, ग्राहक साक्ष्य, खर्च या अगले कदम के बारे में पूछें।', 'chat.suggestion1': 'अगला क्या सत्यापित करूँ?', 'chat.suggestion2': 'खर्च कैसे कम करूँ?', 'chat.suggestion3': 'कौन से फंडिंग विकल्प जाँचूँ?', 'chat.error': 'चैट नहीं खुल सका। फिर कोशिश करें।',
  'advertising.title': 'विज्ञापन और सहयोग', 'advertising.subtitle': 'इंफ्लुएंसर और ब्रांड भागीदारों के साथ सहयोग संक्षिप्त बनाएं।', 'advertising.demo': 'केवल डेमो प्रोफाइल। outreach से पहले audience, availability, pricing और brand fit सत्यापित करें।', 'advertising.influencers': 'इंफ्लुएंसर', 'advertising.brands': 'ब्रांड', 'advertising.all': 'सभी collaborators', 'advertising.goal': 'अभियान लक्ष्य', 'advertising.goalPlaceholder': 'जैसे: paid pilot को promote करें', 'advertising.generate': 'सहयोग संक्षिप्त बनाएं', 'advertising.brief': 'सहयोग संक्षिप्त', 'advertising.selected': 'चुने गए collaborators', 'advertising.saveBrief': 'संक्षिप्त सहेजें', 'advertising.saved': 'संक्षिप्त इस ब्राउज़र में सहेजा गया।', 'advertising.noSelection': 'कम से कम एक डेमो collaborator चुनें।', 'advertising.verification': 'सत्यापन आवश्यक',
  'connections.title': 'कनेक्शन और महत्वपूर्ण संपर्क', 'connections.subtitle': 'सरकारी फंडिंग डेस्क, भागीदार, उपकरण आपूर्तिकर्ता और सहायता संपर्क खोजें।', 'connections.demo': 'डेमो स्थानीय निर्देशिका। वास्तविक संपर्क विवरण नहीं दिखाए गए हैं; outreach से पहले सत्यापन का अनुरोध करें।', 'connections.search': 'कनेक्शन खोजें', 'connections.all': 'सभी', 'connections.government': 'सरकार और फंडिंग', 'connections.partners': 'भागीदार', 'connections.suppliers': 'उपकरण आपूर्तिकर्ता', 'connections.contacts': 'महत्वपूर्ण संपर्क', 'connections.save': 'शॉर्टलिस्ट में जोड़ें', 'connections.saved': 'शॉर्टलिस्ट में है', 'connections.request': 'सत्यापित परिचय का अनुरोध करें', 'connections.requested': 'डेमो अनुरोध स्थानीय रूप से सहेजा गया; कोई संदेश नहीं भेजा गया।', 'connections.verification': 'सत्यापन आवश्यक', 'connections.noResults': 'कोई कनेक्शन आपके खोज से मेल नहीं खाता।',
  'opportunities.title': 'महिला श्रमिकों के लिए अवसर', 'opportunities.subtitle': 'कौशल-आधारित रोजगार और प्रशिक्षण अवसर खोजें।', 'opportunities.demo': 'केवल डेमो अवसर। apply करने से पहले नियोक्ता, भूमिका, कौशल और शर्तें सत्यापित करें।', 'opportunities.skills': 'आपके कौशल', 'opportunities.skillsPlaceholder': 'जैसे: सिलाई, संचार, bookkeeping', 'opportunities.location': 'स्थान', 'opportunities.type': 'रोजगार प्रकार', 'opportunities.save': 'अवसर सहेजें', 'opportunities.saved': 'सहेजा गया', 'opportunities.request': 'नियोक्ता विवरण का अनुरोध करें', 'opportunities.requested': 'डेमो अनुरोध स्थानीय रूप से सहेजा गया; कोई संदेश नहीं भेजा गया।', 'opportunities.matchResult': 'मिलते कौशल', 'opportunities.noResults': 'आपके कौशल से मेल खाने वाले अवसर अभी नहीं हैं।',
  'tracker.title': 'लॉन्च ट्रैकर', 'tracker.subtitle': 'एक योजना से बिज़नेस कार्य, माइलस्टोन और प्रगति ट्रैक करें।', 'tracker.addTask': 'कार्य जोड़ें', 'tracker.taskPlaceholder': 'नया बिज़नेस कार्य...', 'tracker.addMilestone': 'माइलस्टोन जोड़ें', 'tracker.milestonePlaceholder': 'नया माइलस्टोन...', 'tracker.save': 'ट्रैकर सहेजें', 'tracker.saving': 'सहेजा जा रहा है...', 'tracker.saved': 'ट्रैकर इस workspace में सहेजा गया।', 'tracker.progress': 'प्रगति', 'tracker.tasks': 'कार्य', 'tracker.milestones': 'माइलस्टोन', 'tracker.completed': 'पूर्ण', 'tracker.delete': 'हटाएं', 'tracker.loading': 'ट्रैकर लोड हो रहा है...', 'tracker.error': 'ट्रैकर लोड नहीं हो सका। आप फिर भी संपादन और सहेज सकते हैं।',
}

const te = {
  'language.label': 'ఇంటర్‌ఫేస్ భాష', 'nav.hero': 'హోమ్', 'nav.about': 'మా గురించి', 'nav.how-it-works': 'ఇది ఎలా పనిచేస్తుంది', 'nav.features': 'ఫీచర్లు', 'nav.dashboard': 'ధృవీకరణ', 'nav.market-insights': 'మార్కెట్', 'nav.financial-feasibility': 'బిజినెస్ ట్విన్', 'nav.feedback': 'అభిప్రాయం', 'nav.stories': 'కథలు', 'nav.validate': 'మీ ఐడియాను ధృవీకరించండి',
  'hero.badge': 'భారతదేశంలోని మహిళా వ్యవస్థాపకుల కోసం', 'hero.title': 'ఒక రూపాయి పెట్టుబడి పెట్టే ముందు మీ వ్యాపార ఐడియాను పరీక్షించండి.', 'hero.subtitle': 'UDYAM HER ప్రారంభ ఐడియాలను స్పష్టమైన feasibility స్కోర్‌లు, నగర డిమాండ్ డేటా మరియు realistic break-even టైమ్‌లైన్‌లుగా మారుస్తుంది.', 'hero.placeholder': 'ఉదా: పూణేలో మిల్లెట్ స్నాక్ బ్రాండ్...', 'hero.cta': 'Feasibility పరీక్షించండి', 'hero.ideas': 'ధృవీకరించిన ఐడియాలు', 'hero.capital': 'మూలధనం రక్షితం', 'hero.cities': 'స్థానిక బెంచ్‌మార్క్‌లు',
  'market.title': 'మార్కెట్', 'market.subtitle': 'మహిళల నేతೃತ್ವలోని పెరుగుతున్న డిమాండ్ మరియు తదుపరి పరీక్ష.', 'market.insights': 'మార్కెట్ ఇన్సైట్స్', 'market.advertising': 'ప్రకటనలు', 'market.connections': 'కనెక్షన్లు', 'market.opportunities': 'అవకాశాలు', 'market.launchTracker': 'లాంచ్ ట్రాకర్',
  'businessTwin.title': 'బిజినెస్ ట్విన్', 'businessTwin.subtitle': 'సిమ్యులేషన్ & టెస్టింగ్', 'businessTwin.description': 'ఇన్‌పుట్‌లను ధృవీకరించండి, assumptions మార్చండి, scenarios simulate చేయండి, ఫలితాలను పోల్చండి మరియు తదుపరి నిర్ణయాన్ని తీసుకోండి.', 'businessTwin.validate': 'ఇన్‌పుట్‌లను ధృవీకరించండి', 'businessTwin.modify': 'మార్చండి', 'businessTwin.simulate': 'Simulate', 'businessTwin.compare': 'Scenarios పోల్చండి', 'businessTwin.decide': 'నిర్ణయించండి', 'businessTwin.decisionTitle': 'మీ నిర్ణయం', 'businessTwin.decisionDescription': 'తదుపరి చర్యను రికార్డ్ చేయండి. నిర్ణయం ఈ బ్రౌజర్‌లో సేవ్ అవుతుంది.', 'businessTwin.choice': 'నిర్ణయం', 'businessTwin.pilot': 'జాగ్రత్తగా pilotతో కొనసాగండి', 'businessTwin.revise': 'Assumptions మార్చండి', 'businessTwin.pause': 'పెట్టుబడి పెట్టే ముందు ఆగండి', 'businessTwin.notes': 'గమనికలు', 'businessTwin.notesPlaceholder': 'తదుపరి ఏమి ధృవీకరించాలి లేదా మార్చాలి?', 'businessTwin.saveDecision': 'నిర్ణయాన్ని సేవ్ చేయండి', 'businessTwin.saved': 'నిర్ణయం ఈ బ్రౌజర్‌లో సేవ్ చేయబడింది.', 'businessTwin.report': 'బిజినెస్ ట్విన్ నివేదిక',
  'chat.title': 'వాలిడేషన్ AI చాట్', 'chat.subtitle': 'మీ ఐడియా, స్కోర్, రిస్క్‌లు లేదా తదుపరి దశ గురించి అడగండి.', 'chat.placeholder': 'మీ ప్రశ్నను రాయండి…', 'chat.send': 'పంపండి', 'chat.clear': 'చాట్ క్లియర్', 'chat.ai': 'AI ప్రతిస్పందన', 'chat.fallback': 'నియమ ఆధారిత fallback', 'chat.thinking': 'ఆలోచిస్తోంది…', 'chat.welcome': 'హలో! మీ validation స్కోర్, customer evidence, ఖర్చులు లేదా తదుపరి దశ గురించి అడగండి.', 'chat.suggestion1': 'తదుపరి ఏం ధృవీకరించాలి?', 'chat.suggestion2': 'ఖర్చులు ఎలా తగ్గించాలి?', 'chat.suggestion3': 'ఏ funding ఎంపికలను పరిశీలించాలి?', 'chat.error': 'చాట్‌ను చేరుకోలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
  'advertising.title': 'ప్రకటనలు & collaborations', 'advertising.subtitle': 'Influencer connections మరియు brand partnersతో collaboration brief రూపొందించండి.', 'advertising.demo': 'కేవలం illustrative profiles. outreachకు ముందు audience, availability, pricing మరియు brand fit ధృవీకరించండి.', 'advertising.influencers': 'Influencers', 'advertising.brands': 'Brands', 'advertising.all': 'అన్ని collaborators', 'advertising.goal': 'Campaign goal', 'advertising.goalPlaceholder': 'ఉదా: paid pilotను promote చేయండి', 'advertising.generate': 'Collaboration brief సృష్టించండి', 'advertising.brief': 'Collaboration brief', 'advertising.selected': 'ఎంచుకున్న collaborators', 'advertising.saveBrief': 'Brief సేవ్ చేయండి', 'advertising.saved': 'Brief ఈ బ్రౌజర్‌లో సేవ్ చేయబడింది.', 'advertising.noSelection': 'కనీసం ఒక illustrative collaboratorను ఎంచుకోండి.', 'advertising.verification': 'ధృవీకరణ అవసరం',
  'connections.title': 'కనెక్షన్లు & ముఖ్యమైన contacts', 'connections.subtitle': 'Government funding desks, partners, equipment suppliers మరియు support contacts కనుగొనండి.', 'connections.demo': 'Illustrative local directory. నిజమైన contact details చూపబడవు; outreachకు ముందు verification అభ్యర్థించండి.', 'connections.search': 'Connections వెతకండి', 'connections.all': 'అన్నీ', 'connections.government': 'Government & funding', 'connections.partners': 'Partners', 'connections.suppliers': 'Equipment suppliers', 'connections.contacts': 'ముఖ్యమైన contacts', 'connections.save': 'Shortlistకు జోడించండి', 'connections.saved': 'Shortlistలో ఉంది', 'connections.request': 'Verified introduction అభ్యర్థించండి', 'connections.requested': 'Demo request స్థానికంగా సేవ్ చేయబడింది; సందేశం పంపబడలేదు.', 'connections.verification': 'ధృవీకరణ అవసరం', 'connections.noResults': 'మీ searchతో సరిపోలే connections లేవు.',
  'opportunities.title': 'మహిళా కార్మికుల కోసం అవకాశాలు', 'opportunities.subtitle': 'నైపుణ్య ఆధారిత employment మరియు training అవకాశాలను కనుగొనండి.', 'opportunities.demo': 'కేవలం illustrative opportunities. employer, role, skills మరియు terms ధృవీకరించండి.', 'opportunities.skills': 'మీ skills', 'opportunities.skillsPlaceholder': 'ఉదా: sewing, communication, bookkeeping', 'opportunities.location': 'ప్రాంతం', 'opportunities.type': 'Employment type', 'opportunities.save': 'Opportunity సేవ్ చేయండి', 'opportunities.saved': 'సేవ్ చేయబడింది', 'opportunities.request': 'Employer details అభ్యర్థించండి', 'opportunities.requested': 'Demo request స్థానికంగా సేవ్ చేయబడింది; సందేశం పంపబడలేదు.', 'opportunities.matchResult': 'సరిపోలే skills', 'opportunities.noResults': 'మీ skillsతో సరిపోలే opportunities ఇంకా లేవు.',
  'tracker.title': 'లాంచ్ ట్రాకర్', 'tracker.subtitle': 'ఒక planతో business tasks, milestones మరియు progress ట్రాక్ చేయండి.', 'tracker.addTask': 'Task జోడించండి', 'tracker.taskPlaceholder': 'కొత్త business task…', 'tracker.addMilestone': 'Milestone జోడించండి', 'tracker.milestonePlaceholder': 'కొత్త milestone…', 'tracker.save': 'Tracker సేవ్ చేయండి', 'tracker.saving': 'సేవ్ చేస్తోంది…', 'tracker.saved': 'Tracker ఈ workspaceలో సేవ్ చేయబడింది.', 'tracker.progress': 'Progress', 'tracker.tasks': 'Tasks', 'tracker.milestones': 'Milestones', 'tracker.completed': 'పూర్తయింది', 'tracker.delete': 'తొలగించండి', 'tracker.loading': 'Tracker లోడ్ అవుతోంది…', 'tracker.error': 'Tracker లోడ్ కాలేదు. మీరు ఇప్పటికీ edit చేసి save చేయవచ్చు.',
}

const ta = {
  'language.label': 'இடைமுக மொழி', 'nav.hero': 'முகப்பு', 'nav.about': 'எங்களைப் பற்றி', 'nav.how-it-works': 'இது எவ்வாறு செயல்படுகிறது', 'nav.features': 'அம்சங்கள்', 'nav.dashboard': 'சரிபார்ப்பு', 'nav.market-insights': 'சந்தை', 'nav.financial-feasibility': 'பிசினஸ் ட்வின்', 'nav.feedback': 'கருத்து', 'nav.stories': 'கதைகள்', 'nav.validate': 'உங்கள் யோசனையைச் சரிபார்க்கவும்',
  'hero.badge': 'இந்தியாவின் பெண் தொழில்முனைவோருக்காக', 'hero.title': 'ஒரு ரூபாய் முதலீடு செய்வதற்கு முன் உங்கள் வணிக யோசனையைச் சோதிக்கவும்.', 'hero.subtitle': 'UDYAM HER ஆரம்ப யோசனைகளை தெளிவான feasibility மதிப்பெண்கள், நகர demand தரவு மற்றும் realistic break-even காலக்கெடுவாக மாற்றுகிறது.', 'hero.placeholder': 'எ.கா: புணேவில் millet snack பிராண்ட்...', 'hero.cta': 'Feasibility சரிபார்க்கவும்', 'hero.ideas': 'சரிபார்க்கப்பட்ட யோசனைகள்', 'hero.capital': 'மூலதனம் பாதுகாக்கப்பட்டது', 'hero.cities': 'உள்ளூர் benchmarks',
  'market.title': 'சந்தை', 'market.subtitle': 'பெண்கள் தலைமையிலான வளர்ந்த demand மற்றும் அடுத்த சோதனை.', 'market.insights': 'சந்தை நுண்ணறிவு', 'market.advertising': 'விளம்பரம்', 'market.connections': 'தொடர்புகள்', 'market.opportunities': 'வாய்ப்புகள்', 'market.launchTracker': 'Launch Tracker',
  'businessTwin.title': 'பிசினஸ் ட்வின்', 'businessTwin.subtitle': 'Simulation & Testing', 'businessTwin.description': 'உள்ளீடுகளைச் சரிபார்த்து, assumptions மாற்றி, scenarios simulate செய்து, முடிவுகளை ஒப்பிட்டு அடுத்த முடிவை எடுக்கவும்.', 'businessTwin.validate': 'உள்ளீடுகளைச் சரிபார்க்கவும்', 'businessTwin.modify': 'மாற்றவும்', 'businessTwin.simulate': 'Simulate', 'businessTwin.compare': 'Scenarios ஒப்பிடவும்', 'businessTwin.decide': 'முடிவு செய்யவும்', 'businessTwin.decisionTitle': 'உங்கள் முடிவு', 'businessTwin.decisionDescription': 'அடுத்த நடவடிக்கையை பதிவு செய்யுங்கள். முடிவு இந்த உலாவியில் சேமிக்கப்படும்.', 'businessTwin.choice': 'முடிவு', 'businessTwin.pilot': 'எச்சரிக்கையான pilot உடன் தொடரவும்', 'businessTwin.revise': 'Assumptions மாற்றவும்', 'businessTwin.pause': 'முதலீடு செய்வதற்கு முன் நிறுத்தவும்', 'businessTwin.notes': 'குறிப்புகள்', 'businessTwin.notesPlaceholder': 'அடுத்தது எதைச் சரிபார்க்க அல்லது மாற்ற வேண்டும்?', 'businessTwin.saveDecision': 'முடிவைச் சேமிக்கவும்', 'businessTwin.saved': 'முடிவு இந்த உலாவியில் சேமிக்கப்பட்டது.', 'businessTwin.report': 'பிசினஸ் ட்வின் அறிக்கை',
  'chat.title': 'Validation AI chat', 'chat.subtitle': 'உங்கள் யோசனை, validation மதிப்பெண், ஆபத்துகள் அல்லது அடுத்த படி பற்றி கேளுங்கள்.', 'chat.placeholder': 'உங்கள் கேள்வியை எழுதுங்கள்…', 'chat.send': 'அனுப்பு', 'chat.clear': 'Chat அழி', 'chat.ai': 'AI பதில்', 'chat.fallback': 'நெறிமுறை fallback', 'chat.thinking': 'சிந்திக்கிறது…', 'chat.welcome': 'வணக்கம்! உங்கள் validation மதிப்பெண், customer evidence, செலவுகள் அல்லது அடுத்த படி பற்றி கேளுங்கள்.', 'chat.suggestion1': 'அடுத்தது எதைச் சரிபார்க்க வேண்டும்?', 'chat.suggestion2': 'செலவுகளைக் குறைக்குவது எப்படி?', 'chat.suggestion3': 'எந்த funding விருப்பங்களைச் சரிபார்க்க வேண்டும்?', 'chat.error': 'Chatஐ அடைய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  'advertising.title': 'விளம்பரம் & collaborations', 'advertising.subtitle': 'Influencer connections மற்றும் brand partners உடன் collaboration brief உருவாக்கவும்.', 'advertising.demo': 'காட்சிக்கு மட்டுமே illustrative profiles. outreachக்கு முன் audience, availability, pricing மற்றும் brand fit சரிபார்க்கவும்.', 'advertising.influencers': 'Influencers', 'advertising.brands': 'Brands', 'advertising.all': 'அனைத்து collaborators', 'advertising.goal': 'Campaign goal', 'advertising.goalPlaceholder': 'எ.கா: paid pilotஐ promote செய்யவும்', 'advertising.generate': 'Collaboration brief உருவாக்கவும்', 'advertising.brief': 'Collaboration brief', 'advertising.selected': 'தேர்ந்தெடுக்கப்பட்ட collaborators', 'advertising.saveBrief': 'Brief சேமிக்கவும்', 'advertising.saved': 'Brief இந்த உலாவியில் சேமிக்கப்பட்டது.', 'advertising.noSelection': 'குறைந்தபட்சம் ஒரு illustrative collaboratorஐத் தேர்ந்தெடுக்கவும்.', 'advertising.verification': 'சரிபார்ப்பு தேவை',
  'connections.title': 'தொடர்புகள் & முக்கிய contacts', 'connections.subtitle': 'Government funding desks, partners, equipment suppliers மற்றும் support contacts கண்டறியவும்.', 'connections.demo': 'Illustrative local directory. உண்மையான contact details காட்டப்படவில்லை; outreachக்கு முன் verification கோரவும்.', 'connections.search': 'Connections தேடவும்', 'connections.all': 'அனைத்தும்', 'connections.government': 'Government & funding', 'connections.partners': 'Partners', 'connections.suppliers': 'Equipment suppliers', 'connections.contacts': 'முக்கிய contacts', 'connections.save': 'Shortlistஇல் சேர்க்கவும்', 'connections.saved': 'Shortlistஇல் உள்ளது', 'connections.request': 'Verified introduction கோரவும்', 'connections.requested': 'Demo request உள்ளூரில் சேமிக்கப்பட்டது; செய்தி அனுப்பப்படவில்லை.', 'connections.verification': 'சரிபார்ப்பு தேவை', 'connections.noResults': 'உங்கள் தேடலுடன் பொருந்தும் connections இல்லை.',
  'opportunities.title': 'பெண் தொழிலாளர்களுக்கான வாய்ப்புகள்', 'opportunities.subtitle': 'திறன் அடிப்படையிலான employment மற்றும் training வாய்ப்புகளைக் கண்டறியவும்.', 'opportunities.demo': 'காட்சிக்கு மட்டுமே illustrative opportunities. விண்ணப்பிக்கும் முன் employer, role, skills மற்றும் terms சரிபார்க்கவும்.', 'opportunities.skills': 'உங்கள் skills', 'opportunities.skillsPlaceholder': 'எ.கா: sewing, communication, bookkeeping', 'opportunities.location': 'இடம்', 'opportunities.type': 'Employment type', 'opportunities.save': 'Opportunity சேமிக்கவும்', 'opportunities.saved': 'சேமிக்கப்பட்டது', 'opportunities.request': 'Employer details கோரவும்', 'opportunities.requested': 'Demo request உள்ளூரில் சேமிக்கப்பட்டது; செய்தி அனுப்பப்படவில்லை.', 'opportunities.matchResult': 'பொருந்தும் skills', 'opportunities.noResults': 'உங்கள் skills உடன் பொருந்தும் opportunities இன்னும் இல்லை.',
  'tracker.title': 'Launch Tracker', 'tracker.subtitle': 'ஒரு plan உடன் business tasks, milestones மற்றும் progress கண்காணிக்கவும்.', 'tracker.addTask': 'Task சேர்க்கவும்', 'tracker.taskPlaceholder': 'புதிய business task…', 'tracker.addMilestone': 'Milestone சேர்க்கவும்', 'tracker.milestonePlaceholder': 'புதிய milestone…', 'tracker.save': 'Tracker சேமிக்கவும்', 'tracker.saving': 'சேமிக்கிறது…', 'tracker.saved': 'Tracker இந்த workspaceஇல் சேமிக்கப்பட்டது.', 'tracker.progress': 'Progress', 'tracker.tasks': 'Tasks', 'tracker.milestones': 'Milestones', 'tracker.completed': 'முடிக்கப்பட்டது', 'tracker.delete': 'அழி', 'tracker.loading': 'Tracker ஏற்றுகிறது…', 'tracker.error': 'Tracker ஏற்றப்படவில்லை. நீங்கள் இன்னும் edit செய்து சேமிக்கலாம்.',
}

const supplemental = {
  en: {
    'businessTwin.choiceRequired': 'Choose a decision before saving.', 'businessTwin.lastSaved': 'Last saved decision',
    'common.allLocations': 'All locations', 'common.allTypes': 'All types', 'common.demo': 'Demo only',
    'common.integrationReady': 'Integration-ready demo schema', 'common.localOnly': 'Saved locally; nothing was sent.',
    'advertising.select': 'Select collaborator', 'tracker.editFallback': 'You can still edit and save it.',
  },
  hi: {
    'businessTwin.choiceRequired': 'सहेजने से पहले निर्णय चुनें।', 'businessTwin.lastSaved': 'अंतिम सहेजा गया निर्णय',
    'common.allLocations': 'सभी स्थान', 'common.allTypes': 'सभी प्रकार', 'common.demo': 'केवल डेमो',
    'common.integrationReady': 'integration-ready डेमो schema', 'common.localOnly': 'स्थानीय रूप से सहेजा गया; कुछ भी नहीं भेजा गया।',
    'advertising.select': 'collaborator चुनें', 'tracker.editFallback': 'आप फिर भी संपादन और सहेज सकते हैं।',
  },
  te: {
    'businessTwin.choiceRequired': 'సేవ్ చేయడానికి ముందు నిర్ణయాన్ని ఎంచుకోండి.', 'businessTwin.lastSaved': 'చివరిగా సేవ్ చేసిన నిర్ణయం',
    'common.allLocations': 'అన్ని ప్రాంతాలు', 'common.allTypes': 'అన్ని రకాలు', 'common.demo': 'కేవలం డెమో',
    'common.integrationReady': 'integration-ready డెమో schema', 'common.localOnly': 'స్థానికంగా సేవ్ చేయబడింది; ఏదీ పంపబడలేదు.',
    'advertising.select': 'collaboratorను ఎంచుకోండి', 'tracker.editFallback': 'మీరు ఇప్పటికీ edit చేసి save చేయవచ్చు.',
  },
  ta: {
    'businessTwin.choiceRequired': 'சேமிக்கும் முன் முடிவைத் தேர்ந்தெடுக்கவும்.', 'businessTwin.lastSaved': 'கடைசியாகச் சேமித்த முடிவு',
    'common.allLocations': 'அனைத்து இடங்கள்', 'common.allTypes': 'அனைத்து வகைகள்', 'common.demo': 'காட்சிக்கு மட்டுமே',
    'common.integrationReady': 'integration-ready காட்சி schema', 'common.localOnly': 'உள்ளூரில் சேமிக்கப்பட்டது; எதுவும் அனுப்பப்படவில்லை.',
    'advertising.select': 'collaboratorஐத் தேர்ந்தெடுக்கவும்', 'tracker.editFallback': 'நீங்கள் இன்னும் edit செய்து சேமிக்கலாம்.',
  },
}
for (const [language, values] of Object.entries(supplemental)) {
  Object.assign({ en, hi, te, ta }[language], values)
}

const chatVoice = {
  en: {
    'chat.providerChecking': 'Checking AI provider…', 'chat.providerConfigured': 'AI provider configured',
    'chat.providerNotConfigured': 'Rule-based fallback available', 'chat.providerUnavailable': 'AI status unavailable',
    'chat.providerQuota': 'AI provider has no credits remaining. Add credits or configure a working API key; showing rule-based guidance instead.',
    'chat.providerError': 'AI provider could not generate a response. Rule-based guidance is shown instead.',
    'chat.providerQuotaShort': 'AI provider quota exhausted',
    'chat.welcomeLabel': 'Welcome', 'chat.speakMessage': 'Read this response aloud',
    'chat.microphone': 'Speak question', 'chat.stopListening': 'Stop listening', 'chat.listening': 'Listening… speak now',
    'chat.voiceUnsupported': 'Voice input is not supported in this browser.',
    'chat.voiceError': 'Voice input could not start. Check microphone permission and try again.',
    'chat.microphoneDenied': 'Microphone access was denied. Allow microphone permission in your browser settings and try again.',
    'chat.microphoneUnavailable': 'No working microphone was found. Connect a microphone and try again.',
    'chat.speechServiceUnavailable': 'Speech recognition is unavailable. Check your connection and try again.',
    'chat.noSpeech': 'No speech was detected. Try again and speak clearly.',
    'chat.languageUnsupported': 'Speech recognition does not support this language in your browser. You can type your question instead.',
    'chat.speechPermissionDenied': 'Voice output is not allowed by this browser. Check its audio or speech settings and try again.',
    'chat.audioUnavailable': 'No working audio output was found. Check your speaker or audio device and try again.',
    'chat.voiceUnavailable': 'The requested voice is unavailable. Try another language or use the browser default voice.',
    'chat.speechUnsupported': 'Voice output is not supported in this browser.',
    'chat.speechError': 'Voice output could not play. Try again.', 'chat.voiceControls': 'Voice controls',
    'chat.listen': 'Listen', 'chat.pause': 'Pause', 'chat.resume': 'Resume', 'chat.stop': 'Stop',
    'chat.speaking': 'Reading response…', 'chat.paused': 'Response paused',
    'chat.voiceDisclaimer': 'Voice availability depends on your browser and installed voices.',
    'chat.aiDisclaimer': 'AI guidance is educational. Deterministic fallback guidance is shown when the provider is unavailable; verify professional, legal, tax, and funding advice.',
  },
  hi: {
    'chat.providerChecking': 'AI provider जाँच रहे हैं…', 'chat.providerConfigured': 'AI provider configured',
    'chat.providerNotConfigured': 'नियम-आधारित fallback उपलब्ध', 'chat.providerUnavailable': 'AI status उपलब्ध नहीं',
    'chat.providerQuota': 'AI provider के credits समाप्त हो गए हैं। credits जोड़ें या working API key configure करें; rule-based guidance दिख रही है।',
    'chat.providerError': 'AI provider response नहीं दे सका। rule-based guidance दिख रही है।',
    'chat.providerQuotaShort': 'AI provider quota समाप्त',
    'chat.welcomeLabel': 'स्वागत', 'chat.speakMessage': 'यह जवाब जोर से सुनें',
    'chat.microphone': 'प्रश्न बोलें', 'chat.stopListening': 'सुनना बंद करें', 'chat.listening': 'सुन रहे हैं… अभी बोलें',
    'chat.voiceUnsupported': 'इस ब्राउज़र में voice input उपलब्ध नहीं है।',
    'chat.voiceError': 'voice input शुरू नहीं हो सका। माइक्रोफ़ोन permission जाँचें।',
    'chat.microphoneDenied': 'माइक्रोफ़ोन एक्सेस अस्वीकार कर दिया गया। ब्राउज़र सेटिंग्स में अनुमति दें और फिर कोशिश करें।',
    'chat.microphoneUnavailable': 'कोई काम करने वाला माइक्रॉफ़ोन नहीं मिला। माइक्रॉफ़ोन कनेक्ट करें और फिर कोशिश करें।',
    'chat.speechServiceUnavailable': 'स्पीच रिकग्निशन उपलब्ध नहीं है। अपना connection जाँचें और फिर कोशिश करें।',
    'chat.noSpeech': 'कोई आवाज़ नहीं सुनी गई। फिर कोशिश करें और स्पष्ट बोलें।',
    'chat.languageUnsupported': 'इस ब्राउज़र में इस भाषा का स्पीच रिकग्निशन समर्थित नहीं है। आप प्रश्न टाइप कर सकते हैं।',
    'chat.speechPermissionDenied': 'इस ब्राउज़र ने voice output की अनुमति नहीं दी। audio या speech settings जाँचें और फिर कोशिश करें।',
    'chat.audioUnavailable': 'कोई काम करने वाला audio output नहीं मिला। speaker या audio device जाँचें और फिर कोशिश करें।',
    'chat.voiceUnavailable': 'चुना गया voice उपलब्ध नहीं है। दूसरी भाषा या browser default voice आज़माएँ।',
    'chat.speechUnsupported': 'इस ब्राउज़र में voice output उपलब्ध नहीं है।',
    'chat.speechError': 'voice output नहीं चल सका। फिर कोशिश करें।', 'chat.voiceControls': 'voice controls',
    'chat.listen': 'सुनें', 'chat.pause': 'रोकें', 'chat.resume': 'फिर चलाएँ', 'chat.stop': 'बंद करें',
    'chat.speaking': 'जवाब पढ़ा जा रहा है…', 'chat.paused': 'जवाब रुका है',
    'chat.voiceDisclaimer': 'voice की उपलब्धता आपके ब्राउज़र और installed voices पर निर्भर करती है।',
    'chat.aiDisclaimer': 'AI guidance educational है। provider unavailable होने पर deterministic fallback दिखता है; professional, legal, tax और funding advice verify करें।',
  },
  te: {
    'chat.providerChecking': 'AI providerను తనిఖీ చేస్తున్నారు…', 'chat.providerConfigured': 'AI provider configured',
    'chat.providerNotConfigured': 'నియమ ఆధారిత fallback అందుబాటులో ఉంది', 'chat.providerUnavailable': 'AI status అందుబాటులో లేదు',
    'chat.providerQuota': 'AI provider credits समाप्त అయ్యాయి. credits జోడించండి లేదా working API key configure చేయండి; rule-based guidance చూపుతోంది.',
    'chat.providerError': 'AI provider response ఇవ్వలేకపోయింది. rule-based guidance చూపుతోంది.',
    'chat.providerQuotaShort': 'AI provider quota समाप्त',
    'chat.welcomeLabel': 'స్వాగతం', 'chat.speakMessage': 'ఈ సమాధానాన్ని పెద్దగా వినండి',
    'chat.microphone': 'ప్రశ్నను చెప్పండి', 'chat.stopListening': 'వినడం ఆపండి', 'chat.listening': 'వింటున్నాం… ఇప్పుడు చెప్పండి',
    'chat.voiceUnsupported': 'ఈ బ్రౌజర్‌లో voice input అందుబాటులో లేదు.',
    'chat.voiceError': 'voice input ప్రారంభం కాలేదు. microphone permissionను తనిఖీ చేయండి.',
    'chat.microphoneDenied': 'మైక్ యాక్సెస్ నిరాకరించబడింది. బ్రౌజర్ settingsలో అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.',
    'chat.microphoneUnavailable': 'పని చేసే మైక్ కనుగొనబడలేదు. మైక్ కనెక్ట్ చేసి మళ్లీ ప్రయత్నించండి.',
    'chat.speechServiceUnavailable': 'Speech recognition అందుబాటులో లేదు. connectionను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    'chat.noSpeech': 'మాట వినబడలేదు. మళ్లీ ప్రయత్నించి స్పష్టంగా మాట్లాడండి.',
    'chat.languageUnsupported': 'ఈ బ్రౌజర్‌లో ఈ భాష speech recognitionకు మద్దతు లేదు. మీరు ప్రశ్నను టైప్ చేయవచ్చు.',
    'chat.speechPermissionDenied': 'ఈ బ్రౌజర్ voice outputను అనుమతించలేదు. audio లేదా speech settingsను తనిఖీ చేయండి.',
    'chat.audioUnavailable': 'పని చేసే audio output కనుగొనబడలేదు. speaker లేదా audio deviceను తనిఖీ చేయండి.',
    'chat.voiceUnavailable': 'ఎంచుకున్న voice అందుబాటులో లేదు. మరో భాష లేదా browser default voiceను ప్రయత్నించండి.',
    'chat.speechUnsupported': 'ఈ బ్రౌజర్‌లో voice output అందుబాటులో లేదు.',
    'chat.speechError': 'voice output ప్లే కాలేదు. మళ్లీ ప్రయత్నించండి.', 'chat.voiceControls': 'voice controls',
    'chat.listen': 'వినండి', 'chat.pause': 'ఆపండి', 'chat.resume': 'మళ్లీ ప్రారంభించండి', 'chat.stop': 'ఆపండి',
    'chat.speaking': 'సమాధానం చదవబడుతోంది…', 'chat.paused': 'సమాధానం ఆపబడింది',
    'chat.voiceDisclaimer': 'voice లభ్యత మీ బ్రౌజర్ మరియు installed voicesపై ఆధారపడి ఉంటుంది.',
    'chat.aiDisclaimer': 'AI guidance educational. provider unavailable అయినప్పుడు deterministic fallback కనిపిస్తుంది; professional, legal, tax మరియు funding adviceను verify చేయండి.',
  },
  ta: {
    'chat.providerChecking': 'AI providerஐச் சரிபார்க்கிறோம்…', 'chat.providerConfigured': 'AI provider configured',
    'chat.providerNotConfigured': 'நெறிமுறை fallback கிடைக்கிறது', 'chat.providerUnavailable': 'AI status கிடைக்கவில்லை',
    'chat.providerQuota': 'AI provider credits தீர்ந்துவிட்டன. credits சேர்க்கவும் அல்லது working API key configure செய்யவும்; rule-based guidance காட்டப்படுகிறது.',
    'chat.providerError': 'AI provider பதிலளிக்க முடியவில்லை. rule-based guidance காட்டப்படுகிறது.',
    'chat.providerQuotaShort': 'AI provider quota தீர்ந்தது',
    'chat.welcomeLabel': 'வரவேற்பு', 'chat.speakMessage': 'இந்தப் பதிலை உரத்துக் கேளுங்கள்',
    'chat.microphone': 'கேள்வியைப் பேசுங்கள்', 'chat.stopListening': 'கேட்பதை நிறுத்துங்கள்', 'chat.listening': 'கேட்கிறோம்… இப்போது பேசுங்கள்',
    'chat.voiceUnsupported': 'இந்த உலாவியில் voice input கிடைக்காது.',
    'chat.voiceError': 'voice input தொடங்கவில்லை. microphone அனுமதியைச் சரிபார்க்கவும்.',
    'chat.microphoneDenied': 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதித்து மீண்டும் முயற்சிக்கவும்.',
    'chat.microphoneUnavailable': 'செயல்படும் மைக்ரோஃபோன் கிடைக்கவில்லை. மைக்ரோஃபோனை இணைத்து மீண்டும் முயற்சிக்கவும்.',
    'chat.speechServiceUnavailable': 'பேச்சு அங்கீகாரம் கிடைக்கவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    'chat.noSpeech': 'பேச்சு கேட்கவில்லை. மீண்டும் முயற்சித்து தெளிவாகப் பேசவும்.',
    'chat.languageUnsupported': 'இந்த உலாவியில் இந்த மொழிக்கான பேச்சு அங்கீகாரம் ஆதரிக்கப்படவில்லை. நீங்கள் கேள்வியைத் தட்டச்சு செய்யலாம்.',
    'chat.speechPermissionDenied': 'இந்த உலாவி ஒலி வெளியீட்டை அனுமதிக்கவில்லை. ஒலி அல்லது பேச்சு அமைப்புகளைச் சரிபார்க்கவும்.',
    'chat.audioUnavailable': 'செயல்படும் ஒலி வெளியீடு கிடைக்கவில்லை. ஸ்பீக்கர் அல்லது ஒலி சாதனத்தைச் சரிபார்க்கவும்.',
    'chat.voiceUnavailable': 'தேர்ந்த voice கிடைக்கவில்லை. மற்றொரு மொழி அல்லது உலாவி இயல்புநிலை voiceஐ முயற்சிக்கவும்.',
    'chat.speechUnsupported': 'இந்த உலாவியில் voice output கிடைக்காது.',
    'chat.speechError': 'voice output இயங்கவில்லை. மீண்டும் முயற்சிக்கவும்.', 'chat.voiceControls': 'voice controls',
    'chat.listen': 'கேளுங்கள்', 'chat.pause': 'நிறுத்துங்கள்', 'chat.resume': 'தொடருங்கள்', 'chat.stop': 'நிறுத்துங்கள்',
    'chat.speaking': 'பதில் வாசிக்கப்படுகிறது…', 'chat.paused': 'பதில் நிறுத்தப்பட்டது',
    'chat.voiceDisclaimer': 'voice கிடைக்கும் தன்மை உங்கள் உலாவி மற்றும் நிறுவப்பட்ட voicesஐப் பொறுத்தது.',
    'chat.aiDisclaimer': 'AI guidance கல்வி நோக்கத்திற்கானது. provider unavailable ஆகும்போது deterministic fallback தெரியும்; professional, legal, tax மற்றும் funding adviceஐச் சரிபார்க்கவும்.',
  },
}
for (const [language, values] of Object.entries(chatVoice)) {
  Object.assign({ en, hi, te, ta }[language], values)
}

const dictionaries = { en, hi, te, ta }
const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') return 'en'
    try {
      const saved = window.localStorage.getItem('udyam-language')
      return LANGUAGES.some((item) => item.id === saved) ? saved : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = language
    try { window.localStorage.setItem('udyam-language', language) } catch { /* storage can be unavailable */ }
  }, [language])

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key, fallback = key) => dictionaries[language]?.[key] || en[key] || fallback,
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n() {
  const context = useContext(LanguageContext)
  if (context) return context
  return { language: 'en', setLanguage: () => {}, t: (key, fallback = key) => en[key] || fallback }
}

export function LanguageSelector({ className = '' }) {
  const { language, setLanguage, t } = useI18n()
  return <label className={className}><span className="sr-only">{t('language.label', 'Interface language')}</span><select id="language-selector" data-language-selector aria-label={t('language.label', 'Interface language')} value={language} onChange={(event) => setLanguage(event.target.value)} className="h-10 w-full min-w-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-2 font-body text-label-sm text-light-primary outline-none focus:ring-2 focus:ring-light-primary">{LANGUAGES.map((item) => <option key={item.id} value={item.id}>{item.native}</option>)}</select></label>
}
