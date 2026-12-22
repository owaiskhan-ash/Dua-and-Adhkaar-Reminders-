package com.example.data

/**
 * Authentic Arabic, transliteration, English translation, and source citations
 * transcribed directly from Imam al-Nawawī's Kitāb al-Adhkār (The Book of Remembrances).
 */
object DuaSeedData {
    val allDuas: List<DuaEntity>
        get() = authenticDuas + RabbanaSeedData.all

    val authenticDuas: List<DuaEntity> = listOf(
        // ============================================================
        // MORNING — Waking Up, Dressing & Leaving Home
        // ============================================================
        DuaEntity(
            title = "Upon Waking Up (Life After Sleep)",
            category = DuaCategory.MORNING,
            subTag = "Waking Up",
            arabicText = "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَمَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.",
            transliteration = "Al-ḥamdu li-llāhi-lladhī aḥyānā baʿda mā amātanā wa ilayhi-n-nushūr.",
            translation = "Praise be to Allah, Who has given us life after causing us to die, and to Him is the Resurrection.",
            virtueOrSource = "Al-Bukhārī (6312) — Ḥudhayfah & Abū Dharr",
            targetCount = 1,
            sortOrder = 1,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Upon Waking Up (Returned Soul & Health)",
            category = DuaCategory.MORNING,
            subTag = "Waking Up",
            arabicText = "الْحَمْدُ لِلَّهِ الَّذِي رَدَّ عَلَيَّ رُوحِي وَعَافَانِي فِي جَسَدِي، وَأَذِنَ لِي بِذِكْرِهِ.",
            transliteration = "Al-ḥamdu li-llāhi-lladhī radda ʿalayya rūḥī wa ʿāfānī fī jasadī wa adhina lī bi-dhikrih.",
            translation = "Praise be to Allah Who has returned my soul to me, given me good health in my body, and permitted me to remember Him.",
            virtueOrSource = "Ibn as-Sunnī (9), an-Nasāʾī (791), at-Tirmidhī (3398) — ḥasan",
            targetCount = 1,
            sortOrder = 2,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Upon Waking Up (Tawḥīd & Praise)",
            category = DuaCategory.MORNING,
            subTag = "Waking Up",
            arabicText = "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
            transliteration = "Lā ilāha illa-llāh, waḥdahu lā sharīka lah, lahu-l-mulk, wa lahu-l-ḥamd, wa Huwa ʿalā kulli shayʾin qadīr.",
            translation = "There is no god but Allah alone without partner; His is the kingdom and His is the praise, and He has power over all things.",
            virtueOrSource = "Ibn as-Sunnī (10) & al-Futūḥāt (1/292) — ʿĀʾishah (note: weak isnād per Ibn Ḥajar)",
            targetCount = 1,
            sortOrder = 3,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Upon Waking Up (Sleep & Wakefulness)",
            category = DuaCategory.MORNING,
            subTag = "Waking Up",
            arabicText = "الْحَمْدُ لِلَّهِ الَّذِي خَلَقَ النَّوْمَ وَالْيَقَظَةَ، وَالْحَمْدُ لِلَّهِ الَّذِي بَعَثَنِي سَالِماً سَوِيّاً، أَشْهَدُ أَنَّ اللهَ يُحْيِي الْمَوْتَى وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
            transliteration = "Al-ḥamdu li-llāhi-lladhī khalaqa-n-nawma wa-l-yaqaẓah, wa-l-ḥamdu li-llāhi-lladhī baʿathanī sāliman sawiyyā. Ashhadu anna-llāha yuhyi-l-mawtā wa Huwa ʿalā kulli shayʾin qadīr.",
            translation = "Praise be to Allah, Who created sleep and wakefulness; praise be to Allah, Who has resurrected me healthy and sound. I bear witness that Allah gives life to the dead and that He has power over all things.",
            virtueOrSource = "Ibn as-Sunnī (13) — Abū Hurayrah",
            targetCount = 1,
            sortOrder = 4,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Putting On Clothes",
            category = DuaCategory.MORNING,
            subTag = "Clothing",
            arabicText = "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا هُوَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا هُوَ لَهُ.",
            transliteration = "Allāhumma innī asʾaluka min khayrihi wa khayri mā huwa lah, wa aʿūdhu bika min sharrihi wa sharri mā huwa lah.",
            translation = "O Allah, I ask You for the good of it and the good of what it is meant for, and I ask Your protection from the evil of it and the evil of what it is meant for.",
            virtueOrSource = "Ibn as-Sunnī (14), Abū Dāwūd (4020), at-Tirmidhī (1767), al-Ḥākim (1/192) — ṣaḥīḥ",
            targetCount = 1,
            sortOrder = 5,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Putting On a Garment",
            category = DuaCategory.MORNING,
            subTag = "Clothing",
            arabicText = "الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا الثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.",
            transliteration = "Al-ḥamdu li-llāhi-lladhī kasānī hādhā-th-thawba wa razaqanīhi min ghayri ḥawlin minnī wa lā quwwah.",
            translation = "Praise be to Allah, Who has clothed me with this garment and granted it to me without any power or might on my part.",
            virtueOrSource = "Ibn as-Sunnī (272) — Muʿādh ibn Anas (ḥasan; past sins forgiven)",
            targetCount = 1,
            sortOrder = 6,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Leaving the House (Seeking Protection)",
            category = DuaCategory.MORNING,
            subTag = "Leaving Home",
            arabicText = "بِاسْمِ اللهِ، تَوَكَّلْتُ عَلَى اللهِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَيَّ.",
            transliteration = "Bismi-llāh, tawakkaltu ʿala-llāh, Allāhumma innī aʿūdhu bika an aḍilla aw uḍalla, aw azilla aw uzalla, aw aẓlima aw uẓlama, aw ajhala aw yujhala ʿalayy.",
            translation = "In the name of Allah, I depend on Allah. O Allah, I seek Your protection from going astray or leading others astray; from slipping or letting others slip; from being oppressed or oppressing others; and from acting ignorantly or others acting ignorantly towards me.",
            virtueOrSource = "Abū Dāwūd (5094), at-Tirmidhī (3423), Ibn Mājah (3884), an-Nasāʾī (8/268) — ṣaḥīḥ",
            targetCount = 1,
            sortOrder = 7,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Leaving the House (Guidance & Care)",
            category = DuaCategory.MORNING,
            subTag = "Leaving Home",
            arabicText = "بِاسْمِ اللهِ، تَوَكَّلْتُ عَلَى اللهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ.",
            transliteration = "Bismi-llāh, tawakkaltu ʿala-llāh, lā ḥawla wa lā quwwata illā bi-llāh.",
            translation = "In the name of Allah, I depend on Allah, there is no power and no strength except by Allah.",
            virtueOrSource = "Abū Dāwūd (5095) & at-Tirmidhī (3422) — Anas (ḥasan gharīb; guided, sufficed & protected)",
            targetCount = 1,
            sortOrder = 8,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Leaving the House (Dependence on Allah)",
            category = DuaCategory.MORNING,
            subTag = "Leaving Home",
            arabicText = "بِاسْمِ اللهِ، التُّكْلَانُ عَلَى اللهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ.",
            transliteration = "Bismi-llāh, at-tuklānu ʿala-llāh, lā ḥawla wa lā quwwata illā bi-llāh.",
            translation = "In the name of Allah, dependence is on Allah, there is no power or strength except by Allah.",
            virtueOrSource = "Ibn Mājah (3885) & Ibn as-Sunnī (176) — Abū Hurayrah",
            targetCount = 1,
            sortOrder = 9,
            isTemplateSlot = false
        ),

        // ============================================================
        // EVENING & NIGHT — Returning Home, Sleep & Waking at Night
        // ============================================================
        DuaEntity(
            title = "When Entering One's House",
            category = DuaCategory.EVENING,
            subTag = "Entering Home",
            arabicText = "اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ الْمَوْلَجِ وَخَيْرَ الْمَخْرَجِ، بِاسْمِ اللهِ وَلَجْنَا، وَبِاسْمِ اللهِ خَرَجْنَا، وَعَلَى اللهِ رَبِّنَا تَوَكَّلْنَا.",
            transliteration = "Allāhumma innī asʾaluka khayra-l-mawlaj, wa khayra-l-makhraj, bismi-llāhi walajnā wa bismi-llāhi kharajnā, wa ʿala-llāhi Rabbinā tawakkalnā.",
            translation = "O Allah, I ask You for the best entrance and the best exit. In the name of Allah do we enter and in the name of Allah do we leave, and in Allah our Lord do we trust. (Then greet your family.)",
            virtueOrSource = "Abū Dāwūd (5096) — Abū Mālik al-Ashʿarī",
            targetCount = 1,
            sortOrder = 10,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Returning Home During the Day",
            category = DuaCategory.EVENING,
            subTag = "Entering Home",
            arabicText = "الْحَمْدُ لِلَّهِ الَّذِي كَفَانِي وَآوَانِي، وَالْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي وَسَقَانِي، وَالْحَمْدُ لِلَّهِ الَّذِي مَنَّ عَلَيَّ، أَسْأَلُكَ أَنْ تُجِيرَنِي مِنَ النَّارِ.",
            transliteration = "Al-ḥamdu li-llāhi-lladhī kafānī wa āwānī, wa-l-ḥamdu li-llāhi-lladhī aṭʿamanī wa saqānī, wa-l-ḥamdu li-llāhi-lladhī manna ʿalayy, asʾaluka an tujīranī mina-n-nār.",
            translation = "Praise be to Allah, Who has sufficed me and given me refuge; all praise is due to Allah, Who has fed me and quenched my thirst; all praise is due to Allah, Who has favoured me. I ask You to protect me from Hell-Fire.",
            virtueOrSource = "Ibn as-Sunnī (157) — ʿAbdullāh ibn ʿAmr (ḥasan via supporting narrations per Ibn Ḥajar)",
            targetCount = 1,
            sortOrder = 11,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Taking Off Garments",
            category = DuaCategory.EVENING,
            subTag = "Clothing",
            arabicText = "بِسْمِ اللهِ الَّذِي لَا إِلَهَ إِلَّا هُوَ.",
            transliteration = "Bismi-llāhi-lladhī lā ilāha illā Hū.",
            translation = "In the name of Allah, besides Whom there is no god.",
            virtueOrSource = "Ibn as-Sunnī (274) — Anas",
            targetCount = 1,
            sortOrder = 12,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Going to Bed",
            category = DuaCategory.EVENING,
            subTag = "Sleep",
            arabicText = "بِسْمِكَ اللَّهُمَّ أَحْيَا وَأَمُوتُ.",
            transliteration = "Bismika-llāhumma aḥyā wa amūt.",
            translation = "In Your name, O Allah, I live and I die.",
            virtueOrSource = "Al-Bukhārī (6312) — Ḥudhayfah ibn al-Yamān & Abū Dharr",
            targetCount = 1,
            sortOrder = 13,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Waking Up in the Night (10× Each)",
            category = DuaCategory.EVENING,
            subTag = "Night",
            arabicText = "اللهُ أَكْبَرُ. الْحَمْدُ لِلَّهِ. سُبْحَانَ اللهِ وَبِحَمْدِهِ. سُبْحَانَ الْمَلِكِ الْقُدُّوسِ. لَا إِلَهَ إِلَّا اللهُ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ ضِيقِ الدُّنْيَا وَضِيقِ يَوْمِ الْقِيَامَةِ.",
            transliteration = "Allāhu akbar. Al-ḥamdu li-llāh. Subḥāna-llāhi wa bi-ḥamdihi. Subḥāna-l-Maliki-l-Quddūs. Lā ilāha illa-llāh. Allāhumma innī aʿūdhu bika min ḍīqi-d-dunyā wa ḍīqi Yawmi-l-Qiyāmah.",
            translation = "Allah is greater. Praise be to Allah. Glory be to Allah and with His praise. Glory be to the Holy King. There is no god but Allah. O Allah, I seek Your protection from anxiety in this world and anxiety on the Day of Judgment. (Each phrase said ten times, plus seeking forgiveness ten times, before ṣalāh.)",
            virtueOrSource = "Abū Dāwūd (5080), an-Nasāʾī (2/284) & ʿAmal al-yawm wa al-laylah (871) — ʿĀʾishah",
            targetCount = 10,
            sortOrder = 14,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Waking Up at Night (Knowledge & Mercy)",
            category = DuaCategory.EVENING,
            subTag = "Night",
            arabicText = "لَا إِلَهَ إِلَّا أَنْتَ، سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَسْتَغْفِرُكَ لِذَنْبِي وَأَسْأَلُكَ رَحْمَتَكَ، اللَّهُمَّ زِدْنِي عِلْماً وَلَا تُزِغْ قَلْبِي بَعْدَ إِذْ هَدَيْتَنِي، وَهَبْ لِي مِنْ لَدُنْكَ رَحْمَةً، إِنَّكَ أَنْتَ الْوَهَّابُ.",
            transliteration = "Lā ilāha illā Ant, subḥānaka-llāhumma wa bi-ḥamdik, astaghfiruka li-dhanbī wa asʾaluka raḥmatak, Allāhumma zidnī ʿilman wa lā tuzigh qalbī baʿda idh hadaytanī, wa hab lī min ladunka raḥmah, innaka Anta-l-Wahhāb.",
            translation = "There is no god but You. Glory be to You, O Allah, and to You belongs all praise. I ask Your forgiveness for my sins and I ask You for Your Mercy. O Allah, increase me in knowledge, and do not lead my heart astray after You have guided me. Bestow on me Your Mercy, for You are the Ever-Bestowing One.",
            virtueOrSource = "Abū Dāwūd (5061), an-Nasāʾī (568) & al-Ḥākim (1/540) — ṣaḥīḥ",
            targetCount = 1,
            sortOrder = 15,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Waking Up at Night & Looking at the Sky",
            category = DuaCategory.EVENING,
            subTag = "Night",
            arabicText = "﴿إِنَّ فِي خَلْقِ السَّمَوَاتِ وَالْأَرْضِ ...﴾",
            transliteration = "Inna fī khalqi-s-samāwāti wa-l-arḍ...",
            translation = "\"Verily in the Creation of the heavens and the earth...\" — Recite the last verses of Sūrah Āl ʿImrān (3:190–200) to the end of the sūrah when waking up at night and leaving the house.",
            virtueOrSource = "Qurʾān 3:190–200 (Kitāb al-Adhkār Ch. 10)",
            targetCount = 1,
            sortOrder = 16,
            isTemplateSlot = false
        ),

        // ============================================================
        // GENERAL — Praise, Clothing, Home & Lavatory
        // ============================================================
        DuaEntity(
            title = "Glory Be to Allah the Great",
            category = DuaCategory.GENERAL,
            subTag = "Praise",
            arabicText = "سُبْحَانَ اللهِ الْعَظِيمِ وَبِحَمْدِهِ.",
            transliteration = "Subḥāna-llāhi-l-ʿAẓīmi wa bi-ḥamdihi.",
            translation = "Glory be to Allah the Great and to Him belongs all praise. (Whoever says this will have a date palm planted for him in Paradise.)",
            virtueOrSource = "At-Tirmidhī (3460) & al-Ḥākim (1/501–502) — ṣaḥīḥ",
            targetCount = 1,
            sortOrder = 17,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Words Most Beloved to Allah",
            category = DuaCategory.GENERAL,
            subTag = "Praise",
            arabicText = "سُبْحَانَ رَبِّي وَبِحَمْدِهِ، سُبْحَانَ رَبِّي وَبِحَمْدِهِ.",
            transliteration = "Subḥāna Rabbī wa bi-ḥamdih, subḥāna Rabbī wa bi-ḥamdih.",
            translation = "Glory be to my Lord and to Him belongs all praise. Glory be to my Lord and to Him belongs all praise.",
            virtueOrSource = "At-Tirmidhī (3587) — Abū Dharr (ḥasan ṣaḥīḥ)",
            targetCount = 1,
            sortOrder = 18,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Putting On New Clothes or Shoes",
            category = DuaCategory.GENERAL,
            subTag = "Clothing",
            arabicText = "اللَّهُمَّ لَكَ الْحَمْدُ، أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ خَيْرَهُ وَخَيْرَ مَا صُنِعَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ.",
            transliteration = "Allāhumma laka-l-ḥamd, Anta kasawtanīh, asʾaluka khayrahu wa khayra mā ṣuniʿa lah, wa aʿūdhu bika min sharrihi wa sharri mā ṣuniʿa lah.",
            translation = "O Allah, to You belongs all praise. You have clothed me with this. I ask You for the good of it and the good for which it was created, and I seek Your protection from the evil of it and the evil of that for which it was created.",
            virtueOrSource = "Abū Dāwūd (4020), at-Tirmidhī (1767) & an-Nasāʾī (309) — ḥasan",
            targetCount = 1,
            sortOrder = 19,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "When Wearing New Clothes (Adornment & Care)",
            category = DuaCategory.GENERAL,
            subTag = "Clothing",
            arabicText = "الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي مَآ أُوَارِي بِهِ عَوْرَتِي وَأَتَجَمَّلُ بِهِ فِي حَيَاتِي.",
            transliteration = "Al-ḥamdu li-llāhi-lladhī kasānī mā uwārī bi-hi ʿawratī wa atajammalu bi-hi fī ḥayātī.",
            translation = "Praise be to Allah Who has dressed me in something with which to conceal my private parts and adorn myself while alive.",
            virtueOrSource = "At-Tirmidhī (3555) — ʿUmar (gharīb)",
            targetCount = 1,
            sortOrder = 20,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Seeing a Companion in New Clothes",
            category = DuaCategory.GENERAL,
            subTag = "Clothing",
            arabicText = "أَبْلِي وَأَخْلِقِي.",
            transliteration = "Ablī wa akhliqī.",
            translation = "Wear it and wear it out. (A prayer for a long life, meaning \"May you live long and wear it out.\")",
            virtueOrSource = "Al-Bukhārī (37) — Umm Khālid bint Khālid (said twice)",
            targetCount = 2,
            sortOrder = 21,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Greeting When Entering a House (Qurʾān)",
            category = DuaCategory.GENERAL,
            subTag = "Entering Home",
            arabicText = "﴿فَإِذَا دَخَلْتُم بُيُوتًا فَسَلِّمُوا عَلَىٰ أَنفُسِكُمْ تَحِيَّةً مِّنْ عِندِ اللَّهِ مُبَارَكَةً طَيِّبَةً﴾",
            transliteration = "Fa-idhā dakhaltum buyūtan fa-sallimū ʿalā anfusikum taḥiyyatan min ʿindi-llāhi mubārakatan ṭayyibah.",
            translation = "If you enter a house then greet one another, a greeting from Allah, blessed and pure.",
            virtueOrSource = "Qurʾān 24:61",
            targetCount = 1,
            sortOrder = 22,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Entering an Uninhabited House",
            category = DuaCategory.GENERAL,
            subTag = "Entering Home",
            arabicText = "السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللهِ الصَّالِحِينَ.",
            transliteration = "As-salāmu ʿalaynā wa ʿalā ʿibādi-llāhi-ṣ-ṣāliḥīn.",
            translation = "Peace be upon us and upon the righteous servants of Allah.",
            virtueOrSource = "Mālik — al-Muwaṭṭaʾ",
            targetCount = 1,
            sortOrder = 23,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Entering the Lavatory",
            category = DuaCategory.GENERAL,
            subTag = "Lavatory",
            arabicText = "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ.",
            transliteration = "Allāhumma innī aʿūdhu bika min al-khubuthi wa-l-khabāʾith.",
            translation = "O Allah, I seek Your protection from male and female devils.",
            virtueOrSource = "At-Tirmidhī (5), Abū Dāwūd (4), an-Nasāʾī (1/20) & al-Futūḥāt (1/379)",
            targetCount = 1,
            sortOrder = 24,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Entering the Lavatory (With Basmalah)",
            category = DuaCategory.GENERAL,
            subTag = "Lavatory",
            arabicText = "بِسْمِ اللهِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ.",
            transliteration = "Bismillāh, Allāhumma innī aʿūdhu bika min al-khubuthi wa-l-khabāʾith.",
            translation = "In the name of Allah. O Allah, I seek Your protection from male and female devils.",
            virtueOrSource = "At-Tirmidhī (606); basmalah via aṭ-Ṭabarānī, ad-Dāraquṭnī & Ibn as-Sunnī",
            targetCount = 1,
            sortOrder = 25,
            isTemplateSlot = false
        ),
        DuaEntity(
            title = "Entering the Lavatory (Ibn ʿUmar Narration)",
            category = DuaCategory.GENERAL,
            subTag = "Lavatory",
            arabicText = "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الرِّجْسِ النَّجِسِ، الْخَبِيثِ الْمُخْبِثِ، الشَّيْطَانِ الرَّجِيمِ.",
            transliteration = "Allāhumma innī aʿūdhu bika mina-r-rijsi-n-najis, al-khabīthi-l-mukhbith, ash-Shayṭāni-r-rajīm.",
            translation = "O Allah, I seek Your protection from the filthy, impure, wicked and malicious Shayṭān the rejected.",
            virtueOrSource = "Ibn as-Sunnī (18) & aṭ-Ṭabarānī (Kitāb ad-duʿāʾ) — ḥasan gharīb per Ibn Ḥajar",
            targetCount = 1,
            sortOrder = 26,
            isTemplateSlot = false
        )
    )
}
