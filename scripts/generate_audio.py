import asyncio
import os
import subprocess
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
BASE_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "audio")

LETTERS = [
    ("alif", "أَلِف", "أَ"),
    ("baa", "بَاء", "بَ"),
    ("taa", "تَاء", "تَ"),
    ("thaa", "ثَاء", "ثَ"),
    ("jeem", "جِيم", "جَ"),
    ("haa", "حَاء", "حَ"),
    ("khaa", "خَاء", "خَ"),
    ("daal", "دَال", "دَ"),
    ("dhaal", "ذَال", "ذَ"),
    ("raa", "رَاء", "رَ"),
    ("zay", "زَاي", "زَ"),
    ("seen", "سِين", "سَ"),
    ("sheen", "شِين", "شَ"),
    ("saad", "صَاد", "صَ"),
    ("daad", "ضَاد", "ضَ"),
    ("taa2", "طَاء", "طَ"),
    ("dhaa2", "ظَاء", "ظَ"),
    ("ayn", "عَيْن", "عَ"),
    ("ghayn", "غَيْن", "غَ"),
    ("faa", "فَاء", "فَ"),
    ("qaaf", "قَاف", "قَ"),
    ("kaaf", "كَاف", "كَ"),
    ("laam", "لَام", "لَ"),
    ("meem", "مِيم", "مَ"),
    ("noon", "نُون", "نَ"),
    ("haa2", "هَاء", "هَ"),
    ("waaw", "وَاو", "وَ"),
    ("yaa", "يَاء", "يَ"),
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
    ("inst_balloons", "اِسْمَعِ الْحَرْفَ وَاِضْغَطْ عَلَى الْبَالُونِ الصَّحِيحِ"),
    ("inst_catcher", "أَمْسِكْ بِالْحَرْفِ الْمَطْلُوبِ"),
    ("inst_search", "اِبْحَثْ عَنِ الْحَرْفِ الْمُخْتَبِئِ"),
    ("inst_listen", "اِسْتَمِعْ جَيِّداً ثُمَّ اِخْتَرِ الْحَرْفَ الصَّحِيحَ"),
    ("inst_train", "ضَعِ الْحَرْفَ الصَّحِيحَ فِي عَرَبَةِ الْقِطَارِ"),
    ("inst_flying", "اِلْتَقِطِ الطَّائِرَةَ الَّتِي تَحْمِلُ الْحَرْفَ الْمَطْلُوبَ"),
    ("inst_memory", "اِقْلِبِ الْبِطَاقَاتِ وَطَابِقِ الْحُرُوفَ الْمُتَمَاثِلَةَ"),
    ("inst_dots", "ضَعِ النِّقَاطَ فِي أَمَاكِنِهَا الصَّحِيحَةِ"),
    ("inst_spot", "اِكْتَشِفِ الْحَرْفَ الْمُخْتَلِفَ"),
    ("inst_classify", "صَنِّفْ كُلَّ حَرْفٍ فِي مَكَانِهِ الصَّحِيحِ"),
    ("inst_positional", "اِخْتَرْ شَكْلَ الْحَرْفِ الصَّحِيحَ حَسَبَ مَوْضِعِهِ فِي الْكَلِمَةِ"),
    ("inst_nonconnect", "اِنْتَبِهْ لِلْحُرُوفِ السِّتَّةِ الَّتِي لَا تَتَّصِلُ بِمَا بَعْدَهَا"),
    ("inst_assemble", "رَكِّبْ أَجْزَاءَ الْحَرْفِ فِي مَكَانِهَا الصَّحِيحِ"),
    ("inst_picture", "اِرْبِطِ الْحَرْفَ بِالصُّورَةِ الَّتِي يَبْدَأُ اِسْمُهَا بِهِ"),
    ("inst_wordbuilder", "رَكِّبِ الْحُرُوفَ لِتَكْوِينِ الْكَلِمَةِ"),
    ("inst_finale", "مُبَارَكٌ يَا بَطَلُ! أَتْمَمْتَ رِحْلَةَ الْحُرُوفِ"),
]

FEEDBACK = [
    ("great", "أَحْسَنْتَ!"),
    ("excellent", "مُمْتَازٌ يَا بَطَلُ!"),
    ("hero", "رَائِعٌ!"),
    ("try_again", "قَرِيبٌ جِدّاً! هَيَّا نُجَرِّبُ مَعاً"),
    ("hint", "اُنْظُرْ جَيِّداً إِلَى النِّقَاطِ وَشَكْلِ الْحَرْفِ"),
    ("welcome", "أَهْلاً بِكَ فِي مُغَامَرَةِ الْحُرُوفِ!"),
    ("graduation", "مُبَارَكٌ! أَتْقَنْتَ جَمِيعَ الْحُرُوفِ الْعَرَبِيَّةِ!"),
]

SEM = asyncio.Semaphore(8)


async def synth_and_polish(text: str, out_path: str, rate: str):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    raw_path = out_path + ".raw.mp3"
    async with SEM:
        comm = edge_tts.Communicate(text, VOICE, rate=rate)
        await comm.save(raw_path)

    # Trim dead silence gently (-52dB) so soft consonants (ث ف ه ك ق) are never clipped
    af = (
        "silenceremove=start_periods=1:start_threshold=-52dB:start_silence=0.04,"
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=9"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", raw_path, "-af", af, "-ar", "24000", "-b:a", "64k", out_path],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if os.path.exists(raw_path):
        os.remove(raw_path)


async def main():
    tasks = []
    for lid, name_ar, phonetic_ar in LETTERS:
        tasks.append(synth_and_polish(name_ar, os.path.join(BASE_DIR, "letters", f"{lid}.mp3"), "-12%"))
        tasks.append(synth_and_polish(phonetic_ar, os.path.join(BASE_DIR, "phonetics", f"{lid}.mp3"), "-38%"))
    for wid, word_ar in WORDS:
        tasks.append(synth_and_polish(word_ar, os.path.join(BASE_DIR, "words", f"{wid}.mp3"), "-10%"))
    for key, text_ar in INSTRUCTIONS:
        tasks.append(synth_and_polish(text_ar, os.path.join(BASE_DIR, "instructions", f"{key}.mp3"), "-6%"))
    for key, text_ar in FEEDBACK:
        tasks.append(synth_and_polish(text_ar, os.path.join(BASE_DIR, "feedback", f"{key}.mp3"), "-6%"))
    await asyncio.gather(*tasks)
    print(f"Synthesized & normalized {len(tasks)} studio Arabic MP3 files!")


if __name__ == "__main__":
    asyncio.run(main())
