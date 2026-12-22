package com.example.data

/**
 * 40 authentic Qur'anic "Rabbanā" supplications with Arabic text,
 * transliteration, English translation, and exact Surah:Ayah citations.
 */
object RabbanaSeedData {
    val all: List<DuaEntity> = listOf(
        DuaEntity(
            title = "Rabbana 1 · Accept Our Deeds",
            category = DuaCategory.RABBANA,
            subTag = "Acceptance",
            arabicText = "رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ",
            transliteration = "Rabbanā taqabbal minnā innaka Anta-s-Samīʿu-l-ʿAlīm.",
            translation = "Our Lord, accept [this] from us. Indeed, You are the Hearing, the Knowing.",
            virtueOrSource = "Qurʾān 2:127",
            targetCount = 1,
            sortOrder = 101
        ),
        DuaEntity(
            title = "Rabbana 2 · Make Us Submit to You",
            category = DuaCategory.RABBANA,
            subTag = "Faith",
            arabicText = "رَبَّنَا وَاجْعَلْنَا مُسْلِمَيْنِ لَكَ وَمِن ذُرِّيَّتِنَا أُمَّةً مُّسْلِمَةً لَّكَ وَأَرِنَا مَنَاسِكَنَا وَتُبْ عَلَيْنَا ۖ إِنَّكَ أَنتَ التَّوَّابُ الرَّحِيمُ",
            transliteration = "Rabbanā wa-jʿalnā muslimayni laka wa min dhurriyyatinā ummatan muslimatan laka wa arinā manāsikanā wa tub ʿalaynā innaka Anta-t-Tawwābu-r-Raḥīm.",
            translation = "Our Lord, make us Muslims in submission to You and from our descendants a Muslim nation in submission to You. Show us our rites and accept our repentance. Indeed, You are the Accepting of repentance, the Merciful.",
            virtueOrSource = "Qurʾān 2:128",
            targetCount = 1,
            sortOrder = 102
        ),
        DuaEntity(
            title = "Rabbana 3 · Good in Both Worlds",
            category = DuaCategory.RABBANA,
            subTag = "Blessing",
            arabicText = "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
            transliteration = "Rabbanā ātinā fi-d-dunyā ḥasanatan wa fi-l-ākhirati ḥasanatan wa qinā ʿadhāba-n-nār.",
            translation = "Our Lord, give us in this world that which is good and in the Hereafter that which is good, and protect us from the punishment of the Fire.",
            virtueOrSource = "Qurʾān 2:201",
            targetCount = 1,
            sortOrder = 103
        ),
        DuaEntity(
            title = "Rabbana 4 · Pour Patience Upon Us",
            category = DuaCategory.RABBANA,
            subTag = "Steadfastness",
            arabicText = "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
            transliteration = "Rabbanā afrigh ʿalaynā ṣabran wa thabbit aqdāmanā wa-nṣurnā ʿala-l-qawmi-l-kāfirīn.",
            translation = "Our Lord, pour upon us patience, plant firmly our feet, and give us victory over the disbelieving people.",
            virtueOrSource = "Qurʾān 2:250",
            targetCount = 1,
            sortOrder = 104
        ),
        DuaEntity(
            title = "Rabbana 5 · We Hear and Obey",
            category = DuaCategory.RABBANA,
            subTag = "Forgiveness",
            arabicText = "سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ",
            transliteration = "Samiʿnā wa aṭaʿnā ghufrānaka Rabbanā wa ilayka-l-maṣīr.",
            translation = "We hear and we obey. [We seek] Your forgiveness, our Lord, and to You is the final destination.",
            virtueOrSource = "Qurʾān 2:285",
            targetCount = 1,
            sortOrder = 105
        ),
        DuaEntity(
            title = "Rabbana 6 · Forgetfulness or Error",
            category = DuaCategory.RABBANA,
            subTag = "Forgiveness",
            arabicText = "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا",
            transliteration = "Rabbanā lā tuʾākhidhnā in nasīnā aw akhṭaʾnā.",
            translation = "Our Lord, do not impose blame upon us if we have forgotten or erred.",
            virtueOrSource = "Qurʾān 2:286",
            targetCount = 1,
            sortOrder = 106
        ),
        DuaEntity(
            title = "Rabbana 7 · Ease Our Burdens",
            category = DuaCategory.RABBANA,
            subTag = "Ease",
            arabicText = "رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا",
            transliteration = "Rabbanā wa lā taḥmil ʿalaynā iṣran kamā ḥamaltahu ʿala-lladhīna min qablinā.",
            translation = "Our Lord, lay not upon us a burden like that which You laid upon those before us.",
            virtueOrSource = "Qurʾān 2:286",
            targetCount = 1,
            sortOrder = 107
        ),
        DuaEntity(
            title = "Rabbana 8 · Pardon, Mercy & Help",
            category = DuaCategory.RABBANA,
            subTag = "Mercy",
            arabicText = "رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
            transliteration = "Rabbanā wa lā tuḥammilnā mā lā ṭāqata lanā bih, wa-ʿfu ʿannā wa-ghfir lanā wa-rḥamnā, Anta Mawlānā fa-nṣurnā ʿala-l-qawmi-l-kāfirīn.",
            translation = "Our Lord, burden us not with that which we have no ability to bear. Pardon us, forgive us, and have mercy upon us. You are our Protector, so give us victory over the disbelieving people.",
            virtueOrSource = "Qurʾān 2:286",
            targetCount = 1,
            sortOrder = 108
        ),
        DuaEntity(
            title = "Rabbana 9 · Keep Our Hearts Guided",
            category = DuaCategory.RABBANA,
            subTag = "Guidance",
            arabicText = "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ",
            transliteration = "Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmah, innaka Anta-l-Wahhāb.",
            translation = "Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.",
            virtueOrSource = "Qurʾān 3:8",
            targetCount = 1,
            sortOrder = 109
        ),
        DuaEntity(
            title = "Rabbana 10 · Day of Gathering",
            category = DuaCategory.RABBANA,
            subTag = "Faith",
            arabicText = "رَبَّنَا إِنَّكَ جَامِعُ النَّاسِ لِيَوْمٍ لَّا رَيْبَ فِيهِ ۚ إِنَّ اللَّهَ لَا يُخْلِفُ الْمِيعَادَ",
            transliteration = "Rabbanā innaka jāmiʿu-n-nāsi li-yawmin lā rayba fīh, inna-llāha lā yukhlifu-l-mīʿād.",
            translation = "Our Lord, surely You will gather the people for a Day about which there is no doubt. Indeed, Allah does not fail in His promise.",
            virtueOrSource = "Qurʾān 3:9",
            targetCount = 1,
            sortOrder = 110
        ),
        DuaEntity(
            title = "Rabbana 11 · Forgive & Shield From Fire",
            category = DuaCategory.RABBANA,
            subTag = "Forgiveness",
            arabicText = "رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ",
            transliteration = "Rabbanā innanā āmannā fa-ghfir lanā dhunūbanā wa qinā ʿadhāba-n-nār.",
            translation = "Our Lord, indeed we have believed, so forgive us our sins and protect us from the punishment of the Fire.",
            virtueOrSource = "Qurʾān 3:16",
            targetCount = 1,
            sortOrder = 111
        ),
        DuaEntity(
            title = "Rabbana 12 · Record Us With Witnesses",
            category = DuaCategory.RABBANA,
            subTag = "Faith",
            arabicText = "رَبَّنَا آمَنَّا بِمَا أَنزَلْتَ وَاتَّبَعْنَا الرَّسُولَ فَاكْتُبْنَا مَعَ الشَّاهِدِينَ",
            transliteration = "Rabbanā āmannā bimā anzalta wa-ttabaʿna-r-rasūla fa-ktubnā maʿa-sh-shāhidīn.",
            translation = "Our Lord, we have believed in what You revealed and have followed the Messenger, so register us among the witnesses.",
            virtueOrSource = "Qurʾān 3:53",
            targetCount = 1,
            sortOrder = 112
        ),
        DuaEntity(
            title = "Rabbana 13 · Forgive Our Excesses",
            category = DuaCategory.RABBANA,
            subTag = "Steadfastness",
            arabicText = "رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
            transliteration = "Rabbanā-ghfir lanā dhunūbanā wa isrāfanā fī amrinā wa thabbit aqdāmanā wa-nṣurnā ʿala-l-qawmi-l-kāfirīn.",
            translation = "Our Lord, forgive us our sins and the excess in our affairs, plant firmly our feet, and give us victory over the disbelieving people.",
            virtueOrSource = "Qurʾān 3:147",
            targetCount = 1,
            sortOrder = 113
        ),
        DuaEntity(
            title = "Rabbana 14 · Created With Purpose",
            category = DuaCategory.RABBANA,
            subTag = "Reflection",
            arabicText = "رَبَّنَا مَا خَلَقْتَ هَٰذَا بَاطِلًا سُبْحَانَكَ فَقِنَا عَذَابَ النَّارِ",
            transliteration = "Rabbanā mā khalaqta hādhā bāṭilan subḥānaka fa-qinā ʿadhāba-n-nār.",
            translation = "Our Lord, You did not create this aimlessly; exalted are You [above such a thing]; then protect us from the punishment of the Fire.",
            virtueOrSource = "Qurʾān 3:191",
            targetCount = 1,
            sortOrder = 114
        ),
        DuaEntity(
            title = "Rabbana 15 · Protection From Disgrace",
            category = DuaCategory.RABBANA,
            subTag = "Protection",
            arabicText = "رَبَّنَا إِنَّكَ مَن تُدْخِلِ النَّارَ فَقَدْ أَخْزَيْتَهُ ۖ وَمَا لِلظَّالِمِينَ مِنْ أَنصَارٍ",
            transliteration = "Rabbanā innaka man tudkhili-n-nāra fa-qad akhzaytah, wa mā li-ẓ-ẓālimīna min anṣār.",
            translation = "Our Lord, indeed whoever You admit to the Fire — You have disgraced him, and for the wrongdoers there are no helpers.",
            virtueOrSource = "Qurʾān 3:192",
            targetCount = 1,
            sortOrder = 115
        ),
        DuaEntity(
            title = "Rabbana 16 · Answering the Call to Faith",
            category = DuaCategory.RABBANA,
            subTag = "Faith",
            arabicText = "رَّبَّنَا إِنَّنَا سَمِعْنَا مُنَادِيًا يُنَادِي لِلْإِيمَانِ أَنْ آمِنُوا بِرَبِّكُمْ فَآمَنَّا",
            transliteration = "Rabbanā innanā samiʿnā munādiyan yunādī li-l-īmāni an āminū bi-Rabbikum fa-āmannā.",
            translation = "Our Lord, indeed we have heard a caller calling to faith, [saying], 'Believe in your Lord,' and we have believed.",
            virtueOrSource = "Qurʾān 3:193",
            targetCount = 1,
            sortOrder = 116
        ),
        DuaEntity(
            title = "Rabbana 17 · Forgive & Let Us Pass With the Righteous",
            category = DuaCategory.RABBANA,
            subTag = "Forgiveness",
            arabicText = "رَبَّنَا فَاغْفِرْ لَنَا ذُنُوبَنَا وَكَفِّرْ عَنَّا سَيِّئَاتِنَا وَتَوَفَّنَا مَعَ الْأَبْرَارِ",
            transliteration = "Rabbanā fa-ghfir lanā dhunūbanā wa kaffir ʿannā sayyiʾātinā wa tawaffanā maʿa-l-abrār.",
            translation = "Our Lord, so forgive us our sins and remove from us our misdeeds and cause us to die among the righteous.",
            virtueOrSource = "Qurʾān 3:193",
            targetCount = 1,
            sortOrder = 117
        ),
        DuaEntity(
            title = "Rabbana 18 · Grant What You Promised",
            category = DuaCategory.RABBANA,
            subTag = "Hope",
            arabicText = "رَبَّنَا وَآتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ ۗ إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ",
            transliteration = "Rabbanā wa ātinā mā waʿadtanā ʿalā rusulika wa lā tukhzinā Yawma-l-Qiyāmah, innaka lā tukhlifu-l-mīʿād.",
            translation = "Our Lord, and grant us what You promised us through Your messengers and do not disgrace us on the Day of Resurrection. Indeed, You do not fail in [Your] promise.",
            virtueOrSource = "Qurʾān 3:194",
            targetCount = 1,
            sortOrder = 118
        ),
        DuaEntity(
            title = "Rabbana 19 · Appoint a Protector and Helper",
            category = DuaCategory.RABBANA,
            subTag = "Protection",
            arabicText = "رَبَّنَا أَخْرِجْنَا مِنْ هَٰذِهِ الْقَرْيَةِ الظَّالِمِ أَهْلُهَا وَاجْعَل لَّنَا مِن لَّدُنكَ وَلِيًّا وَاجْعَل لَّنَا مِن لَّدُنكَ نَصِيرًا",
            transliteration = "Rabbanā akhrijnā min hādhihi-l-qaryati-ẓ-ẓālimi ahluhā wa-jʿal lanā min ladunka waliyyan wa-jʿal lanā min ladunka naṣīrā.",
            translation = "Our Lord, take us out of this city of oppressive people and appoint for us from Yourself a protector and appoint for us from Yourself a helper.",
            virtueOrSource = "Qurʾān 4:75",
            targetCount = 1,
            sortOrder = 119
        ),
        DuaEntity(
            title = "Rabbana 20 · Register Us With the Witnesses",
            category = DuaCategory.RABBANA,
            subTag = "Faith",
            arabicText = "رَبَّنَا آمَنَّا فَاكْتُبْنَا مَعَ الشَّاهِدِينَ",
            transliteration = "Rabbanā āmannā fa-ktubnā maʿa-sh-shāhidīn.",
            translation = "Our Lord, we have believed, so register us among the witnesses.",
            virtueOrSource = "Qurʾān 5:83",
            targetCount = 1,
            sortOrder = 120
        ),
        DuaEntity(
            title = "Rabbana 21 · Best of Providers",
            category = DuaCategory.RABBANA,
            subTag = "Provision",
            arabicText = "رَبَّنَا أَنزِلْ عَلَيْنَا مَائِدَةً مِّنَ السَّمَاءِ تَكُونُ لَنَا عِيدًا لِّأَوَّلِنَا وَآخِرِنَا وَآيَةً مِّنكَ ۖ وَارْزُقْنَا وَأَنتَ خَيْرُ الرَّازِقِينَ",
            transliteration = "Rabbanā anzil ʿalaynā māʾidatan mina-s-samāʾi takūnu lanā ʿīdan li-awwalinā wa ākhirinā wa āyatan mink, wa-rzuqnā wa Anta Khayru-r-Rāziqīn.",
            translation = "Our Lord, send down to us a table from the heaven to be for us a festival for the first of us and the last of us and a sign from You. And provide for us, and You are the best of providers.",
            virtueOrSource = "Qurʾān 5:114",
            targetCount = 1,
            sortOrder = 121
        ),
        DuaEntity(
            title = "Rabbana 22 · We Have Wronged Ourselves",
            category = DuaCategory.RABBANA,
            subTag = "Forgiveness",
            arabicText = "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
            transliteration = "Rabbanā ẓalamnā anfusanā wa in lam taghfir lanā wa tarḥamnā lanakūnanna mina-l-khāsirīn.",
            translation = "Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.",
            virtueOrSource = "Qurʾān 7:23",
            targetCount = 1,
            sortOrder = 122
        ),
        DuaEntity(
            title = "Rabbana 23 · Not Among the Wrongdoers",
            category = DuaCategory.RABBANA,
            subTag = "Protection",
            arabicText = "رَبَّنَا لَا تَجْعَلْنَا مَعَ الْقَوْمِ الظَّالِمِينَ",
            transliteration = "Rabbanā lā tajʿalnā maʿa-l-qawmi-ẓ-ẓālimīn.",
            translation = "Our Lord, do not place us with the wrongdoing people.",
            virtueOrSource = "Qurʾān 7:47",
            targetCount = 1,
            sortOrder = 123
        ),
        DuaEntity(
            title = "Rabbana 24 · Decide Between Us in Truth",
            category = DuaCategory.RABBANA,
            subTag = "Guidance",
            arabicText = "رَبَّنَا افْتَحْ بَيْنَنَا وَبَيْنَ قَوْمِنَا بِالْحَقِّ وَأَنتَ خَيْرُ الْفَاتِحِينَ",
            transliteration = "Rabbanā-ftaḥ baynanā wa bayna qawminā bi-l-ḥaqqi wa Anta Khayru-l-Fātiḥīn.",
            translation = "Our Lord, decide between us and our people in truth, and You are the best of those who give decision.",
            virtueOrSource = "Qurʾān 7:89",
            targetCount = 1,
            sortOrder = 124
        ),
        DuaEntity(
            title = "Rabbana 25 · Patience & Steadfast Ending",
            category = DuaCategory.RABBANA,
            subTag = "Steadfastness",
            arabicText = "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ",
            transliteration = "Rabbanā afrigh ʿalaynā ṣabran wa tawaffanā muslimīn.",
            translation = "Our Lord, pour upon us patience and let us die as Muslims [in submission to You].",
            virtueOrSource = "Qurʾān 7:126",
            targetCount = 1,
            sortOrder = 125
        ),
        DuaEntity(
            title = "Rabbana 26 · Deliverance From Trial",
            category = DuaCategory.RABBANA,
            subTag = "Protection",
            arabicText = "رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِّلْقَوْمِ الظَّالِمِينَ ۝ وَنَجِّنَا بِرَحْمَتِكَ مِنَ الْقَوْمِ الْكَافِرِينَ",
            transliteration = "Rabbanā lā tajʿalnā fitnatan li-l-qawmi-ẓ-ẓālimīn. Wa najjinā bi-raḥmatika mina-l-qawmi-l-kāfirīn.",
            translation = "Our Lord, make us not [objects of] trial for the wrongdoing people. And save us by Your mercy from the disbelieving people.",
            virtueOrSource = "Qurʾān 10:85–86",
            targetCount = 1,
            sortOrder = 126
        ),
        DuaEntity(
            title = "Rabbana 27 · Knower of All Things",
            category = DuaCategory.RABBANA,
            subTag = "Reflection",
            arabicText = "رَبَّنَا إِنَّكَ تَعْلَمُ مَا نُخْفِي وَمَا نُعْلِنُ ۗ وَمَا يَخْفَىٰ عَلَى اللَّهِ مِن شَيْءٍ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ",
            transliteration = "Rabbanā innaka taʿlamu mā nukhfī wa mā nuʿlin, wa mā yakhfā ʿala-llāhi min shayʾin fi-l-arḍi wa lā fi-s-samāʾ.",
            translation = "Our Lord, indeed You know what we conceal and what we declare, and nothing is hidden from Allah on the earth or in the heaven.",
            virtueOrSource = "Qurʾān 14:38",
            targetCount = 1,
            sortOrder = 127
        ),
        DuaEntity(
            title = "Rabbana 28 · Establish Prayer & Accept Dua",
            category = DuaCategory.RABBANA,
            subTag = "Acceptance",
            arabicText = "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
            transliteration = "Rabbi-jʿalnī muqīma-ṣ-ṣalāti wa min dhurriyyatī, Rabbanā wa taqabbal duʿāʾ.",
            translation = "My Lord, make me an establisher of prayer, and [many] from my descendants. Our Lord, and accept my supplication.",
            virtueOrSource = "Qurʾān 14:40",
            targetCount = 1,
            sortOrder = 128
        ),
        DuaEntity(
            title = "Rabbana 29 · Forgive Me, My Parents & Believers",
            category = DuaCategory.RABBANA,
            subTag = "Family",
            arabicText = "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
            transliteration = "Rabbanā-ghfir lī wa li-wālidayya wa li-l-muʾminīna yawma yaqūmu-l-ḥisāb.",
            translation = "Our Lord, forgive me and my parents and the believers the Day the account is established.",
            virtueOrSource = "Qurʾān 14:41",
            targetCount = 1,
            sortOrder = 129
        ),
        DuaEntity(
            title = "Rabbana 30 · Mercy & Right Guidance",
            category = DuaCategory.RABBANA,
            subTag = "Guidance",
            arabicText = "رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
            transliteration = "Rabbanā ātinā min ladunka raḥmatan wa hayyiʾ lanā min amrinā rashadā.",
            translation = "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.",
            virtueOrSource = "Qurʾān 18:10",
            targetCount = 1,
            sortOrder = 130
        ),
        DuaEntity(
            title = "Rabbana 31 · Ease & Fear Not",
            category = DuaCategory.RABBANA,
            subTag = "Ease",
            arabicText = "رَبَّنَا إِنَّنَا نَخَافُ أَن يَفْرُطَ عَلَيْنَا أَوْ أَن يَطْغَىٰ",
            transliteration = "Rabbanā innanā nakhāfu an yafruṭa ʿalaynā aw an yaṭghā.",
            translation = "Our Lord, indeed we are afraid that he will hasten [punishment] against us or that he will transgress.",
            virtueOrSource = "Qurʾān 20:45",
            targetCount = 1,
            sortOrder = 131
        ),
        DuaEntity(
            title = "Rabbana 32 · Best of the Merciful",
            category = DuaCategory.RABBANA,
            subTag = "Mercy",
            arabicText = "رَبَّنَا آمَنَّا فَاغْفِرْ لَنَا وَارْحَمْنَا وَأَنتَ خَيْرُ الرَّاحِمِينَ",
            transliteration = "Rabbanā āmannā fa-ghfir lanā wa-rḥamnā wa Anta Khayru-r-Rāḥimīn.",
            translation = "Our Lord, we have believed, so forgive us and have mercy upon us, and You are the best of the merciful.",
            virtueOrSource = "Qurʾān 23:109",
            targetCount = 1,
            sortOrder = 132
        ),
        DuaEntity(
            title = "Rabbana 33 · Avert the Punishment of Hell",
            category = DuaCategory.RABBANA,
            subTag = "Protection",
            arabicText = "رَبَّنَا اصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ ۖ إِنَّ عَذَابَهَا كَانَ غَرَامًا",
            transliteration = "Rabbanā-ṣrif ʿannā ʿadhāba Jahannam, inna ʿadhābahā kāna gharāmā.",
            translation = "Our Lord, avert from us the punishment of Hell. Indeed, its punishment is ever adhering.",
            virtueOrSource = "Qurʾān 25:65",
            targetCount = 1,
            sortOrder = 133
        ),
        DuaEntity(
            title = "Rabbana 34 · Comfort of Our Eyes",
            category = DuaCategory.RABBANA,
            subTag = "Family",
            arabicText = "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
            transliteration = "Rabbanā hab lanā min azwājinā wa dhurriyyātinā qurrata aʿyunin wa-jʿalnā li-l-muttaqīna imāmā.",
            translation = "Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.",
            virtueOrSource = "Qurʾān 25:74",
            targetCount = 1,
            sortOrder = 134
        ),
        DuaEntity(
            title = "Rabbana 35 · Encompassing Mercy & Knowledge",
            category = DuaCategory.RABBANA,
            subTag = "Mercy",
            arabicText = "رَبَّنَا وَسِعْتَ كُلَّ شَيْءٍ رَّحْمَةً وَعِلْمًا فَاغْفِرْ لِلَّذِينَ تَابُوا وَاتَّبَعُوا سَبِيلَكَ وَقِهِمْ عَذَابَ الْجَحِيمِ",
            transliteration = "Rabbanā wasiʿta kulla shayʾin raḥmatan wa ʿilman fa-ghfir li-lladhīna tābū wa-ttabaʿū sabīlaka wa qihim ʿadhāba-l-jaḥīm.",
            translation = "Our Lord, You have encompassed all things in mercy and knowledge, so forgive those who have repented and followed Your way and protect them from the punishment of Hellfire.",
            virtueOrSource = "Qurʾān 40:7",
            targetCount = 1,
            sortOrder = 135
        ),
        DuaEntity(
            title = "Rabbana 36 · Gardens of Eternity",
            category = DuaCategory.RABBANA,
            subTag = "Family",
            arabicText = "رَبَّنَا وَأَدْخِلْهُمْ جَنَّاتِ عَدْنٍ الَّتِي وَعَدتَّهُمْ وَمَن صَلَحَ مِنْ آبَائِهِمْ وَأَزْوَاجِهِمْ وَذُرِّيَّاتِهِمْ ۚ إِنَّكَ أَنتَ الْعَزِيزُ الْحَكِيمُ",
            transliteration = "Rabbanā wa adkhilhum jannāti ʿadnini-llatī waʿadtahum wa man ṣalaḥa min ābāʾihim wa azwājihim wa dhurriyyātihim, innaka Anta-l-ʿAzīzu-l-Ḥakīm.",
            translation = "Our Lord, and admit them to gardens of perpetual residence which You have promised them and whoever was righteous among their fathers, their spouses and their offspring. Indeed, it is You who is the Exalted in Might, the Wise.",
            virtueOrSource = "Qurʾān 40:8",
            targetCount = 1,
            sortOrder = 136
        ),
        DuaEntity(
            title = "Rabbana 37 · Forgive Our Brothers & Purify Hearts",
            category = DuaCategory.RABBANA,
            subTag = "Forgiveness",
            arabicText = "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِّلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَّحِيمٌ",
            transliteration = "Rabbanā-ghfir lanā wa li-ikhwānina-lladhīna sabaqūnā bi-l-īmāni wa lā tajʿal fī qulūbinā ghillan li-lladhīna āmanū Rabbanā innaka Raʾūfun Raḥīm.",
            translation = "Our Lord, forgive us and our brothers who preceded us in faith and put not in our hearts [any] resentment toward those who have believed. Our Lord, indeed You are Kind and Merciful.",
            virtueOrSource = "Qurʾān 59:10",
            targetCount = 1,
            sortOrder = 137
        ),
        DuaEntity(
            title = "Rabbana 38 · Trust & Return to You",
            category = DuaCategory.RABBANA,
            subTag = "Trust",
            arabicText = "رَّبَّنَا عَلَيْكَ تَوَكَّلْنَا وَإِلَيْكَ أَنَبْنَا وَإِلَيْكَ الْمَصِيرُ",
            transliteration = "Rabbanā ʿalayka tawakkalnā wa ilayka anabnā wa ilayka-l-maṣīr.",
            translation = "Our Lord, upon You we have relied, and to You we have returned, and to You is the destination.",
            virtueOrSource = "Qurʾān 60:4",
            targetCount = 1,
            sortOrder = 138
        ),
        DuaEntity(
            title = "Rabbana 39 · Do Not Make Us a Trial",
            category = DuaCategory.RABBANA,
            subTag = "Protection",
            arabicText = "رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِّلَّذِينَ كَفَرُوا وَاغْفِرْ لَنَا رَبَّنَا ۖ إِنَّكَ أَنتَ الْعَزِيزُ الْحَكِيمُ",
            transliteration = "Rabbanā lā tajʿalnā fitnatan li-lladhīna kafarū wa-ghfir lanā Rabbanā innaka Anta-l-ʿAzīzu-l-Ḥakīm.",
            translation = "Our Lord, make us not [objects of] torment for the disbelievers and forgive us, our Lord. Indeed, it is You who is the Exalted in Might, the Wise.",
            virtueOrSource = "Qurʾān 60:5",
            targetCount = 1,
            sortOrder = 139
        ),
        DuaEntity(
            title = "Rabbana 40 · Perfect Our Light",
            category = DuaCategory.RABBANA,
            subTag = "Light",
            arabicText = "رَبَّنَا أَتْمِمْ لَنَا نُورَنَا وَاغْفِرْ لَنَا ۖ إِنَّكَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
            transliteration = "Rabbanā atmim lanā nūranā wa-ghfir lanā innaka ʿalā kulli shayʾin qadīr.",
            translation = "Our Lord, perfect for us our light and forgive us. Indeed, You are over all things competent.",
            virtueOrSource = "Qurʾān 66:8",
            targetCount = 1,
            sortOrder = 140
        )
    )
}
