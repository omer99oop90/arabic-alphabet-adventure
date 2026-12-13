import asyncio
import os
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
BASE_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "audio")

LETTERS = [
    ("alif", "حَرْفُ الْأَلِف", "أَ"),
    ("baa", "حَرْفُ الْبَاء", "بَ"),
    ("taa", "حَرْفُ التَّاء", "تَ"),
    ("thaa", "حَرْفُ الثَّاء", "ثَ"),
    ("jeem", "حَرْفُ الْجِيم", "جَ"),
    ("haa", "حَرْفُ الْحَاء", "حَ"),
    ("khaa", "حَرْفُ الْخَاء", "خَ"),
    ("daal", "حَرْفُ الدَّال", "دَ"),
    ("dhaal", "حَرْفُ الذَّال", "ذَ"),
    ("raa", "حَرْفُ الرَّاء", "رَ"),
    ("zay", "حَرْفُ الزَّاي", "زَ"),
    ("seen", "حَرْفُ السِّين", "سَ"),
    ("sheen", "حَرْفُ الشِّين", "شَ"),
    ("saad", "حَرْفُ الصَّاد", "صَ"),
    ("daad", "حَرْفُ الضَّاد", "ضَ"),
    ("taa2", "حَرْفُ الطَّاء", "طَ"),
    ("dhaa2", "حَرْفُ الظَّاء", "ظَ"),
    ("ayn", "حَرْفُ الْعَيْن", "عَ"),
    ("ghayn", "حَرْفُ الْغَيْن", "غَ"),
    ("faa", "حَرْفُ الْفَاء", "فَ"),
    ("qaaf", "حَرْفُ الْقَاف", "قَ"),
    ("kaaf", "حَرْفُ الْكَاف", "كَ"),
    ("laam", "حَرْفُ اللَّام", "لَ"),
    ("meem", "حَرْفُ الْمِيم", "مَ"),
    ("noon", "حَرْفُ النُّون", "نَ"),
    ("haa2", "حَرْفُ الْهَاء", "هَ"),
    ("waaw", "حَرْفُ الْوَاو", "وَ"),
    ("yaa", "حَرْفُ الْيَاء", "يَ"),
]

WORDS = [
    ("asad", "أَسَد"),
    ("bab", "بَاب"),
    ("tuffah", "تُفَّاح"),
    ("thalab", "ثَعْلَب"),
    ("jamal", "جَمَل"),
    ("hisan", "حِصَان"),
    ("kharouf", "خَرُوف"),
    ("dub", "دُبّ"),
    ("dhiib", "ذِئْب"),
    ("rumman", "رُمَّان"),
    ("zarafa", "زَرَافَة"),
    ("samaka", "سَمَكَة"),
    ("shams", "شَمْس"),
    ("saroukh", "صَارُوخ"),
    ("difda", "ضِفْدَع"),
    ("taira", "طَائِرَة"),
    ("dharf", "ظَرْف"),
    ("inab", "عِنَب"),
    ("ghayma", "غَيْمَة"),
    ("farasha", "فَرَاشَة"),
    ("qamar", "قَمَر"),
    ("kitab", "كِتَاب"),
    ("laymoun", "لَيْمُون"),
    ("mawz", "مَوْز"),
    ("najma", "نَجْمَة"),
    ("hilal", "هِلَال"),
    ("warda", "وَرْدَة"),
    ("yad", "يَد"),
    ("bayt", "بَيْت"),
    ("nahr", "نَهْر"),
    ("bahr", "بَحْر"),
    ("jabal", "جَبَل"),
    ("tamr", "تَمْر"),
    ("dar", "دَار"),
]

INSTRUCTIONS = [
    ("inst_balloons", "اِسْمَعْ اِسْمَ الْحَرْفِ وَاِضْغَطْ عَلَى الْبَالُونِ الصَّحِيحِ"),
    ("inst_catcher", "أَمْسِكْ بِالْحَرْفِ الْمَطْلُوبِ وَهُوَ يَتَحَرَّكُ"),
    ("inst_search", "اِبْحَثْ عَنِ الْحَرْفِ الْمُخْتَبِئِ وَسَطَ الْبِطَاقَاتِ"),
    ("inst_listen", "اِسْتَمِعْ جَيِّداً ثُمَّ اِخْتَرِ الْحَرْفَ الصَّحِيحَ"),
    ("inst_train", "ضَعِ الْحَرْفَ الصَّحِيحَ فِي عَرَبَةِ الْقِطَارِ"),
    ("inst_flying", "اِلْتَقِطِ الطَّائِرَةَ الَّتِي تَحْمِلُ الْحَرْفَ الْمَطْلُوبَ"),
    ("inst_memory", "اِقْلِبِ الْبِطَاقَاتِ وَطَابِقِ الْحُرُوفَ الْمُتَمَاثِلَةَ"),
    ("inst_dots", "ضَعِ النِّقَاطَ فِي أَمَاكِنِهَا الصَّحِيحَةِ عَلَى الْحَرْفِ"),
    ("inst_spot", "اِكْتَشِفِ الْحَرْفَ الْمُخْتَلِفَ بَيْنَ الْحُرُوفِ الْمُتَشَابِهَةِ"),
    ("inst_classify", "صَنِّفْ كُلَّ حَرْفٍ فِي سَلَّتِهِ الصَّحِيحَةِ"),
    ("inst_positional", "اِخْتَرْ شَكْلَ الْحَرْفِ الصَّحِيحَ حَسَبَ مَوْضِعِهِ فِي الْكَلِمَةِ"),
    ("inst_nonconnect", "اِنْتَبِهْ لِلْحُرُوفِ الرَّافِسَةِ الَّتِي لَا تَتَّصِلُ بِمَا بَعْدَهَا"),
    ("inst_assemble", "رَكِّبْ أَجْزَاءَ الْحَرْفِ فِي مَكَانِهَا الصَّحِيحِ"),
    ("inst_picture", "اِرْبِطِ الْحَرْفَ بِالصُّورَةِ الَّتِي يَبْدَأُ اِسْمُهَا بِهِ"),
    ("inst_wordbuilder", "رَكِّبِ الْحُرُوفَ لِتَكْوِينِ الْكَلِمَةِ"),
    ("inst_finale", "مُبَارَكٌ يَا بَطَلُ! اِحْتَفِلْ مَعَنَا فِي حَفْلِ التَّخَرُّجِ"),
]

FEEDBACK = [
    ("great", "أَحْسَنْتَ!"),
    ("excellent", "مُمْتَازٌ يَا بَطَلُ!"),
    ("hero", "رَائِعٌ جِدّاً!"),
    ("try_again", "أَنْتَ قَرِيبٌ جِدّاً! هَيَّا نُحَاوِلُ مَرَّةً أُخْرَى"),
    ("hint", "اُنْظُرْ جَيِّداً إِلَى عَدَدِ النِّقَاطِ وَشَكْلِ الْحَرْفِ"),
    ("welcome", "أَهْلاً بِكَ فِي مُغَامَرَةِ الْحُرُوفِ الْعَرَبِيَّةِ!"),
    ("graduation", "مُبَارَكٌ! لَقَدْ أَتْقَنْتَ جَمِيعَ الْحُرُوفِ الْعَرَبِيَّةِ!"),
]

SEM = asyncio.Semaphore(8)

async def synth(text: str, out_path: str):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 500:
        return
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    async with SEM:
        comm = edge_tts.Communicate(text, VOICE, rate="-8%")
        await comm.save(out_path)

async def main():
    tasks = []
    for lid, name_ar, phonetic_ar in LETTERS:
        tasks.append(synth(name_ar, os.path.join(BASE_DIR, "letters", f"{lid}.mp3")))
        tasks.append(synth(phonetic_ar, os.path.join(BASE_DIR, "phonetics", f"{lid}.mp3")))
    for wid, word_ar in WORDS:
        tasks.append(synth(word_ar, os.path.join(BASE_DIR, "words", f"{wid}.mp3")))
    for key, text_ar in INSTRUCTIONS:
        tasks.append(synth(text_ar, os.path.join(BASE_DIR, "instructions", f"{key}.mp3")))
    for key, text_ar in FEEDBACK:
        tasks.append(synth(text_ar, os.path.join(BASE_DIR, "feedback", f"{key}.mp3")))
    await asyncio.gather(*tasks)
    print(f"Generated {len(tasks)} Arabic voice files successfully!")

if __name__ == "__main__":
    asyncio.run(main())
