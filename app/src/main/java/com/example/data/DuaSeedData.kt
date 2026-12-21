package com.example.data

/**
 * Clean, respectful layout preview slots displayed until the user provides
 * their verified Dua collection or adds entries directly into the local cache.
 */
object DuaSeedData {
    val starterTemplateSlots: List<DuaEntity> = listOf(
        // Morning preview slots
        DuaEntity(
            title = "Morning Remembrance Slot 1",
            category = DuaCategory.MORNING,
            subTag = "Dawn",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Transliteration preview will appear here once you add your morning dua.",
            translation = "Translation preview slot — send your Morning Adhkaar list anytime, or tap + to add one now.",
            virtueOrSource = "Source & virtue note slot",
            targetCount = 3,
            sortOrder = 1,
            isTemplateSlot = true
        ),
        DuaEntity(
            title = "Morning Remembrance Slot 2",
            category = DuaCategory.MORNING,
            subTag = "Protection",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Ready for your morning wording and calm recitation notes.",
            translation = "Tap the ring on the right to preview the gentle counter animation and completion state.",
            virtueOrSource = "Reference slot",
            targetCount = 1,
            sortOrder = 2,
            isTemplateSlot = true
        ),
        DuaEntity(
            title = "Morning Remembrance Slot 3",
            category = DuaCategory.MORNING,
            subTag = "Gratitude",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Ready for your daily praise and gratitude remembrance.",
            translation = "Saved directly in your mobile cache for fast offline reading anytime.",
            virtueOrSource = "Reference slot",
            targetCount = 7,
            sortOrder = 3,
            isTemplateSlot = true
        ),

        // Evening preview slots
        DuaEntity(
            title = "Evening Remembrance Slot 1",
            category = DuaCategory.EVENING,
            subTag = "Twilight",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Transliteration preview will appear here once you add your evening dua.",
            translation = "Translation preview slot — send your Evening Adhkaar list anytime, or tap + to add one now.",
            virtueOrSource = "Source & virtue note slot",
            targetCount = 3,
            sortOrder = 1,
            isTemplateSlot = true
        ),
        DuaEntity(
            title = "Evening Remembrance Slot 2",
            category = DuaCategory.EVENING,
            subTag = "Peace",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Ready for your evening wording and serene reflection notes.",
            translation = "Every tap advances the circular counter and automatically saves progress locally.",
            virtueOrSource = "Reference slot",
            targetCount = 1,
            sortOrder = 2,
            isTemplateSlot = true
        ),
        DuaEntity(
            title = "Evening Remembrance Slot 3",
            category = DuaCategory.EVENING,
            subTag = "Rest",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Ready for your dusk remembrance before rest.",
            translation = "Star any card to keep it handy in Favorites inside the All Duas tab.",
            virtueOrSource = "Reference slot",
            targetCount = 3,
            sortOrder = 3,
            isTemplateSlot = true
        ),

        // General / All Duas preview slots
        DuaEntity(
            title = "Daily Dua Slot 1",
            category = DuaCategory.GENERAL,
            subTag = "Daily",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Ready for any general dua from your personal collection.",
            translation = "Organize Morning, Evening, and Everyday Duas all in one quiet offline space.",
            virtueOrSource = "Reference slot",
            targetCount = 1,
            sortOrder = 1,
            isTemplateSlot = true
        ),
        DuaEntity(
            title = "Daily Dua Slot 2",
            category = DuaCategory.GENERAL,
            subTag = "Guidance",
            arabicText = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
            transliteration = "Adjust Arabic text size, transliteration, and Dark Mode anytime in Settings.",
            translation = "Tap any card to open the calm full-screen reader with distraction-free counting.",
            virtueOrSource = "Reference slot",
            targetCount = 3,
            sortOrder = 2,
            isTemplateSlot = true
        )
    )
}
