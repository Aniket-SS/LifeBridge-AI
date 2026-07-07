/* ==========================================================================
   LifeBridge AI Emergency Response Coordinator - India Version
   ========================================================================== */

// Global Application State
let currentLang = 'en';
let activeDisaster = 'flood';
let activeView = 'dashboard';
let map = null;
let shelterLayer = null;
let hazardLayer = null;
let routeLayer = null;
let userReportsLayer = null;

// Web Audio API context for SOS alarm
let audioCtx = null;
let sirenInterval = null;
let oscillator = null;
let gainNode = null;
let isSosAlarmPlaying = false;

// Simulated Database in LocalStorage (Indian Context)
const STORAGE_PREFIX = "lifebridge_";
const DEFAULT_CHECKINS = [
    { name: "Aarav Sharma", phone: "+91 98765 43210", location: "Kurla BMC Municipal School Shelter", status: "safe_healthy", time: "5 mins ago" },
    { name: "Priya Patel", phone: "+91 99887 76655", location: "Hindmata Municipal Transit Shelter", status: "needs_supplies", time: "18 mins ago" },
    { name: "Amit Mukhopadhyay", phone: "+91 90011 22334", location: "Milan Subway BMC Sanctuary", status: "injured_stable", time: "45 mins ago" }
];

const DEFAULT_SUPPLIES = {
    flood: [
        { id: 1, item: "Clean Drinking Water (500 Liters)", category: "water_food", priority: "critical", location: "Kurla BMC Municipal School Shelter", contact: "BMC Inspector Sawant (+91 99300 11916)", status: "pending" },
        { id: 2, item: "Rations & Dry Snacks (100 packets)", category: "water_food", priority: "high", location: "Hindmata Municipal Transit Shelter", contact: "NGO volunteer Anita (+91 98200 44556)", status: "route" },
        { id: 3, item: "First Aid Kits & Anti-venom / ORS Packets", category: "medical", priority: "critical", location: "Milan Subway BMC Sanctuary", contact: "Dr. Patil (+91 98111 22233)", status: "pending" }
    ],
    earthquake: [
        { id: 4, item: "Emergency Tents & Tarpaulins", category: "shelter_warmth", priority: "critical", location: "Jawaharlal Nehru Stadium Relief Camp", contact: "NDRF Inspector Yadav (+91 11 24363260)", status: "pending" },
        { id: 5, item: "First Aid & Orthopedic Splints", category: "medical", priority: "critical", location: "Dwarka Open Ground Sanctuary", contact: "Dr. Sandeep Verma (+91 99555 44433)", status: "pending" }
    ],
    cyclone: [
        { id: 6, item: "Dry Food Packets & Milk Powder (200 kgs)", category: "water_food", priority: "high", location: "Colaba Navy Community Center", contact: "Lt. Cmdr. Singh (+91 22 22751000)", status: "route" },
        { id: 7, item: "High-power Flashlights & Batteries", category: "hygiene", priority: "medium", location: "BMC Sion Sports Complex", contact: "BMC Ward Officer (+91 99200 88877)", status: "pending" }
    ],
    accident: [
        { id: 8, item: "Chemical Hazard Respirators / Gas Masks", category: "medical", priority: "critical", location: "Potrero Hill Safe Zone", contact: "HAZMAT Inspector Patil (+91 22 27780000)", status: "pending" }
    ]
};

// Initial Mock Reports Feed (Indian Context)
const MOCK_REPORTS = {
    flood: [
        { title: "Mithi River Overflow", desc: "Mithi River water levels breached danger mark near Kurla. BMC starting evacuation.", time: "Just now", type: "system", reporter: "BMC Disaster Control Room" },
        { title: "Milan Subway Closed", desc: "Water logged up to 4 feet at Milan Subway. Traffic diverted to SV Road.", time: "8 mins ago", type: "road", reporter: "Mumbai Traffic Police" },
        { title: "NDRF Deployment", desc: "3 NDRF teams dispatched to Hindmata and Sion low-lying pockets for relief.", time: "15 mins ago", type: "system", reporter: "NDRF HQ Delhi" }
    ],
    earthquake: [
        { title: "Magnitude 5.8 Tremor in NCR", desc: "Epicenter near Ridge Fault. Tremors felt across Delhi, Noida, Gurgaon.", time: "Just now", type: "system", reporter: "Indian Meteorological Dept (IMD)" },
        { title: "Metro Services Halted", desc: "Delhi Metro halts operations momentarily on Yellow Line for structural safety inspects.", time: "10 mins ago", type: "road", reporter: "DMRC Control" },
        { title: "Structural Cracks", desc: "Vikas Marg road cracks detected near ITO bridge. Lanes blocked.", time: "20 mins ago", type: "road", reporter: "Delhi Traffic Unit" }
    ],
    cyclone: [
        { title: "Cyclone Nisarga-II Landfall", desc: "Extreme storm surge hitting Alibaug coast. Winds up to 125 km/h. Coastal red alert.", time: "Just now", type: "system", reporter: "IMD Cyclone Alert Division" },
        { title: "Fallen Trees on Marine Drive", desc: "3 large coconut trees uprooted blocking Marine Drive north lane. BMC clearing team dispatched.", time: "12 mins ago", type: "road", reporter: "Citizen Report" }
    ],
    accident: [
        { title: "Gas Leak Exclusion Zone", desc: "Toxic emission reported near industrial chemical plant in Taloja MIDC. Keep clear.", time: "Just now", type: "system", reporter: "Maharashtra Pollution Control (MPCB)" },
        { title: "BMC Health Alert", desc: "Residents in Vashi & CBD Belapur advised to stay indoors and keep wet cloth over face.", time: "5 mins ago", type: "hazard", reporter: "Navi Mumbai Disaster Unit" }
    ]
};

// Translation Dictionaries (EN, ES, JA, HI - Indianized)
const TRANSLATIONS = {
    en: {
        nav_dashboard: "BMC Relief Console",
        nav_assistant: "AI Assistant",
        nav_registry: "Safety Check-In",
        nav_supplies: "Supply Board",
        nav_training: "Preparedness Quiz",
        nav_firstaid: "First Aid Guide",
        disaster_scenario: "Active Scenario:",
        disaster_flood: "Flood (Monsoon Deluge)",
        disaster_earthquake: "Earthquake (NCR Zone)",
        disaster_cyclone: "Cyclone Nisarga",
        disaster_accident: "Industrial Leak (MIDC)",
        ticker_title: "BMC LIVE BROADCAST",
        map_title: "Live India Emergency Mapping Matrix",
        map_hint: "Double-click / Tap map to report custom safety incident",
        metrics_title: "Emergency Resource Allocation",
        metrics_shelter: "Shelter Space",
        metrics_water: "Clean Water",
        metrics_medical: "Medical Staff",
        feeds_title: "Active BMC & NDRF Distress Feed",
        chatbot_options_title: "Emergency Diagnostic Aid",
        chatbot_options_desc: "Select a preset question to receive instant critical guides & shelter coordinates.",
        chatbot_header_name: "Sentinel Crisis AI Agent",
        chatbot_status: "Active Relief Guide (India)",
        registry_checkin_title: "Mark Yourself / Family Member Safe",
        registry_checkin_desc: "Register status details to help rescue workers, NDRF, and BMC identify your safety location.",
        registry_form_name: "Full Name",
        registry_form_phone: "Contact Phone",
        registry_form_location: "Current Location / Shelter",
        registry_form_status: "Medical & Survival Condition",
        status_healthy: "Safe & Healthy (No Assistance Needed)",
        status_supplies: "Safe but Needs Supplies (Food/Water)",
        status_injured: "Injured but Stable (Needs Minor Medical aid)",
        status_stranded: "Stranded (Requires active Evacuation assistance)",
        registry_form_notes: "Additional Notes (Optional)",
        registry_form_submit: "Register Safety Status",
        registry_search_title: "Search Safe Check-In Records",
        table_name: "Name",
        table_status: "Status",
        table_location: "Current Location",
        table_time: "Checked In",
        supply_req_title: "Post Critical Supply Request",
        supply_req_desc: "Need infant supplies, critical medication, food rations or shelter gear? Request peer support.",
        supply_form_item: "Required Resource / Item",
        supply_form_category: "Category",
        cat_water: "Water & Rations",
        cat_medical: "Medical & First Aid",
        cat_shelter: "Shelter & Warmth",
        cat_hygiene: "Hygiene & Infant Care",
        supply_form_priority: "Urgency Priority",
        priority_critical: "🔴 Critical (Immediate Threat)",
        priority_high: "🟠 High (Need within 12 hours)",
        priority_medium: "🟡 Medium (Supplies running low)",
        supply_form_location: "Location / Delivery Destination",
        supply_form_contact: "On-site Contact",
        supply_form_submit: "Publish Aid Request",
        supply_board_title: "Active Relief Requests",
        supply_board_sync: "Synchronized Live",
        quiz_title: "Disaster Survival Preparedness Training",
        quiz_desc: "Test your survival skills and understanding of standard emergency protocols. Complete this trivia assessment matching the active scenario to gain a certifiable badge.",
        quiz_btn_start: "Begin Knowledge Assessment",
        quiz_btn_next: "Next Question",
        quiz_btn_restart: "Retake Assessment",
        quiz_cert_title: "Knowledge Assessment Complete!",
        quiz_badge_earned: "Badge Earned",
        quiz_question_counter: "Question"
    },
    es: {
        nav_dashboard: "Consola de Alivio",
        nav_assistant: "Asistente IA",
        nav_registry: "Registro de Seguridad",
        nav_supplies: "Suministros",
        nav_training: "Prueba de Preparación",
        nav_firstaid: "Primeros Auxilios",
        disaster_scenario: "Escenario Activo:",
        disaster_flood: "Inundación (Monzón)",
        disaster_earthquake: "Terremoto",
        disaster_cyclone: "Ciclón",
        disaster_accident: "Fuga Química (MIDC)",
        ticker_title: "TRANSMISIÓN EN VIVO",
        map_title: "Matriz de Navegación de India",
        map_hint: "Doble clic / Toca el mapa para reportar incidentes",
        metrics_title: "Asignación de Recursos para Desastres",
        metrics_shelter: "Espacio de Refugio",
        metrics_water: "Agua Limpia",
        metrics_medical: "Personal Médico",
        feeds_title: "Canal de Alertas y Reportes Activos",
        chatbot_options_title: "Ayuda de Diagnóstico",
        chatbot_options_desc: "Seleccione una pregunta para recibir guías instantáneas y coordenadas de refugios.",
        chatbot_header_name: "Agente de Asistencia de Crisis",
        chatbot_status: "Guía de Alivio Activo",
        registry_checkin_title: "Marcarse como Seguro / Registrar Familiar",
        registry_checkin_desc: "Registre detalles de estado para ayudar a rescatistas y familiares a identificar su ubicación.",
        registry_form_name: "Nombre Completo",
        registry_form_phone: "Teléfono de Contacto",
        registry_form_location: "Ubicación Actual / Refugio",
        registry_form_status: "Condición Médica y de Supervivencia",
        status_healthy: "Seguro y Sano (No requiere asistencia)",
        status_supplies: "Seguro pero Necesita Suministros",
        status_injured: "Lesionado pero Estable (Ayuda médica menor)",
        status_stranded: "Atrapado (Requiere rescate activo)",
        registry_form_notes: "Notas Adicionales (Opcional)",
        registry_form_submit: "Registrar Estado de Seguridad",
        registry_search_title: "Buscar Registros de Seguridad",
        table_name: "Nombre",
        table_status: "Estado",
        table_location: "Ubicación Actual",
        table_time: "Registrado",
        supply_req_title: "Publicar Solicitud Crítica de Suministros",
        supply_req_desc: "¿Necesita medicina, alimentos o equipo de refugio? Solicite apoyo entre pares.",
        supply_form_item: "Recurso / Artículo Requerido",
        supply_form_category: "Categoría",
        cat_water: "Agua y Raciones",
        cat_medical: "Médico y Primeros Auxilios",
        cat_shelter: "Refugio y Abrigo",
        cat_hygiene: "Higiene y Cuidado Infantil",
        supply_form_priority: "Prioridad de Urgencia",
        priority_critical: "🔴 Crítico (Amenaza Inmediata)",
        priority_high: "🟠 Alto (Necesita en 12 horas)",
        priority_medium: "🟡 Medio (Suministros bajos)",
        supply_form_location: "Ubicación / Destino de Entrega",
        supply_form_contact: "Contacto en el Sitio",
        supply_form_submit: "Publicar Solicitud de Ayuda",
        supply_board_title: "Solicitudes de Socorro Activas",
        supply_board_sync: "Sincronizado en Vivo",
        quiz_title: "Entrenamiento de Supervivencia",
        quiz_desc: "Evalúe sus habilidades y protocolos. Complete la evaluación correspondiente al desastre para obtener una insignia.",
        quiz_btn_start: "Comenzar Evaluación de Conocimientos",
        quiz_btn_next: "Siguiente Pregunta",
        quiz_btn_restart: "Rehacer Evaluación",
        quiz_cert_title: "¡Evaluación de Conocimiento Completa!",
        quiz_badge_earned: "Insignia Ganada",
        quiz_question_counter: "Pregunta"
    },
    ja: {
        nav_dashboard: "救護管理コンソール",
        nav_assistant: "AIアシスタント",
        nav_registry: "安否確認登録",
        nav_supplies: "物資コーディネート",
        nav_training: "防災クイズ",
        nav_firstaid: "応急手当ガイド",
        disaster_scenario: "有効な災害シナリオ:",
        disaster_flood: "洪水（モンスーン）",
        disaster_earthquake: "地震（デリー首都圏）",
        disaster_cyclone: "サイクロン・二サルガ",
        disaster_accident: "化学薬品漏洩（MIDC）",
        ticker_title: "緊急ニュース速報",
        map_title: "インド避難安全ナビゲーションマップ",
        map_hint: "地図をダブルクリック / タップしてカスタム災害事故を報告",
        metrics_title: "避難所および救護資材配分率",
        metrics_shelter: "避難所収容量",
        metrics_water: "飲料水確保率",
        metrics_medical: "医療班稼働率",
        feeds_title: "NDRF救助要請フィード",
        chatbot_options_title: "災害対応診断アシスト",
        chatbot_options_desc: "プリセット質問を選択すると、応急手順や最寄りの避難所情報を瞬時に返答します。",
        chatbot_header_name: "災害救援エージェント",
        chatbot_status: "オンライン緊急ガイダンス",
        registry_checkin_title: "自身の安全・家族の安否状況の登録",
        registry_checkin_desc: "救助チームや家族が現在地と健康状態を確認できるよう、安否詳細を登録してください。",
        registry_form_name: "氏名",
        registry_form_phone: "緊急連絡先番号",
        registry_form_location: "現在の滞在場所・避難所名",
        registry_form_status: "健康・生存コンディション状況",
        status_healthy: "無事・健康 (支援不要)",
        status_supplies: "避難中 (水・食料等の物資が必要)",
        status_injured: "負傷・容体安定 (軽度の医療支援が必要)",
        status_stranded: "孤立・救助要請 (緊急避難支援が必要)",
        registry_form_notes: "特記事項・追記情報 (任意)",
        registry_form_submit: "安全情報を登録する",
        registry_search_title: "安否確認データベース検索",
        table_name: "氏名",
        table_status: "安否ステータス",
        table_location: "現在の場所",
        table_time: "登録日時",
        supply_req_title: "緊急支援物資の要請投稿",
        supply_req_desc: "乳幼児用品、処方薬、非常食、寝具などが必要な場合、地域救援ネットワークに要請を発信します。",
        supply_form_item: "必要とする物資・品目",
        supply_form_category: "カテゴリー",
        cat_water: "飲料水・非常食",
        cat_medical: "救急薬品・応急キット",
        cat_shelter: "テント・防寒・寝具",
        cat_hygiene: "衛生用品・育児用品",
        supply_form_priority: "緊急優先度",
        priority_critical: "🔴 最優先 (生命の危機)",
        priority_high: "🟠 高 (12時間以内に必要)",
        priority_medium: "🟡 中 (備蓄減少中)",
        supply_form_location: "お届け先・避難所住所",
        supply_form_contact: "現地担当者情報",
        supply_form_submit: "支援要請を救援掲示板に投稿",
        supply_board_title: "アクティブ物資救援掲示板",
        supply_board_sync: "ライブ同期中",
        quiz_title: "災害サバイバル防災トレーニング",
        quiz_desc: "生存スキルと標準的な緊急避難プロトコルをテストします。現在のアクティブな災害シナリオに対応する防災クイズを完答して、認定バッジを取得しましょう。",
        quiz_btn_start: "防災知識テストを開始",
        quiz_btn_next: "次の問題へ",
        quiz_btn_restart: "テストを再受講",
        quiz_cert_title: "防災知識トレーニング修了！",
        quiz_badge_earned: "獲得したバッジ",
        quiz_question_counter: "設問"
    },
    hi: {
        nav_dashboard: "बीएमसी राहत कंसोल",
        nav_assistant: "एआई सहायक",
        nav_registry: "सुरक्षा चेक-इन",
        nav_supplies: "राहत आपूर्ति",
        nav_training: "तैयारी प्रश्नोत्तरी",
        nav_firstaid: "प्राथमिक चिकित्सा",
        disaster_scenario: "सक्रिय आपदा:",
        disaster_flood: "बाढ़ (मानसून जलप्रलय)",
        disaster_earthquake: "भूकंप (NCR क्षेत्र)",
        disaster_cyclone: "चक्रवात निसर्ग",
        disaster_accident: "औद्योगिक गैस रिसाव (MIDC)",
        ticker_title: "बीएमसी लाइव बुलेटिन",
        map_title: "लाइव भारत आपातकालीन मानचित्रण",
        map_hint: "कस्टम आपदा घटना की रिपोर्ट करने के लिए मानचित्र पर डबल-क्लिक करें",
        metrics_title: "आपदा राहत संसाधन आवंटन",
        metrics_shelter: "शरणस्थल क्षमता",
        metrics_water: "स्वच्छ पेयजल",
        metrics_medical: "चिकित्सा कर्मचारी",
        feeds_title: "सक्रिय बीएमसी और एनडीआरएफ फ़ीड",
        chatbot_options_title: "आपातकालीन एआई निदान",
        chatbot_options_desc: "त्वरित सहायता गाइड और निकटतम आश्रय स्थान के लिए पहले से निर्धारित प्रश्न चुनें।",
        chatbot_header_name: "संकट राहत सहायक",
        chatbot_status: "सक्रिय आपातकालीन मार्गदर्शन",
        registry_checkin_title: "स्वयं या परिवार को सुरक्षित चिह्नित करें",
        registry_checkin_desc: "राहत कार्यकर्ताओं और एनडीआरएफ को आपकी सुरक्षा स्थिति की पहचान करने में मदद के लिए विवरण दर्ज करें।",
        registry_form_name: "पूरा नाम",
        registry_form_phone: "संपर्क फोन नंबर",
        registry_form_location: "वर्तमान स्थान / आश्रय गृह",
        registry_form_status: "चिकित्सा और जीवन रक्षा स्थिति",
        status_healthy: "सुरक्षित और स्वस्थ (किसी सहायता की आवश्यकता नहीं)",
        status_supplies: "सुरक्षित लेकिन आपूर्ति (भोजन/पानी) की आवश्यकता है",
        status_injured: "घायल लेकिन स्थिर (मामूली चिकित्सा सहायता की आवश्यकता)",
        status_stranded: "फंसे हुए हैं (सक्रिय बचाव सहायता की आवश्यकता)",
        registry_form_notes: "अतिरिक्त टिप्पणी (वैकल्पिक)",
        registry_form_submit: "सुरक्षा स्थिति दर्ज करें",
        registry_search_title: "सुरक्षित चेक-इन रिकॉर्ड खोजें",
        table_name: "नाम",
        table_status: "स्थिति",
        table_location: "वर्तमान स्थान",
        table_time: "चेक-इन का समय",
        supply_req_title: "आपातकालीन राहत आपूर्ति अनुरोध पोस्ट करें",
        supply_req_desc: "शिशु आहार, महत्वपूर्ण दवाएं, राशन या आश्रय उपकरण चाहिए? सहायता का अनुरोध करें।",
        supply_form_item: "आवश्यक संसाधन / वस्तु",
        supply_form_category: "श्रेणी",
        cat_water: "पेयजल और राशन",
        cat_medical: "चिकित्सा और प्राथमिक चिकित्सा",
        cat_shelter: "आश्रय और कंबल",
        cat_hygiene: "स्वच्छता और शिशु देखभाल",
        supply_form_priority: "तत्परता प्राथमिकता",
        priority_critical: "🔴 गंभीर (तत्काल खतरा)",
        priority_high: "🟠 उच्च (12 घंटे के भीतर आवश्यकता)",
        priority_medium: "🟡 मध्यम (आपूर्ति कम हो रही है)",
        supply_form_location: "वितरण स्थान / गंतव्य",
        supply_form_contact: "आधिकारिक संपर्क",
        supply_form_submit: "सहायता अनुरोध प्रकाशित करें",
        supply_board_title: "सक्रिय राहत आपूर्ति बोर्ड",
        supply_board_sync: "लाइव सिंक्रोनाइज्ड",
        quiz_title: "आपदा उत्तरजीविता तैयारी प्रशिक्षण",
        quiz_desc: "अपने अस्तित्व कौशल और मानक आपातकालीन प्रोटोकॉल का परीक्षण करें। प्रमाणन बैज प्राप्त करने के लिए आपदा से संबंधित इस मूल्यांकन को पूरा करें।",
        quiz_btn_start: "ज्ञान मूल्यांकन शुरू करें",
        quiz_btn_next: "अगला प्रश्न",
        quiz_btn_restart: "पुनः मूल्यांकन लें",
        quiz_cert_title: "तैयारी मूल्यांकन पूरा हुआ!",
        quiz_badge_earned: "अर्जित बैज",
        quiz_question_counter: "प्रश्न"
    }
};

// Simulated Interactive AI Chatbot Database (Indian Context)
const AI_RESPONSE_DATABASE = {
    flood: {
        shelter: "The nearest active flood shelter is **Hindmata Municipal Transit Shelter** located at 19.0182, 72.8436 (Hindmata BMC School building). The current capacity is 88% occupied. Alternatively, **Kurla Relief Camp** (19.0680, 72.8790) is open at 52% capacity. Avoid Mithi River pockets.",
        aid: "If stranded by water logging in Mumbai:\n1. Stay calm. Move to the upper floors of the municipal concrete structures.\n2. Do NOT touch or walk near rusted metal poles or hanging cables to avoid electrocution.\n3. Turn off gas cylinders and electrical mains.\n4. Call NDRF emergency cell or dial 1916 for municipal rescue boats.",
        checklist: "Monsoon flood kit essentials:\n- Clean drinking water boiling tablets\n- Dry snacks (biscuits, standard energy supplements)\n- LED flashlight & thick candles\n- ORS packets for hydration\n- Plastic zipped wallet containing Aadhaar/Identity cards\n- First Aid medicines & mosquito repellents",
        default: "Severe water logging reported. BMC disaster management active. Main hazardous zones highlighted in Red on map. Do you need coordinates on 'shelter', 'cpr guidelines', or 'water supplies'?"
    },
    earthquake: {
        shelter: "Relief camps in Delhi NCR are positioned on open ground areas. **Jawaharlal Nehru Stadium Relief Camp** is active at 28.5828, 77.2344 (ample space, 25% capacity). **Dwarka Open Ground Sanctuary** is at 28.5921, 77.0460.",
        aid: "During active tremors:\n1.DROP, COVER, HOLD under a strong wooden desk/bed.\n2. If inside a high-rise apartments, do NOT run towards the elevators.\n3. Stay clear of hanging high-voltage overhead wires and glass panels.\n4. Stand in open parks if outside.",
        checklist: "Earthquake survival checklist:\n- Rigid helmets and heavy gloves\n- N95 mask against concrete dust\n- Bandages & antiseptic Dettol/Savlon liquid\n- Whistle to attract search teams\n- Emergency transistor radio for NDRF news",
        default: "NCR Seismic zone active. Stay on ground fields if structural fissures exist. Ask me about 'shelter', 'tremor protocol', or 'survival kit'."
    },
    cyclone: {
        shelter: "Coastal cyclone shelters are active. **Colaba Navy Community Center** (18.9050, 72.8120) and **BMC Sion Sports Complex** (19.0380, 72.8630) are designated high wind shelters.",
        aid: "High wind / Cyclone protocol:\n1. Unplug electronic appliances to avoid surge damage.\n2. Gather family in central interior rooms (corridors/bathrooms) without windows.\n3. Keep phone lines free of non-critical messaging to maintain cell towers.\n4. Follow updates from BMC Control Room.",
        checklist: "Cyclone Nisarga kit essentials:\n- Fully charged power banks & dry battery radios\n- Heavy plastic tarps\n- Waterproof matches or gas lighters\n- Dry snacks (parched rice, pulses, bottled water)\n- Anti-bacterial skin ointments",
        default: "Cyclone landfall active. Secure sliding windows. Avoid sea-face promenades. Ask me about 'safe shelter', 'wind protocol', or 'cyclone supply list'."
    },
    accident: {
        shelter: "Hazardous exclusion plume active near Taloja/Thane industrial area. Safe shelter has been designated at **Thane Municipal Ground Shelter** (19.2000, 72.9700) or **Navi Mumbai Help Desk (Vashi)** (19.0730, 72.9980) outside plume trajectory.",
        aid: "Chemical leak protocol:\n1. Shelter inside immediately. Lock all glass windows.\n2. Switch off split/window air conditioners and ventilation fans.\n3. Place damp bedsheets/towels in the gap under front doors to trap particulate matter.\n4. Cover mouth and nose with a wet handkerchief.",
        checklist: "Hazardous containment kit:\n- Duct tape and plastic bags\n- Heavy face masks / handkerchiefs\n- Eyewash bottles and saline solutions\n- Thick washing gloves",
        default: "Industrial Chemical Leak reported at MIDC zone. Air quality hazardous warning. Shelter in place. Ask me about 'shelter location', 'containment protocol', or 'decontamination kit'."
    }
};

// Quiz Pool Data (Indian Context)
const QUIZ_QUESTIONS = {
    flood: [
        {
            q: "If you encounter a heavily flooded street/subway in Mumbai (e.g., Hindmata or Milan Subway), you should:",
            options: [
                "Drive through quickly to avoid getting engine exhaust wet",
                "Turn around, seek an alternative flyover or high ground",
                "Get out and walk through the water to see where the drain opens",
                "Wait on the divider for the tide to go down"
            ],
            correct: 1,
            exp: "BMC and Traffic police advise: Turn around! Subway waters rise extremely fast during high tide monsoons. Walking exposes you to open manholes."
        },
        {
            q: "Why are electrocutions a high danger in waterlogged Indian streets?",
            options: [
                "The street lamps use solar panels",
                "Rusted metal poles or loose wiring can leak electricity into standing water",
                "Car batteries discharge directly to roads",
                "Water is naturally magnetic"
            ],
            correct: 1,
            exp: "Loose overhead wires, low municipal distribution boxes, or rusted street lighting columns can short and electrify surrounding water pools."
        },
        {
            q: "Which authority manages local ward rescue boats and pumps in Mumbai?",
            options: [
                "Indian Railways",
                "Municipal Corporation (BMC / Vasant Sena)",
                "BMC Disaster Management Control Room (1916 / NDRF)",
                "Forest Department"
            ],
            correct: 2,
            exp: "BMC's Disaster Management Division maintains local ward assistance, operates pump houses, and mobilizes rescue boats (Dial 1916)."
        }
    ],
    earthquake: [
        {
            q: "If you feel earthquake tremors in a Delhi high-rise apartment, you should:",
            options: [
                "Take the elevator immediately to reach the ground park",
                "Stand close to large glass windows to check outdoor state",
                "Drop, Cover, and Hold On under a heavy dining table/bed",
                "Try to climb to the water tank structure"
            ],
            correct: 2,
            exp: "Elevators can lose power or get jammed due to structural distortions. Dropping under sturdy furniture shields you from falling plaster or light fixtures."
        },
        {
            q: "What should you do if you are outdoors in a crowded market when an earthquake hits?",
            options: [
                "Run inside a nearby masonry building for cover",
                "Move to an open space away from electrical cables, hoarding signboards, and buildings",
                "Stand directly under tall concrete light pillars",
                "Climb onto a parked bus or autorickshaw"
            ],
            correct: 1,
            exp: "Signboards, streetlights, overhead cables, and building facades are highly prone to collapse outdoors during seismic shocks."
        }
    ],
    cyclone: [
        {
            q: "During a cyclone landfall warning on the coast, which of the following is correct?",
            options: [
                "Go to the beach to witness high wave surges",
                "Keep window glass taped, shelter in interior rooms, and disconnect mains",
                "Keep windows open to balance indoor atmospheric pressure",
                "Drive onto the sea bridge to get ahead of storm paths"
            ],
            correct: 1,
            exp: "Securing glass doors, staying inside interior pockets, and cutting main breakers prevents flying shard injuries and fire mishaps."
        }
    ],
    accident: [
        {
            q: "If a gas leak is reported in your industrial zone (e.g. MIDC Thane), you should:",
            options: [
                "Run outdoors in the direction of the wind smell to find exit paths",
                "Stay indoors, shut all vents/ACs, and breathe through a wet cloth",
                "Light matches to burn off toxic vapor smells",
                "Gather in basement car parks"
            ],
            correct: 1,
            exp: "Ventilation split ACs draw ambient air. Turning them off and utilizing wet masks deactivates inhalation pathways for gas vapors."
        }
    ]
};

// Database Initializers
function getCheckIns() {
    const list = localStorage.getItem(STORAGE_PREFIX + "checkins");
    if (!list) {
        localStorage.setItem(STORAGE_PREFIX + "checkins", JSON.stringify(DEFAULT_CHECKINS));
        return DEFAULT_CHECKINS;
    }
    return JSON.parse(list);
}

function saveCheckIn(name, phone, location, status) {
    const list = getCheckIns();
    list.unshift({
        name: name,
        phone: phone,
        location: location,
        status: status,
        time: "Just now"
    });
    localStorage.setItem(STORAGE_PREFIX + "checkins", JSON.stringify(list));
}

// ==========================================================================
// Initialization & Map Controls
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initDisasterSelector();
    initLanguageSelector();
    initSosAlarm();
    initForms();
    initQuiz();
    initFirstAidHandbook();
    
    // Initialize map on dashboard load
    initLeafletMap();
    renderActiveDisasterData();
    renderRegistryTable();
    
    // Run UI translation to align initial labels
    translateUI();
});

// Sidebar navigation controller
function initNavigation() {
    const navItems = document.querySelectorAll(".nav-item");
    const sections = document.querySelectorAll(".content-section");
    
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const target = item.getAttribute("data-target");
            
            navItems.forEach(i => i.classList.remove("active"));
            sections.forEach(s => s.classList.remove("active"));
            
            item.classList.add("active");
            const targetSection = document.getElementById(target);
            if (targetSection) {
                targetSection.classList.add("active");
                activeView = target;
                
                // Leaflet map refresh is critical when container is displayed
                if (target === 'dashboard' && map) {
                    setTimeout(() => {
                        map.invalidateSize();
                    }, 100);
                }
            }
        });
    });
}

// Disaster Simulation Manager
function initDisasterSelector() {
    const chips = document.querySelectorAll(".disaster-chip");
    
    chips.forEach(chip => {
        chip.addEventListener("click", () => {
            chips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            activeDisaster = chip.getAttribute("data-target") || chip.getAttribute("data-type");
            
            // Re-render whole disaster model
            renderActiveDisasterData();
            
            // If quiz is loaded, reset
            resetQuizState();
        });
    });
}

// Initialize Leaflet Map with CartoDB Dark Matter tile layers
function initLeafletMap() {
    if (map) return;
    
    // Center map around Mumbai coordinates (Default)
    map = L.map('map', {
        center: [19.0760, 72.8777],
        zoom: 12,
        zoomControl: true,
        doubleClickZoom: false
    });
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors © CartoDB',
        maxZoom: 20
    }).addTo(map);
    
    // Initialize Overlay Layers
    shelterLayer = L.layerGroup().addTo(map);
    hazardLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);
    userReportsLayer = L.layerGroup().addTo(map);
    
    // Custom Double-click Map listener for placing safety incidents
    map.on('dblclick', (e) => {
        triggerMapReportPopup(e.latlng);
    });
}

// Render dynamic map popup with form for reporting incidents
function triggerMapReportPopup(latlng) {
    const lat = latlng.lat.toFixed(4);
    const lng = latlng.lng.toFixed(4);
    
    const popupContent = `
        <div class="map-popup-card font-jakarta" style="min-width: 210px; color:#fff;">
            <h4 style="margin-bottom:8px; font-weight:700; color:var(--neon-cyan);">Report Safety Incident</h4>
            <div style="display:flex; flex-direction:column; gap: 8px;">
                <div style="display:flex; flex-direction:column; gap: 4px;">
                    <label style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase;">Incident Type</label>
                    <select id="mapReportType" class="styled-select" style="padding:6px; font-size:11px; width:100%;">
                        <option value="road">⚠️ Road Blocked</option>
                        <option value="hazard">🌊 Flooded Area</option>
                        <option value="medical">🚑 Medical Emergency</option>
                        <option value="shelter">🏢 Damage / Structural</option>
                    </select>
                </div>
                <div style="display:flex; flex-direction:column; gap: 4px;">
                    <label style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase;">Details / Description</label>
                    <input type="text" id="mapReportDesc" placeholder="e.g. Water deep, debris blocking lane" style="background:#151e29; border:1px solid var(--glass-border); color:#fff; padding:8px; font-size:11px; border-radius:4px; outline:none;"/>
                </div>
                <button id="mapReportSubmitBtn" class="btn btn-sm btn-neon-cyan" style="width:100%; justify-content:center; padding:8px; margin-top:4px;">Publish Live Report</button>
            </div>
        </div>
    `;
    
    L.popup()
        .setLatLng(latlng)
        .setContent(popupContent)
        .openOn(map);
        
    // Hook up submit handler inside Leaflet popup container
    setTimeout(() => {
        const submitBtn = document.getElementById("mapReportSubmitBtn");
        if (submitBtn) {
            submitBtn.addEventListener("click", () => {
                const type = document.getElementById("mapReportType").value;
                const desc = document.getElementById("mapReportDesc").value || "Incident reported at coordinates";
                
                publishCustomIncident(latlng, type, desc);
                map.closePopup();
            });
        }
    }, 100);
}

// Publish custom reported incident from map click
function publishCustomIncident(latlng, type, desc) {
    let iconEmoji = "⚠️";
    let color = "var(--neon-orange)";
    let typeLabel = "Road Incident";
    
    if (type === "road") { iconEmoji = "🚧"; color = "#ff9900"; typeLabel = "Road Closed"; }
    else if (type === "hazard") { iconEmoji = "🚨"; color = "#ff3344"; typeLabel = "Hazard Zone"; }
    else if (type === "medical") { iconEmoji = "🚑"; color = "#2979ff"; typeLabel = "Medical Assistance"; }
    else if (type === "shelter") { iconEmoji = "🏢"; color = "#00ff66"; typeLabel = "Shelter Alert"; }
    
    const customIcon = L.divIcon({
        html: `<div style="font-size:24px; filter: drop-shadow(0 0 6px ${color});">${iconEmoji}</div>`,
        className: 'custom-map-icon',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
    
    L.marker(latlng, { icon: customIcon })
        .addTo(userReportsLayer)
        .bindPopup(`
            <div class="map-popup-card">
                <span class="popup-badge" style="background:rgba(255, 153, 0, 0.15); color:${color}; border:1px solid ${color};">${typeLabel}</span>
                <h4>Citizen Report</h4>
                <p>${desc}</p>
                <span style="font-size:10px; color:var(--text-muted);">Coordinates: ${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}</span>
            </div>
        `)
        .openPopup();
        
    const reportsList = MOCK_REPORTS[activeDisaster];
    const newReport = {
        title: `Citizen: ${typeLabel}`,
        desc: desc,
        time: "Just now",
        type: type,
        reporter: "Verified Citizen"
    };
    reportsList.unshift(newReport);
    renderReportsFeed();
    
    map.panTo(latlng);
}

// Updates maps, feeds, resources, and chatbots based on selected disaster type (India Version)
function renderActiveDisasterData() {
    if (!map) return;
    
    shelterLayer.clearLayers();
    hazardLayer.clearLayers();
    routeLayer.clearLayers();
    userReportsLayer.clearLayers();
    
    const centers = {
        flood: [19.0760, 72.8777],        // Mumbai
        earthquake: [28.6139, 77.2090],   // Delhi
        cyclone: [18.9600, 72.8200],      // Mumbai Coast / Alibaug
        accident: [19.1600, 73.0800]      // Taloja MIDC
    };
    
    map.setView(centers[activeDisaster], 12.5);
    
    if (activeDisaster === "flood") {
        // Red circle for flooded zone - Mithi River area
        L.circle([19.0650, 72.8720], {
            color: 'red',
            fillColor: '#f03',
            fillOpacity: 0.35,
            radius: 900
        }).addTo(hazardLayer).bindPopup("<b>Mithi River Flood Zone</b><br>Danger level: Critical. Swirling currents, heavy backflow.");

        // Yellow blocked road polyline
        L.polyline([
            [19.0910, 72.8430],
            [19.0900, 72.8460]
        ], { color: 'orange', weight: 6, opacity: 0.8 }).addTo(routeLayer).bindPopup("<b>Milan Subway Blockade</b><br>Status: Blocked under 4 feet of monsoonal waters.");

        // Shelters (Mumbai BMC)
        addShelterMarker([19.0182, 72.8436], "Hindmata Municipal Transit Shelter", "88% occupied");
        addShelterMarker([19.0680, 72.8790], "Kurla Relief Camp (BMC School)", "52% occupied");
        addShelterMarker([19.0905, 72.8440], "Milan Subway BMC Sanctuary", "95% occupied");
        
        updateGauges(88, 52, 95);
        
    } else if (activeDisaster === "earthquake") {
        // Epicenter warning radar in NCR Delhi
        L.circle([28.6300, 77.1800], {
            color: 'red',
            fillColor: '#ff3344',
            fillOpacity: 0.15,
            radius: 3500
        }).addTo(hazardLayer).bindPopup("<b>Delhi NCR Epicenter Zone</b><br>Moderate aftershocks occurring along Ridge Fault line.");

        // Fractured road line
        L.polyline([
            [28.6310, 77.2500],
            [28.6250, 77.2520]
        ], { color: 'red', weight: 8, opacity: 0.9, dashArray: '10, 10' }).addTo(routeLayer).bindPopup("<b>Vikas Marg Fracture</b><br>Status: Blocked near ITO bridge. Surface fissure.");

        // Shelters (Delhi NCR camps)
        addShelterMarker([28.5828, 77.2344], "Jawaharlal Nehru Stadium Relief Camp", "25% occupied");
        addShelterMarker([28.5921, 77.0460], "Dwarka Open Ground Sanctuary", "60% occupied");
        
        updateGauges(42, 85, 25);
        
    } else if (activeDisaster === "cyclone") {
        // Wind speed circle off Colaba Coast Mumbai
        L.circle([18.8900, 72.8000], {
            color: 'cyan',
            fillColor: '#00e5ff',
            fillOpacity: 0.2,
            radius: 2500
        }).addTo(hazardLayer).bindPopup("<b>Colaba Nisarga Wind Plume</b><br>Severe cyclone path. Storm surge over Marine Drive.");

        // Fallen structures
        L.polyline([
            [18.9430, 72.8230],
            [18.9380, 72.8230]
        ], { color: 'yellow', weight: 5 }).addTo(routeLayer).bindPopup("<b>Marine Drive Debris</b><br>Status: Blocked by uprooted trees and electric towers.");

        addShelterMarker([19.0380, 72.8630], "BMC Sion Sports Complex", "78% occupied");
        addShelterMarker([18.9050, 72.8120], "Colaba Navy Community Center", "40% occupied");
        
        updateGauges(59, 70, 78);
        
    } else if (activeDisaster === "accident") {
        // Taloja MIDC Plume area
        L.circle([19.1600, 73.0800], {
            color: 'red',
            fillColor: '#ff0000',
            fillOpacity: 0.4,
            radius: 1500
        }).addTo(hazardLayer).bindPopup("<b>Taloja MIDC Plume Sector</b><br>Industrial chlorine leak. Severe air pollution indices.");

        addShelterMarker([19.2000, 72.9700], "Thane Municipal Ground Shelter", "30% occupied");
        addShelterMarker([19.0730, 72.9980], "Navi Mumbai Help Desk (Vashi)", "80% occupied");
        
        updateGauges(55, 33, 80);
    }
    
    renderReportsFeed();
    renderBroadcastTicker();
    populateShelterDropdowns();
    renderSupplyCards();
    initChatPresetChips();
}

function addShelterMarker(latlng, name, occupancy) {
    const shelterIcon = L.divIcon({
        html: '<div style="font-size:26px; filter: drop-shadow(0 0 5px #00ff66);">🏢</div>',
        className: 'shelter-map-icon',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
    
    L.marker(latlng, { icon: shelterIcon })
        .addTo(shelterLayer)
        .bindPopup(`
            <div class="map-popup-card">
                <span class="popup-badge" style="background:rgba(0, 255, 102, 0.15); color:var(--neon-green); border:1px solid var(--neon-green);">BMC Shelter Active</span>
                <h4>${name}</h4>
                <p>Capacity Status: <b>${occupancy}</b></p>
                <button class="btn btn-sm btn-outline-cyan" onclick="navigator.clipboard.writeText('${latlng[0]}, ${latlng[1]}'); alert('Coordinates copied!');" style="margin-top:6px;">Copy Coordinates</button>
            </div>
        `);
}

function updateGauges(shelter, water, medical) {
    const sG = document.getElementById("shelterGauge");
    const wG = document.getElementById("waterGauge");
    const mG = document.getElementById("medGauge");
    
    if (sG) {
        sG.style.setProperty("--percent", shelter);
        sG.querySelector(".inner-value").innerText = shelter + "%";
    }
    if (wG) {
        wG.style.setProperty("--percent", water);
        wG.querySelector(".inner-value").innerText = water + "%";
    }
    if (mG) {
        mG.style.setProperty("--percent", medical);
        mG.querySelector(".inner-value").innerText = medical + "%";
    }
}

function renderReportsFeed() {
    const list = MOCK_REPORTS[activeDisaster];
    const feedContainer = document.getElementById("dashboardReportFeed");
    const counterBadge = document.getElementById("feedCounter");
    
    if (!feedContainer) return;
    
    feedContainer.innerHTML = "";
    counterBadge.innerText = `${list.length} Reports`;
    
    list.forEach(report => {
        const item = document.createElement("div");
        item.className = "feed-item";
        
        let typeBadge = "";
        if (report.type === "system") {
            typeBadge = `<span class="feed-type-badge feed-verified-badge">✓ Official Bulletin</span>`;
        } else {
            typeBadge = `<span class="feed-type-badge feed-user-badge">⚠ Citizen Report</span>`;
        }
        
        item.innerHTML = `
            <div class="feed-item-header">
                <span class="feed-title">${report.title}</span>
                <span class="feed-time">${report.time}</span>
            </div>
            <p class="feed-desc">${report.desc}</p>
            <div class="feed-meta">
                <span>By: <b>${report.reporter}</b></span>
                ${typeBadge}
            </div>
        `;
        feedContainer.appendChild(item);
    });
}

function renderBroadcastTicker() {
    const bulletins = {
        flood: "🚨 MONSOON DELUGE EMERGENCY: BMC issues evacuation alerts for low-lying pockets along the Mithi River in Kurla. Hindmata BMC School transit camp operational. Avoid Milan Subway due to heavy logging. Disaster room dial: 1916. Emergency services dial: 112.",
        earthquake: "🚨 SEISMIC EMERGENCY NCR: High-rise apartment societies across Gurgaon, Delhi, and Noida advised to check structural joints. Aftershocks recorded. Relocation shelters active at JLN Stadium. Dial NDRF control room: 011-24363260.",
        cyclone: "🚨 CYCLONE NISARGA-II LANDFALL: Severe storm tides along Mumbai and Konkan Coast. Waves over 4 meters. Sea-link transit restricted. Colaba Navy Base shelter operational. Dial local Coast Guard helpline: 1548.",
        accident: "🚨 MIDC INDUSTRIAL GAS LEAK: Chlorine gas release at chemical storage tank in Taloja MIDC cluster. Plume moving towards Vashi/Belapur. Mandatory shelter-in-place directions. Keep doors wet. Thane control cell: 022-27780000."
    };
    
    const textElement = document.getElementById("alertTickerText");
    if (textElement) {
        textElement.innerText = bulletins[activeDisaster];
    }
}

function populateShelterDropdowns() {
    const select = document.getElementById("regShelter");
    if (!select) return;
    
    select.innerHTML = "";
    
    let options = [];
    if (activeDisaster === "flood") {
        options = ["Hindmata Municipal Transit Shelter", "Kurla Relief Camp (BMC School)", "Milan Subway BMC Sanctuary"];
    } else if (activeDisaster === "earthquake") {
        options = ["Jawaharlal Nehru Stadium Relief Camp", "Dwarka Open Ground Sanctuary"];
    } else if (activeDisaster === "cyclone") {
        options = ["BMC Sion Sports Complex", "Colaba Navy Community Center"];
    } else if (activeDisaster === "accident") {
        options = ["Thane Municipal Ground Shelter", "Navi Mumbai Help Desk (Vashi)"];
    }
    
    options.forEach(opt => {
        const el = document.createElement("option");
        el.value = opt;
        el.innerText = opt;
        select.appendChild(el);
    });
}

// ==========================================================================
// Language Translation Engine
// ==========================================================================
function initLanguageSelector() {
    const select = document.getElementById("langSelect");
    if (!select) return;
    
    select.addEventListener("change", (e) => {
        currentLang = e.target.value;
        translateUI();
    });
}

function translateUI() {
    const dict = TRANSLATIONS[currentLang];
    if (!dict) return;
    
    const elements = document.querySelectorAll("[data-key]");
    elements.forEach(el => {
        const key = el.getAttribute("data-key");
        if (dict[key]) {
            el.innerText = dict[key];
        }
    });
    
    const chatInput = document.getElementById("chatInputText");
    if (chatInput) {
        if (currentLang === 'es') chatInput.placeholder = "Escriba una pregunta de emergencia (ej. 'cpr', 'refugio')...";
        else if (currentLang === 'ja') chatInput.placeholder = "緊急時の質問を入力してください（例：'応急処置'、'避難所'）...";
        else if (currentLang === 'hi') chatInput.placeholder = "आपातकालीन प्रश्न पूछें (जैसे 'प्राथमिक चिकित्सा', 'आश्रय गृह')...";
        else chatInput.placeholder = "Type emergency question (e.g. 'cpr guidelines', 'closest safe shelter')...";
    }
    
    const statusText = document.getElementById("systemStatusText");
    if (statusText) {
        if (currentLang === 'es') statusText.innerText = "Sistema Activo: Sincronización Fuera de Línea";
        else if (currentLang === 'ja') statusText.innerText = "システム稼働中: オフライン同期完了";
        else if (currentLang === 'hi') statusText.innerText = "सिस्टम सक्रिय: ऑफ़लाइन सिंक";
        else statusText.innerText = "System Live: BMC Disaster Room Sync";
    }
    
    initChatPresetChips();
    renderSupplyCards();
    
    const badgeText = document.getElementById("badgeDisasterText");
    if (badgeText) {
        badgeText.textContent = dict["disaster_" + activeDisaster].toUpperCase() + " RELIEF";
    }
}

// ==========================================================================
// Web Audio SOS Sirens
// ==========================================================================
function initSosAlarm() {
    const sosBtn = document.getElementById("sosBtn");
    const deactivateBtn = document.getElementById("deactivateSosBtn");
    const overlay = document.getElementById("sosOverlay");
    
    if (!sosBtn || !overlay) return;
    
    sosBtn.addEventListener("click", () => {
        overlay.classList.remove("hidden");
        startSirenSound();
    });
    
    deactivateBtn.addEventListener("click", () => {
        overlay.classList.add("hidden");
        stopSirenSound();
    });
}

function startSirenSound() {
    if (isSosAlarmPlaying) return;
    isSosAlarmPlaying = true;
    
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        oscillator = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        
        oscillator.type = "sawtooth";
        oscillator.frequency.value = 440;
        
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start();
        
        let up = true;
        sirenInterval = setInterval(() => {
            if (!audioCtx) return;
            const now = audioCtx.currentTime;
            if (up) {
                oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.4);
            } else {
                oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.4);
            }
            up = !up;
        }, 500);
        
    } catch(e) {
        console.error("Web Audio API not supported or user gesture required.", e);
    }
}

function stopSirenSound() {
    isSosAlarmPlaying = false;
    
    if (sirenInterval) {
        clearInterval(sirenInterval);
        sirenInterval = null;
    }
    
    if (oscillator) {
        try {
            oscillator.stop();
        } catch(e) {}
        oscillator = null;
    }
    
    if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
    }
}

// ==========================================================================
// AI Emergency Assistant Chatbot (India Version)
// ==========================================================================
function initChatPresetChips() {
    const chipsContainer = document.getElementById("chatbotQuickChips");
    if (!chipsContainer) return;
    
    chipsContainer.innerHTML = "";
    
    const chipsData = {
        en: {
            flood: ["Where is the nearest shelter?", "What to do if trapped?", "Evacuation checklist"],
            earthquake: ["Nearest safe shelter camp?", "What is 'Drop, Cover, Hold'?", "Earthquake survival kit"],
            cyclone: ["Safe storm structures?", "High wind storm safety?", "Storm reserve items"],
            accident: ["Containment shelter area?", "Ventilation sealing steps?", "Decontamination supplies"]
        },
        es: {
            flood: ["¿Dónde está el refugio cercano?", "¿Qué hacer si estoy atrapado?", "Lista de evacuación"],
            earthquake: ["¿Campamento de refugio seguro?", "¿Qué es 'Drop, Cover, Hold'?", "Kit de supervivencia"],
            cyclone: ["¿Refugios resistentes al viento?", "Seguridad en tormentas fuertes", "Artículos de reserva"],
            accident: ["¿Área de refugio químico?", "Pasos de sellado de aire", "Equipo de descontaminación"]
        },
        ja: {
            flood: ["最寄りの避難所はどこですか？", "水害孤立時の緊急対処？", "水害避難のチェックリスト"],
            earthquake: ["安全な避難所キャンプ？", "「シェイクアウト」避難行動？", "地震対策サバイバルキット"],
            cyclone: ["風に強い安全な避難ビル？", "暴風雨発生時の安全対策？", "台風時の備蓄品リスト"],
            accident: ["化学事故用の避難エリア？", "換気扇の密閉・吸気停止手順？", "化学物質除染キット内容"]
        },
        hi: {
            flood: ["निकटतम आश्रय स्थान कहाँ है?", "यदि बाढ़ में फंस गए तो क्या करें?", "निकासी आपातकालीन सूची"],
            earthquake: ["सुरक्षित आश्रय शिविर कहाँ है?", "भूकंप में खुद को कैसे बचाएं?", "भूकंप उत्तरजीविता किट"],
            cyclone: ["तूफान से बचने की सुरक्षित जगह?", "तेज हवा तूफान सुरक्षा उपाय?", "तूफान स्टॉक आवश्यक वस्तुएं"],
            accident: ["रासायनिक रिसाव आश्रय स्थल?", "वेंटिलेशन सीलिंग के कदम?", "प्रदूषण हटाने के उपकरण"]
        }
    };
    
    const dbKeys = ["shelter", "aid", "checklist"];
    const currentChips = chipsData[currentLang][activeDisaster];
    
    currentChips.forEach((text, index) => {
        const btn = document.createElement("button");
        btn.className = "chatbot-chip";
        btn.innerText = text;
        btn.addEventListener("click", () => {
            handleQuickChipSubmit(text, dbKeys[index]);
        });
        chipsContainer.appendChild(btn);
    });
    
    const chatMsgList = document.getElementById("chatMessageList");
    if (chatMsgList && chatMsgList.children.length === 0) {
        addChatBubble("incoming", getBotWelcomeMessage());
    }
}

function getBotWelcomeMessage() {
    const welcomes = {
        en: "Hello, I am Sentinel, your Emergency AI assistant. I have mapped the coordinates of BMC, NDRF, and local shelter points. Please select a diagnostic option or ask any question.",
        es: "Hola, soy Sentinel, su asistente de Inteligencia Artificial para emergencias. He mapeado los refugios de la BMC y la NDRF. Por favor seleccione una opción.",
        ja: "こんにちは、緊急災害支援のセンチネルです。BMCやNDRFの救助キャンプ情報をマッピングしました。ご質問を選択してください。",
        hi: "नमस्ते, मैं सेंटिनल हूँ, आपका आपातकालीन एआई सहायक। मैंने बीएमसी, एनडीआरएफ और स्थानीय शरणस्थलों के स्थानों को मैप कर लिया है। कृपया सहायता के लिए प्रश्न चुनें या पूछें।"
    };
    return welcomes[currentLang];
}

function addChatBubble(sender, text) {
    const container = document.getElementById("chatMessageList");
    if (!container) return;
    
    const msg = document.createElement("div");
    msg.className = `chat-msg ${sender}`;
    
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    
    let formattedText = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n1\.\s(.*)/g, '<br>1. $1')
        .replace(/\n2\.\s(.*)/g, '<br>2. $1')
        .replace(/\n3\.\s(.*)/g, '<br>3. $1')
        .replace(/\n4\.\s(.*)/g, '<br>4. $1')
        .replace(/\n5\.\s(.*)/g, '<br>5. $1')
        .replace(/- (.*)/g, '• $1');
        
    bubble.innerHTML = formattedText;
    
    const timeMeta = document.createElement("span");
    timeMeta.className = "msg-meta";
    const now = new Date();
    timeMeta.innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    msg.appendChild(bubble);
    msg.appendChild(timeMeta);
    container.appendChild(msg);
    
    container.scrollTop = container.scrollHeight;
}

function handleQuickChipSubmit(questionText, key) {
    addChatBubble("outgoing", questionText);
    
    setTimeout(() => {
        let answer = AI_RESPONSE_DATABASE[activeDisaster][key];
        
        if (currentLang !== 'en') {
            answer = `[Translated to ${currentLang.toUpperCase()} Mode]\n` + translateAnswerText(key);
        }
        
        addChatBubble("incoming", answer);
    }, 400);
}

function translateAnswerText(key) {
    const dict = {
        es: {
            shelter: "El refugio de la BMC más cercano es **Hindmata Municipal Transit Shelter** en 19.0182, 72.8436 (88% lleno) o **Kurla Relief Camp** (52% lleno). Evite el río Mithi.",
            aid: "Si está atrapado por inundaciones monzónicas:\n1. Suba al piso más alto.\n2. No toque postes eléctricos de metal rusted.\n3. Apague los cilindros de gas y cortacircuitos.\n4. Llame a la NDRF o marque 1916.",
            checklist: "Kit esencial:\n- Pastillas para hervir agua potable\n- Alimentos secos (galletas, suplementos)\n- Linterna LED y velas\n- Sobres de suero oral (ORS)\n- Tarjeta Aadhaar en bolsa impermeable"
        },
        ja: {
            shelter: "最寄りのアクティブ避難所は **Hindmata Municipal Transit Shelter**（緯度経度 19.0182, 72.8436、収容量88%）または **Kurla Relief Camp (BMC School)**（収容量52%）です。危険なMithi川付近は避けてください。",
            aid: "モンスーン浸水孤立時の避難手順：\n1. 鉄筋コンクリート製建物の最上階へ避難してください。\n2. 感電防止のため、錆びた街灯や垂れ下がった電線には絶対に近づかないでください。\n3. プロパンガスや主電源を遮断してください。\n4. NDRF救援班またはBMC災害管理室（ダイヤル 1916）に救助艇を要請します。",
            checklist: "非常用持ち出し袋必須アイテム：\n- 飲料用浄水錠・煮沸用の水\n- 非常食（ビスケット、レトルト食等）\n- 防水LED懐中電灯と太いローソク\n- 水分補給用のORS経口補水塩パック\n- 身分証（Aadhaarカード等）を防水袋に封入\n- 防虫スプレー、簡易救急薬"
        },
        hi: {
            shelter: "निकटतम सक्रिय बीएमसी शरणस्थल **Hindmata Municipal Transit Shelter** (19.0182, 72.8436) है। वर्तमान में 88% भरा हुआ है। दूसरा विकल्प **Kurla Relief Camp** (52% भरा) है। मीठी नदी से दूर रहें।",
            aid: "बाढ़ में फंसने पर बचाव के कदम:\n1. इमारत के सबसे ऊपरी मंजिल पर जाएं।\n2. बिजली के झटके से बचने के लिए लोहे के खंभों या लटकते तारों को न छुएं।\n3. गैस सिलेंडर और बिजली बंद कर दें।\n4. एनडीआरएफ या बीएमसी (1916) को कॉल करें।",
            checklist: "निकासी किट आवश्यक वस्तुएं:\n- पानी साफ करने की गोलियां\n- सूखा भोजन (बिस्कुट/राशन)\n- एलईडी टॉर्च और मोमबत्तियां\n- ओआरएस (ORS) के पैकेट\n- आधार कार्ड एक वाटरप्रूफ थैली में"
        }
    };
    
    const disasterDict = dict[currentLang];
    if (disasterDict && disasterDict[key]) {
        return disasterDict[key];
    }
    
    return AI_RESPONSE_DATABASE[activeDisaster][key] || "Protocol loading error.";
}

function initForms() {
    const chatForm = document.getElementById("chatbotInputForm");
    const chatInput = document.getElementById("chatInputText");
    
    if (chatForm && chatInput) {
        chatForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (!text) return;
            
            addChatBubble("outgoing", text);
            chatInput.value = "";
            
            setTimeout(() => {
                const query = text.toLowerCase();
                let answer = "";
                
                if (query.includes("shelter") || query.includes("refugio") || query.includes("避難") || query.includes("आश्रय") || query.includes("camp")) {
                    answer = AI_RESPONSE_DATABASE[activeDisaster].shelter;
                } else if (query.includes("first aid") || query.includes("cpr") || query.includes("cuidado") || query.includes("सहायता") || query.includes("treatment") || query.includes("चिकित्सा")) {
                    answer = "First aid protocols are loaded in the **First Aid Guide** tab. Key steps for CPR require 100-120 chest compressions per minute.";
                } else if (query.includes("water") || query.includes("supplies") || query.includes("kit") || query.includes("भोजन") || query.includes("ration") || query.includes("aadhaar") || query.includes("ors")) {
                    answer = AI_RESPONSE_DATABASE[activeDisaster].checklist;
                } else {
                    answer = AI_RESPONSE_DATABASE[activeDisaster].default;
                }
                
                addChatBubble("incoming", answer);
            }, 500);
        });
    }
    
    // SAFETY CHECKIN REGISTER FORM
    const checkInForm = document.getElementById("checkInForm");
    if (checkInForm) {
        checkInForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("regName").value;
            const phone = document.getElementById("regPhone").value;
            const location = document.getElementById("regShelter").value;
            const status = document.getElementById("regCondition").value;
            
            saveCheckIn(name, phone, location, status);
            renderRegistryTable();
            checkInForm.reset();
            
            alert(`Safe check-in recorded successfully for ${name}! Details updated on regional server.`);
        });
    }
    
    // Registry Search input
    const searchInput = document.getElementById("registrySearchInput");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase();
            renderRegistryTable(query);
        });
    }
    
    // SUPPLY REQUEST POST FORM
    const supplyForm = document.getElementById("supplyRequestForm");
    if (supplyForm) {
        supplyForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const item = document.getElementById("supplyItem").value;
            const category = document.getElementById("supplyCategory").value;
            const priority = document.getElementById("supplyPriority").value;
            const location = document.getElementById("supplyLocation").value;
            const contact = document.getElementById("supplyContact").value;
            
            const disasterSupplies = DEFAULT_SUPPLIES[activeDisaster];
            const newRequest = {
                id: Date.now(),
                item: item,
                category: category,
                priority: priority,
                location: location,
                contact: contact,
                status: "pending"
            };
            
            disasterSupplies.unshift(newRequest);
            renderSupplyCards();
            supplyForm.reset();
            
            alert("Crisis request posted to local volunteers and NGO coordination hubs.");
        });
    }
}

function renderRegistryTable(filterQuery = "") {
    const tableBody = document.getElementById("registryTableBody");
    if (!tableBody) return;
    
    tableBody.innerHTML = "";
    const list = getCheckIns();
    
    const filtered = list.filter(item => {
        if (!filterQuery) return true;
        return item.name.toLowerCase().includes(filterQuery) || 
               item.phone.includes(filterQuery) || 
               item.location.toLowerCase().includes(filterQuery);
    });
    
    if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No safety records matched search criteria.</td></tr>`;
        return;
    }
    
    filtered.forEach(person => {
        const row = document.createElement("tr");
        
        let statusHtml = "";
        if (person.status === "safe_healthy") {
            statusHtml = `<span class="status-pill status-safe" data-key="status_healthy">Safe & Healthy</span>`;
        } else if (person.status === "needs_supplies") {
            statusHtml = `<span class="status-pill status-supplies" data-key="status_supplies">Needs Supplies</span>`;
        } else if (person.status === "injured_stable") {
            statusHtml = `<span class="status-pill status-injured" data-key="status_injured">Injured but Stable</span>`;
        } else {
            statusHtml = `<span class="status-pill status-stranded" data-key="status_stranded">Stranded</span>`;
        }
        
        row.innerHTML = `
            <td><strong>${person.name}</strong><br><small style="color:var(--text-muted);">${person.phone}</small></td>
            <td>${statusHtml}</td>
            <td>${person.location}</td>
            <td>${person.time}</td>
        `;
        tableBody.appendChild(row);
    });
}

function renderSupplyCards() {
    const feed = document.getElementById("supplyRequestCardsFeed");
    if (!feed) return;
    
    feed.innerHTML = "";
    const list = DEFAULT_SUPPLIES[activeDisaster] || [];
    
    if (list.length === 0) {
        feed.innerHTML = `<div style="text-align:center; padding:40px; color:var(--text-muted);">No current active supply requests for this scenario. Check back soon.</div>`;
        return;
    }
    
    list.forEach(req => {
        const card = document.createElement("div");
        card.className = "supply-item-card";
        
        let pLabel = "Critical";
        if (req.priority === "high") pLabel = "High Priority";
        else if (req.priority === "medium") pLabel = "Medium Priority";
        
        let statusDotColor = "status-dot-pending";
        let statusText = "Volunteer Pending";
        let acceptBtn = `<button class="btn btn-sm btn-outline-cyan" onclick="fulfillSupplyRequest(${req.id})">Coordinate Aid</button>`;
        
        if (req.status === "route") {
            statusDotColor = "status-dot-route";
            statusText = "In Route (Volunteer Matched)";
            acceptBtn = `<span style="font-size:12px; font-weight:700; color:var(--neon-cyan);">✓ Transit Dispatched</span>`;
        }
        
        const dict = TRANSLATIONS[currentLang];
        let catText = req.category;
        if (req.category === 'water_food') catText = dict.cat_water || "Water & Rations";
        else if (req.category === 'medical') catText = dict.cat_medical || "Medical & First Aid";
        else if (req.category === 'shelter_warmth') catText = dict.cat_shelter || "Shelter & Warmth";
        else if (req.category === 'hygiene') catText = dict.cat_hygiene || "Hygiene & Infant Care";
        
        card.innerHTML = `
            <div class="supply-item-header">
                <div class="supply-title-wrap">
                    <span class="supply-item-name">${req.item}</span>
                    <span class="supply-cat-tag">${catText}</span>
                </div>
                <span class="supply-priority-tag priority-${req.priority}">${pLabel}</span>
            </div>
            
            <div class="supply-details">
                <div class="detail-block">
                    <label>Destination Location</label>
                    <span>${req.location}</span>
                </div>
                <div class="detail-block">
                    <label>Contact Coordinator</label>
                    <span>${req.contact}</span>
                </div>
            </div>
            
            <div class="supply-item-footer">
                <div class="volunteer-status-bar">
                    <span class="status-dot ${statusDotColor}"></span>
                    <span>${statusText}</span>
                </div>
                ${acceptBtn}
            </div>
        `;
        feed.appendChild(card);
    });
}

window.fulfillSupplyRequest = function(id) {
    const list = DEFAULT_SUPPLIES[activeDisaster];
    const index = list.findIndex(r => r.id === id);
    if (index !== -1) {
        list[index].status = "route";
        renderSupplyCards();
        alert("Thank you! You have been registered as the coordinator for this supply route. Evacuation routes updated.");
    }
};

// ==========================================================================
// Preparedness Quiz Wizard
// ==========================================================================
let currentQuizIndex = 0;
let quizScore = 0;

function initQuiz() {
    const startBtn = document.getElementById("startQuizBtn");
    const nextBtn = document.getElementById("quizNextBtn");
    const resetBtn = document.getElementById("resetQuizBtn");
    
    if (startBtn) startBtn.addEventListener("click", startQuizWorkflow);
    if (nextBtn) nextBtn.addEventListener("click", loadNextQuestion);
    if (resetBtn) resetBtn.addEventListener("click", resetQuizState);
}

function startQuizWorkflow() {
    document.getElementById("quizIntro").classList.add("hidden");
    document.getElementById("quizActiveArea").classList.remove("hidden");
    
    currentQuizIndex = 0;
    quizScore = 0;
    
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const questions = QUIZ_QUESTIONS[activeDisaster] || QUIZ_QUESTIONS.flood;
    const qData = questions[currentQuizIndex];
    
    document.getElementById("quizExplanationBox").classList.add("hidden");
    document.getElementById("quizNextBtn").classList.add("hidden");
    
    const counterText = document.getElementById("quizCounterText");
    const progressFill = document.getElementById("quizProgressFill");
    
    const total = questions.length;
    counterText.innerText = `${TRANSLATIONS[currentLang].quiz_question_counter || "Question"} ${currentQuizIndex + 1} of ${total}`;
    progressFill.style.width = `${((currentQuizIndex + 1) / total) * 100}%`;
    
    document.getElementById("quizQuestionTitle").innerText = qData.q;
    
    const optionsContainer = document.getElementById("quizOptionsList");
    optionsContainer.innerHTML = "";
    
    qData.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "quiz-option";
        btn.innerText = opt;
        btn.addEventListener("click", () => {
            evaluateAnswer(idx, qData.correct, btn, qData.exp);
        });
        optionsContainer.appendChild(btn);
    });
}

function evaluateAnswer(selectedIdx, correctIdx, optionBtn, explanation) {
    const optionsList = document.querySelectorAll(".quiz-option");
    
    optionsList.forEach(opt => {
        opt.style.pointerEvents = "none";
    });
    
    if (selectedIdx === correctIdx) {
        optionBtn.classList.add("correct");
        quizScore++;
    } else {
        optionBtn.classList.add("incorrect");
        optionsList[correctIdx].classList.add("correct");
    }
    
    const expBox = document.getElementById("quizExplanationBox");
    const expText = document.getElementById("quizExplanationText");
    expText.innerHTML = `<strong>Explanation:</strong> ${explanation}`;
    expBox.classList.remove("hidden");
    
    document.getElementById("quizNextBtn").classList.remove("hidden");
}

function loadNextQuestion() {
    const questions = QUIZ_QUESTIONS[activeDisaster] || QUIZ_QUESTIONS.flood;
    currentQuizIndex++;
    
    if (currentQuizIndex < questions.length) {
        loadQuizQuestion();
    } else {
        renderQuizResults();
    }
}

function renderQuizResults() {
    document.getElementById("quizActiveArea").classList.add("hidden");
    document.getElementById("quizResultArea").classList.remove("hidden");
    
    const questions = QUIZ_QUESTIONS[activeDisaster] || QUIZ_QUESTIONS.flood;
    const total = questions.length;
    
    const scoreReport = document.getElementById("quizScoreReportText");
    scoreReport.innerText = `You scored ${quizScore} out of ${total}!`;
    
    const badgeText = document.getElementById("badgeDisasterText");
    const dict = TRANSLATIONS[currentLang];
    badgeText.textContent = dict["disaster_" + activeDisaster].toUpperCase() + " RELIEF";
}

function resetQuizState() {
    document.getElementById("quizResultArea").classList.add("hidden");
    document.getElementById("quizActiveArea").classList.add("hidden");
    document.getElementById("quizIntro").classList.remove("hidden");
}

// ==========================================================================
// First Aid handbook navigation tabs
// ==========================================================================
function initFirstAidHandbook() {
    const tabs = document.querySelectorAll(".handbook-tab-btn");
    const panels = document.querySelectorAll(".tab-panel");
    
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const targetTab = tab.getAttribute("data-tab");
            
            tabs.forEach(t => t.classList.remove("active"));
            panels.forEach(p => p.classList.remove("active"));
            
            tab.classList.add("active");
            document.getElementById(`tab-${targetTab}`).classList.add("active");
        });
    });
}
