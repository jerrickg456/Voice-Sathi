# VoiceSathi: Problem Statement

**Track:** Public infrastructure and civic services (also fits Everyday access for all)
**One line:** Millions of Indian families miss welfare they are already entitled to, because claiming it means
reading, typing and filling forms. VoiceSathi turns that into one spoken conversation in their own language.

---

## 1. The problem: the entitlement gap

India runs hundreds of central and state welfare schemes covering food, health, housing, pensions,
insurance, jobs and credit. The people these schemes are meant for are the people least able to navigate them.

- **Eligible people are not enrolled.** A World Bank survey cited by Ideas for India found only about **one-third of
  eligible women** were actually enrolled in a programme meant for them.
- **They don't know the schemes exist.** A Health Ministry survey of more than 72,000 people found only **55% of people
  aged 60+ knew about the old-age pension**, and fewer than a third of BPL seniors were receiving it.
- **The paperwork stops them.** Enrolment means a long, complicated application process that "often requires outside
  assistance". **24% of elderly beneficiaries** reported trouble producing documents.
- **Information alone doesn't fix it.** In a Delhi field experiment, giving eligible women information raised
  enrolment far less than **helping them complete the steps**.
- **Every scheme is its own maze.** Each has a different portal, form, rulebook and document list. Most of it is
  text-first and typed, in English or Hindi.

The result is that a farmer, a daily-wage worker or a widowed grandmother either gives up or pays an agent, a
middleman or a cyber-café to fill the forms. They usually still don't learn about the other five schemes they
qualified for.

## 2. Who has this problem

| User | Their situation |
|---|---|
| **Rural and urban low-income families** | Can explain their life easily, but not in a typed English form |
| **Elderly and people with disabilities** | Small screens, small text and typing are real barriers |
| **Women in informal work, homemakers, widows** | Lowest enrolment, highest benefit from Ujjwala, PMMVY, pensions and Sukanya |
| **Informal workers** (vendors, labourers, small farmers) | Qualify for PM-SYM, SVANidhi, PM-KISAN and MGNREGA, but rarely for all of them |
| **Helpers:** ASHA and Anganwadi workers, CSC operators, NGO and SHG volunteers | Each serves hundreds of families and needs a fast, repeatable intake |

**Scale (approximate, from public figures):** food security under NFSA/PMGKAY covers about **80 crore people**;
India has **about 4.5 lakh Common Service Centres** that could each act as an assisted-access point.

## 3. Why voice is the right interface

Today, a citizen sits across from a CSC operator or an agent and **talks**: "I farm 2 acres, we are 5 people, the
house is kutcha." The operator turns that into forms. VoiceSathi does that translation itself:

- Speaking needs **no literacy and no typing**, works in the user's **own language**, and allows code-mixing
  ("80 hazaar kamai, 2 acre zameen").
- A helper can run it **family after family** in 2–3 minutes each.
- Wispr Flow dictation means a person can **say everything in one breath**, and VoiceSathi fills every field it heard.

## 4. The solution: "Ek baar bolo, haq lo" (speak once, claim what's yours)

**One core flow, end to end:**

1. **Speak.** VoiceSathi asks about 12 simple questions out loud in Hindi, English, Bengali, Marathi, Tamil, Telugu
   or Kannada. Questions adapt: land size is asked only of farmers, pregnancy only of women aged 18–45.
   Answers can be one word, a sentence, or everything at once.
2. **Understand.** A multilingual parser turns speech into structured data: "डेढ़ लाख" → ₹1,50,000,
   "৪৫ বছর" → 45, "nine double eight…" → a phone number, "ಹೌದು" → yes. It needs no API key and works offline.
3. **Match.** An eligibility engine checks the profile against **113 schemes**: 75 central schemes (PM-KISAN,
   Ayushman Bharat, NFSA ration, PMAY, Ujjwala, pensions, PMMVY, Sukanya, Jan Dhan, insurance, MGNREGA,
   SVANidhi, Mudra, PM Vishwakarma, KCC, crop insurance, scholarships, skills and more) plus **38 state schemes
   across 19 states** (Ladki Bahin, Gruha Lakshmi, Lakshmir Bhandar, Magalir Urimai, Rythu Bharosa, NTR Bharosa…),
   which are shown only to residents of that state.
4. **Explain.** It says, in the user's language: *"Sunita ji, your family may get 23 schemes worth about ₹45,000 a
   year, plus ₹11 lakh of health and insurance cover."* One-time grants such as ₹1.2 lakh housing aid are shown separately. For each scheme it gives the reason, where to apply, the
   helpline, and **one combined document checklist**.
5. **Act.** It creates an application pack with a reference number, a shareable link, a WhatsApp summary in the
   user's language, and a printable copy to carry to the CSC. Users can ask follow-up questions by voice:
   "PM Kisan ke liye kya chahiye?", "documents", "bhejo".

**Privacy by design:** VoiceSathi never asks for Aadhaar, bank account or certificate numbers. It only collects
what is needed to decide eligibility.

## 5. What it depends on, and what happens if each part fails

| Component | Used for | Cost | If it becomes costly or goes down |
|---|---|---|---|
| Browser Web Speech API | Speech-to-text and text-to-speech | Free | Text box, typing and Wispr dictation still work |
| **Wispr Flow** (user's own dictation app) | Fast, code-mixed dictation into the text box | Free for users / Flow Pro | The built-in mic does the same job, one answer at a time |
| eSpeak NG (open source, offline) | Voice for languages a browser cannot speak | Free | Questions stay on screen as text |
| Offline multilingual parser (our code) | Understanding answers | Free | Not applicable: this is the baseline |
| LLM via an OpenAI-compatible API (optional) | Messy or long answers | Per token | 6-second timeout, then the offline parser takes over |
| Eligibility engine (our code) | Rules for 113 schemes | Free | Not applicable: runs on our own server |

There is no single point of failure. The app starts and completes the whole flow with **zero API keys**.

## 6. Launch plan

1. **Helpers first.** Pilot with 2–3 NGOs, SHG federations or ASHA networks in one district. One trained helper can
   screen 30 or more families a day.
2. **CSC operators.** A faster intake for the 4.5 lakh CSCs, so each operator can finish more applications per day.
3. **Built-in sharing.** Every result is a WhatsApp message in the user's language with a link, so families forward
   it to relatives.
4. **Panchayat camps.** Partner with Gram Panchayats for "entitlement camps" during Gram Sabhas.
5. **Next channels:** a WhatsApp voice-note bot and a missed-call IVR line for feature phones, using the same engine.

**What we will measure:** time to finish (target under 3 minutes), schemes found per family, estimated ₹ value per
family, and the share of packs that turn into a submitted application.

## 7. Roadmap to the finale

State-specific schemes and top-ups · DigiLocker document check · CSC operator dashboard with a queue of families ·
WhatsApp and IVR channels · more of India's 22 scheduled languages · reminders for pending documents.

---

**Sources**
- Ideas for India, *Who does not get caught by social safety nets?* https://www.ideasforindia.in/topics/miscellany/who-does-not-get-caught-by-social-safety-nets.html
- Down To Earth, *Less than a third BPL senior citizens benefit from old age pension scheme* https://www.downtoearth.org.in/economy/less-than-a-third-bpl-senior-citizens-benefit-from-old-age-pension-scheme-74962
- Scroll, on documentation barriers in welfare enrolment https://scroll.in/article/1026091/scroll_in
- Citizen Matters, *Why government schemes aren't reaching those who need it the most in Mumbai* https://citizenmatters.in/government-schemes-arent-reaching-those-who-need-it-in-mumbai/
- The India Forum, *Registered, not reached* https://www.theindiaforum.in/forum/registered-not-reached-why-indias-welfare-schemes-informal-workers-fall-short
