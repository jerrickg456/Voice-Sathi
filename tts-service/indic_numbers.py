"""Indian-system number verbalisation (crore / lakh / thousand / hundred) for the MMS voices.

The neural voices only read words, so "₹44,900" must become "forty-four thousand nine hundred rupees"
in the target language before synthesis. 0–99 come from word tables; larger numbers are composed.
"""
import re
from num2words import num2words

TA_UNITS = ["", "ஒன்று", "இரண்டு", "மூன்று", "நான்கு", "ஐந்து", "ஆறு", "ஏழு", "எட்டு", "ஒன்பது"]
TA_TEENS = ["பத்து", "பதினொன்று", "பன்னிரண்டு", "பதிமூன்று", "பதினான்கு", "பதினைந்து", "பதினாறு", "பதினேழு", "பதினெட்டு", "பத்தொன்பது"]
TA_TENS = ["", "", "இருபது", "முப்பது", "நாற்பது", "ஐம்பது", "அறுபது", "எழுபது", "எண்பது", "தொண்ணூறு"]
TA_TENS_C = ["", "", "இருபத்தி", "முப்பத்தி", "நாற்பத்தி", "ஐம்பத்தி", "அறுபத்தி", "எழுபத்தி", "எண்பத்தி", "தொண்ணூற்றி"]
TA_HUND = ["", "நூறு", "இருநூறு", "முந்நூறு", "நானூறு", "ஐநூறு", "அறுநூறு", "எழுநூறு", "எண்ணூறு", "தொள்ளாயிரம்"]
TA_HUND_C = ["", "நூற்றி", "இருநூற்றி", "முந்நூற்றி", "நானூற்றி", "ஐநூற்றி", "அறுநூற்றி", "எழுநூற்றி", "எண்ணூற்றி", "தொள்ளாயிரத்து"]

MR_0_99 = ("शून्य एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस "
           "एकवीस बावीस तेवीस चोवीस पंचवीस सव्वीस सत्तावीस अठ्ठावीस एकोणतीस तीस एकतीस बत्तीस तेहेतीस चौतीस पस्तीस "
           "छत्तीस सदतीस अडतीस एकोणचाळीस चाळीस एक्केचाळीस बेचाळीस त्रेचाळीस चव्वेचाळीस पंचेचाळीस सेहेचाळीस सत्तेचाळीस "
           "अठ्ठेचाळीस एकोणपन्नास पन्नास एक्कावन्न बावन्न त्रेपन्न चोपन्न पंचावन्न छप्पन्न सत्तावन्न अठ्ठावन्न एकोणसाठ साठ "
           "एकसष्ट बासष्ट त्रेसष्ट चौसष्ट पासष्ट सहासष्ट सदुसष्ट अडुसष्ट एकोणसत्तर सत्तर एक्काहत्तर बहात्तर त्र्याहत्तर "
           "चौऱ्याहत्तर पंचाहत्तर शहात्तर सत्याहत्तर अठ्ठ्याहत्तर एकोणऐंशी ऐंशी एक्क्याऐंशी ब्याऐंशी त्र्याऐंशी चौऱ्याऐंशी "
           "पंच्याऐंशी शहाऐंशी सत्त्याऐंशी अठ्ठ्याऐंशी एकोणनव्वद नव्वद एक्क्याण्णव ब्याण्णव त्र्याण्णव चौऱ्याण्णव पंचाण्णव "
           "शहाण्णव सत्त्याण्णव अठ्ठ्याण्णव नव्व्याण्णव").split()

DIGITS = {
    "ta": "பூஜ்யம் ஒன்று இரண்டு மூன்று நான்கு ஐந்து ஆறு ஏழு எட்டு ஒன்பது".split(),
    "te": "సున్నా ఒకటి రెండు మూడు నాలుగు ఐదు ఆరు ఏడు ఎనిమిది తొమ్మిది".split(),
    "kn": "ಸೊನ್ನೆ ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು".split(),
    "bn": "শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয়".split(),
    "mr": "शून्य एक दोन तीन चार पाच सहा सात आठ नऊ".split(),
}
RUPEE = {"ta": "ரூபாய்", "te": "రూపాయలు", "kn": "ರೂಪಾಯಿ", "bn": "টাকা", "mr": "रुपये"}
POINT = {"ta": "புள்ளி", "te": "పాయింట్", "kn": "ಪಾಯಿಂಟ್", "bn": "দশমিক", "mr": "पॉइंट"}


def _ta_0_99(n: int, combining=False) -> str:
    if n < 10:
        return TA_UNITS[n]
    if n < 20:
        return TA_TEENS[n - 10]
    t, u = divmod(n, 10)
    return TA_TENS[t] if u == 0 else f"{TA_TENS_C[t]} {TA_UNITS[u]}"


def _small(n: int, lang: str) -> str:
    """0..99 in words."""
    if lang == "ta":
        return _ta_0_99(n)
    if lang == "mr":
        return MR_0_99[n]
    return num2words(n, lang=lang)  # te, kn, bn are correct for 0..99


def _hundreds(n: int, lang: str, more: bool) -> str:
    """n in 1..9 hundreds; `more` = something follows."""
    if lang == "ta":
        return (TA_HUND_C if more else TA_HUND)[n]
    if lang == "mr":
        return "शंभर" if n == 1 and not more else ("एकशे" if n == 1 else f"{MR_0_99[n]}शे")
    if lang == "te":
        return "వంద" if n == 1 else f"{_small(n, lang)} వందల" if more else f"{_small(n, lang)} వందలు"
    if lang == "kn":
        return "ನೂರು" if n == 1 else f"{_small(n, lang)} ನೂರು"
    if lang == "bn":
        return f"{_small(n, lang)}শো"
    return str(n * 100)


SCALES = {
    #        crore        lakh          thousand
    "ta": (("கோடி", "கோடியே"), ("லட்சம்", "லட்சத்து"), ("ஆயிரம்", "ஆயிரத்து")),
    "te": (("కోటి", "కోట్ల"), ("లక్ష", "లక్షల"), ("వేలు", "వేల")),
    "kn": (("ಕೋಟಿ", "ಕೋಟಿ"), ("ಲಕ್ಷ", "ಲಕ್ಷ"), ("ಸಾವಿರ", "ಸಾವಿರದ")),
    "bn": (("কোটি", "কোটি"), ("লাখ", "লাখ"), ("হাজার", "হাজার")),
    "mr": (("कोटी", "कोटी"), ("लाख", "लाख"), ("हजार", "हजार")),
}


def number_words(n: int, lang: str) -> str:
    if n == 0:
        return DIGITS[lang][0]
    if lang == "bn":
        return num2words(n, lang="bn")  # Bengali output is already correct for all sizes
    parts = []
    crore, n = divmod(n, 10_000_000)
    lakh, n = divmod(n, 100_000)
    thou, n = divmod(n, 1000)
    hund, rest = divmod(n, 100)
    sc = SCALES[lang]
    for value, (plain, joined), tail in ((crore, sc[0], lakh or thou or hund or rest),
                                         (lakh, sc[1], thou or hund or rest),
                                         (thou, sc[2], hund or rest)):
        if not value:
            continue
        word = joined if tail else plain
        if value == 1 and lang == "ta":
            parts.append(word if plain == "ஆயிரம்" else f"ஒரு {word}")      # ஆயிரம் / ஒரு லட்சம்
        elif value == 1 and lang == "te":
            parts.append("వెయ్యి" if plain == "వేలు" else f"ఒక {plain}")     # వెయ్యి / ఒక లక్ష
        else:
            parts.append(f"{number_words(value, lang) if value > 99 else _small(value, lang)} {word}")
    if hund:
        parts.append(_hundreds(hund, lang, bool(rest)))
    if rest:
        parts.append(_small(rest, lang))
    return " ".join(parts)


def digits_words(s: str, lang: str) -> str:
    return " ".join(DIGITS[lang][int(d)] for d in s if d.isdigit())


_NUM = re.compile(r"(₹\s?)?(\d[\d,]*)(\.\d+)?")


def verbalise(text: str, lang: str) -> str:
    """Replace every number in `text` with words (Indian system); ₹ becomes the rupee word."""
    if lang not in DIGITS:
        return text

    def repl(m: re.Match) -> str:
        rupee, whole, frac = m.group(1), m.group(2), m.group(3)
        raw = whole.replace(",", "")
        if len(raw) > 9 and "," not in whole:      # phone numbers, IDs: read digit by digit
            words = digits_words(raw, lang)
        else:
            words = number_words(int(raw), lang)
            if frac:
                words += f" {POINT[lang]} {digits_words(frac[1:], lang)}"
        return f" {words} {RUPEE[lang]} " if rupee else f" {words} "

    return re.sub(r"\s+", " ", _NUM.sub(repl, text)).strip()
