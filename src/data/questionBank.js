// Global question bank — assessment_plan.md §4–§7 v1 scope
// Used both as demo-mode seed (localStorage) and Supabase migration source.
// Question IDs are stable slugs so answers JSONB can reference them across versions.

export const CATEGORIES = [
  { id: 'lower_back',  en: 'Lower back pain',                  bn: 'কোমর ব্যথা' },
  { id: 'neck',        en: 'Neck pain',                         bn: 'ঘাড় ব্যথা' },
  { id: 'knee',        en: 'Knee pain',                         bn: 'হাঁটুর ব্যথা' },
  { id: 'shoulder',    en: 'Shoulder pain',                     bn: 'কাঁধের ব্যথা' },
  { id: 'sciatica',    en: 'Sciatica / leg nerve pain',         bn: 'সায়াটিকা' },
  { id: 'post_stroke', en: 'Post-stroke rehabilitation',         bn: 'স্ট্রোক পরবর্তী পুনর্বাসন' },
]

const opt = (value, en, bn) => ({ value, label_en: en, label_bn: bn })
const YES_NO = [opt('yes', 'Yes', 'হ্যাঁ'), opt('no', 'No', 'না')]
const YES_NO_UNSURE = [...YES_NO, opt('unsure', 'Not sure', 'নিশ্চিত নই')]

let order = 0
const q = (props) => ({
  is_red_flag: false,
  red_flag_trigger: null,
  is_required: false,
  options: null,
  text_bn: null,
  owner_id: null,
  sort_order: order++,
  ...props,
})

// §4 Common questions (always asked)
const COMMON = [
  q({
    id: 'common-chief-complaint',
    text_en: 'What is the chief complaint?',
    text_bn: 'প্রধান সমস্যা কী?',
    answer_type: 'single_select',
    options: CATEGORIES.map(c => opt(c.id, c.en, c.bn)),
    category: 'common',
    is_required: true,
  }),
  q({
    id: 'common-onset-duration',
    text_en: 'When did this problem start?',
    text_bn: 'সমস্যা কখন শুরু হয়েছে?',
    answer_type: 'duration',
    category: 'common',
  }),
  q({
    id: 'common-onset-mode',
    text_en: 'How did it start?',
    text_bn: 'কীভাবে শুরু হয়েছে?',
    answer_type: 'single_select',
    options: [
      opt('sudden', 'Sudden injury', 'হঠাৎ আঘাত'),
      opt('gradual', 'Gradual', 'ধীরে ধীরে'),
      opt('post_surgery', 'After surgery', 'অস্ত্রোপচারের পর'),
      opt('post_illness', 'After illness', 'অসুস্থতার পর'),
      opt('unknown', "Don't remember", 'মনে নেই'),
    ],
    category: 'common',
  }),
  q({
    id: 'common-pain-current',
    text_en: 'Current pain level (right now)',
    text_bn: 'এখনকার ব্যথার মাত্রা',
    answer_type: 'pain_scale',
    category: 'common',
  }),
  q({
    id: 'common-pain-worst',
    text_en: 'Worst pain level (in the last week)',
    text_bn: 'গত সপ্তাহের সর্বোচ্চ ব্যথা',
    answer_type: 'pain_scale',
    category: 'common',
  }),
  q({
    id: 'common-aggravating',
    text_en: 'What makes it worse?',
    text_bn: 'কী করলে বাড়ে?',
    answer_type: 'multi_select',
    options: [
      opt('sitting', 'Sitting', 'বসা'),
      opt('standing', 'Standing', 'দাঁড়ানো'),
      opt('walking', 'Walking', 'হাঁটা'),
      opt('lying', 'Lying down', 'শুয়ে থাকা'),
      opt('movement', 'Movement', 'নড়াচড়া'),
      opt('cold', 'Cold weather', 'ঠান্ডা'),
      opt('stress', 'Stress', 'মানসিক চাপ'),
      opt('other', 'Other', 'অন্যান্য'),
    ],
    category: 'common',
  }),
  q({
    id: 'common-relieving',
    text_en: 'What makes it better?',
    text_bn: 'কী করলে কমে?',
    answer_type: 'multi_select',
    options: [
      opt('rest', 'Rest', 'বিশ্রাম'),
      opt('movement', 'Movement', 'নড়াচড়া'),
      opt('heat', 'Heat', 'গরম সেঁক'),
      opt('ice', 'Ice', 'বরফ'),
      opt('medication', 'Medication', 'ওষুধ'),
      opt('massage', 'Massage', 'মালিশ'),
      opt('nothing', 'Nothing helps', 'কিছুই কাজ করে না'),
      opt('other', 'Other', 'অন্যান্য'),
    ],
    category: 'common',
  }),
  q({
    id: 'common-prior-treatment',
    text_en: 'Have you tried any treatment for this before?',
    text_bn: 'আগে কোনো চিকিৎসা নিয়েছেন?',
    answer_type: 'multi_select',
    options: [
      opt('none', 'None', 'কিছু না'),
      opt('painkillers', 'Painkillers', 'ব্যথানাশক'),
      opt('physio', 'Physiotherapy', 'ফিজিওথেরাপি'),
      opt('surgery', 'Surgery', 'অস্ত্রোপচার'),
      opt('traditional', 'Traditional medicine', 'কবিরাজি'),
      opt('injection', 'Injection', 'ইনজেকশন'),
      opt('other', 'Other', 'অন্যান্য'),
    ],
    category: 'common',
  }),
  q({
    id: 'common-conditions',
    text_en: 'Do you have any of these conditions?',
    text_bn: 'নিচের কোনো রোগ আছে?',
    answer_type: 'multi_select',
    options: [
      opt('diabetes', 'Diabetes', 'ডায়াবেটিস'),
      opt('hypertension', 'High blood pressure', 'উচ্চ রক্তচাপ'),
      opt('heart', 'Heart disease', 'হৃদরোগ'),
      opt('asthma', 'Asthma', 'হাঁপানি'),
      opt('pregnancy', 'Pregnancy', 'গর্ভাবস্থা'),
      opt('none', 'None', 'কোনোটিই না'),
    ],
    category: 'common',
  }),
  q({
    id: 'common-medications',
    text_en: 'Are you currently taking any medication?',
    text_bn: 'বর্তমানে কোনো ওষুধ খাচ্ছেন?',
    answer_type: 'long_text',
    category: 'common',
  }),
]

// §5 Red flag screening
const redFlag = (id, en, bn, type = 'yes_no', trigger = { equals: 'yes' }) => q({
  id, text_en: en, text_bn: bn, answer_type: type,
  options: type === 'yes_no_unsure' ? YES_NO_UNSURE : YES_NO,
  category: 'red_flag', is_red_flag: true, red_flag_trigger: trigger,
})

const RED_FLAGS = [
  redFlag('rf-weight-loss',     'Any unexplained weight loss recently?', 'অপ্রত্যাশিত ওজন হ্রাস?', 'yes_no_unsure', { in: ['yes', 'unsure'] }),
  redFlag('rf-fever',           'Fever, night sweats, or feeling generally unwell?', 'জ্বর, রাতের ঘাম, অসুস্থ অনুভব?'),
  redFlag('rf-night-pain',      'Pain that wakes you up at night?', 'রাতে ঘুম ভেঙে যায় এমন ব্যথা?'),
  redFlag('rf-numbness',        'Numbness or tingling in arms/legs?', 'হাত/পায়ে অসাড়তা বা ঝিনঝিন?'),
  redFlag('rf-weakness',        'Weakness in arms or legs (dropping things, difficulty walking)?', 'হাত/পায়ে দুর্বলতা?'),
  redFlag('rf-recent-trauma',   'Recent significant injury or accident?', 'সাম্প্রতিক বড় আঘাত?'),
  redFlag('rf-cancer-history',  'History of cancer?', 'ক্যান্সারের ইতিহাস?'),
  redFlag('rf-chest-pain',      'Chest pain or shortness of breath?', 'বুকে ব্যথা বা শ্বাসকষ্ট?'),
]

// §6 Goals & functional limits
const GOALS = [
  q({
    id: 'goals-lost-activities',
    text_en: 'What activities can you no longer do because of this problem?',
    text_bn: 'কোন কাজগুলো আর করতে পারছেন না?',
    answer_type: 'long_text',
    category: 'goals',
  }),
  q({
    id: 'goals-main-goal',
    text_en: 'What is your main goal for treatment?',
    text_bn: 'চিকিৎসার মূল লক্ষ্য কী?',
    answer_type: 'long_text',
    category: 'goals',
  }),
  q({
    id: 'goals-motivation',
    text_en: 'How important is it that you recover fully? (0–10)',
    text_bn: 'পূর্ণ আরোগ্য কতটা গুরুত্বপূর্ণ? (০–১০)',
    answer_type: 'pain_scale',
    category: 'goals',
  }),
]

// §7.1 Lower back pain
const LB_SIDE_OPTS = [
  opt('left', 'Left side', 'বাম পাশ'),
  opt('right', 'Right side', 'ডান পাশ'),
  opt('both', 'Both', 'উভয়'),
  opt('centre', 'Centre', 'মাঝখান'),
]
const LOWER_BACK = [
  q({ id: 'lb-pain-side',     text_en: 'Where exactly is the pain?',                     text_bn: 'ব্যথা ঠিক কোথায়?',           answer_type: 'single_select', options: LB_SIDE_OPTS,                                                                                                  category: 'lower_back' }),
  q({ id: 'lb-leg-radiation', text_en: 'Does the pain travel down your leg?',            text_bn: 'পা পর্যন্ত যায়?',           answer_type: 'single_select', options: [opt('no','No','না'), opt('left','Yes, left','হ্যাঁ, বাম'), opt('right','Yes, right','হ্যাঁ, ডান'), opt('both','Yes, both','দুই পায়েই')], category: 'lower_back' }),
  q({ id: 'lb-leg-distance',  text_en: 'If yes, how far does it go?',                    text_bn: 'কতদূর পর্যন্ত যায়?',       answer_type: 'single_select', options: [opt('buttock','Buttock','নিতম্ব'), opt('thigh','Thigh','উরু'), opt('below_knee','Below knee','হাঁটুর নিচে'), opt('foot','Foot','পা')], category: 'lower_back' }),
  q({ id: 'lb-bladder-bowel', text_en: 'Any change in bladder or bowel control?',        text_bn: 'প্রস্রাব/পায়খানার পরিবর্তন?', answer_type: 'yes_no',        options: YES_NO,                                                                                                       category: 'lower_back', is_red_flag: true, red_flag_trigger: { equals: 'yes' } }),
  q({ id: 'lb-saddle',        text_en: 'Numbness around the groin or inner thighs?',     text_bn: 'কুঁচকি বা উরুর ভেতরে অসাড়তা?', answer_type: 'yes_no',     options: YES_NO,                                                                                                       category: 'lower_back', is_red_flag: true, red_flag_trigger: { equals: 'yes' } }),
  q({ id: 'lb-bend-forward',  text_en: 'Pain when bending forward?',                     text_bn: 'সামনে ঝুঁকলে ব্যথা?',         answer_type: 'yes_no_unsure', options: YES_NO_UNSURE,                                                                                                category: 'lower_back' }),
  q({ id: 'lb-stand-walk',    text_en: 'Pain when standing or walking long?',            text_bn: 'বেশিক্ষণ দাঁড়ালে/হাঁটলে ব্যথা?', answer_type: 'yes_no_unsure', options: YES_NO_UNSURE,                                                                                          category: 'lower_back' }),
  q({ id: 'lb-job-load',      text_en: 'Job involves heavy lifting or long sitting?',    text_bn: 'কাজে ভারী তোলা/বেশি বসা?',   answer_type: 'single_select', options: [opt('lifting','Heavy lifting','ভারী তোলা'), opt('sitting','Long sitting','বেশি বসা'), opt('both','Both','উভয়'), opt('neither','Neither','কোনোটি না')], category: 'lower_back' }),
]

// §7.2 Neck pain
const NECK = [
  q({ id: 'neck-side',        text_en: 'Where is the pain?',                              text_bn: 'ব্যথা কোথায়?',              answer_type: 'single_select', options: LB_SIDE_OPTS, category: 'neck' }),
  q({ id: 'neck-arm-radiation', text_en: 'Does the pain travel into your arm?',           text_bn: 'হাতে ছড়ায়?',                answer_type: 'single_select', options: [opt('no','No','না'), opt('left','Left','বাম'), opt('right','Right','ডান'), opt('both','Both','উভয়')], category: 'neck' }),
  q({ id: 'neck-finger-numb', text_en: 'Numbness or tingling in fingers?',                text_bn: 'আঙুলে অসাড়তা/ঝিনঝিন?',     answer_type: 'yes_no', options: YES_NO, category: 'neck' }),
  q({ id: 'neck-headache',    text_en: 'Headaches with the neck pain?',                    text_bn: 'মাথাব্যথাও আছে?',           answer_type: 'yes_no', options: YES_NO, category: 'neck' }),
  q({ id: 'neck-dizziness',   text_en: 'Dizziness when turning the neck?',                 text_bn: 'ঘাড় ঘোরালে মাথা ঘোরে?',    answer_type: 'yes_no', options: YES_NO, category: 'neck', is_red_flag: true, red_flag_trigger: { equals: 'yes' } }),
  q({ id: 'neck-screen-hours', text_en: 'How many hours per day do you use a phone or computer?', text_bn: 'দিনে কত ঘণ্টা ফোন/কম্পিউটার?', answer_type: 'number', category: 'neck' }),
  q({ id: 'neck-painful-motions', text_en: 'Pain when looking up / down / turning?',      text_bn: 'উপরে/নিচে/পাশে দেখলে ব্যথা?', answer_type: 'multi_select', options: [opt('up','Looking up','উপরে'), opt('down','Looking down','নিচে'), opt('turn','Turning','ঘোরালে')], category: 'neck' }),
]

// §7.3 Knee pain
const KNEE = [
  q({ id: 'knee-side',         text_en: 'Which knee?',                                   text_bn: 'কোন হাঁটু?',                answer_type: 'single_select', options: [opt('left','Left','বাম'), opt('right','Right','ডান'), opt('both','Both','উভয়')], category: 'knee' }),
  q({ id: 'knee-swelling',     text_en: 'Did the knee swell up?',                        text_bn: 'হাঁটু ফুলেছিল?',             answer_type: 'yes_no', options: YES_NO, category: 'knee' }),
  q({ id: 'knee-instability',  text_en: 'Does the knee lock or give way?',                text_bn: 'হাঁটু আটকে যায় বা ছেড়ে দেয়?', answer_type: 'multi_select', options: [opt('locks','Locks','আটকায়'), opt('gives_way','Gives way','ছেড়ে দেয়'), opt('catches','Catches','আটকে আসে'), opt('none','None','কোনোটি না')], category: 'knee' }),
  q({ id: 'knee-stairs',       text_en: 'Pain when going up or down stairs?',             text_bn: 'সিঁড়ি ওঠা/নামায় ব্যথা?',    answer_type: 'single_select', options: [opt('up','Up only','উপরে শুধু'), opt('down','Down only','নিচে শুধু'), opt('both','Both','দুই দিকেই'), opt('neither','Neither','কোনোটিতেই না')], category: 'knee' }),
  q({ id: 'knee-squat',        text_en: 'Pain when squatting or kneeling?',               text_bn: 'বসলে/হাঁটু গেড়ে বসলে ব্যথা?', answer_type: 'yes_no_unsure', options: YES_NO_UNSURE, category: 'knee' }),
  q({ id: 'knee-clicking',     text_en: 'Any clicking or grinding sound?',                text_bn: 'খটখট বা ঘষা শব্দ?',          answer_type: 'yes_no', options: YES_NO, category: 'knee' }),
  q({ id: 'knee-injury',       text_en: 'Was there an injury or twist?',                  text_bn: 'কোনো আঘাত/মোচড় ছিল?',       answer_type: 'yes_no_unsure', options: YES_NO_UNSURE, category: 'knee' }),
  q({ id: 'knee-prior-surgery', text_en: 'Have you had knee surgery before?',             text_bn: 'আগে হাঁটুর অস্ত্রোপচার?',     answer_type: 'yes_no', options: YES_NO, category: 'knee' }),
]

// §7.4 Shoulder pain
const SHOULDER = [
  q({ id: 'shoulder-side',     text_en: 'Which shoulder?',                                text_bn: 'কোন কাঁধ?',                 answer_type: 'single_select', options: [opt('left','Left','বাম'), opt('right','Right','ডান'), opt('both','Both','উভয়')], category: 'shoulder' }),
  q({ id: 'shoulder-overhead', text_en: 'Can you raise your arm above your head?',         text_bn: 'মাথার উপরে হাত তুলতে পারেন?', answer_type: 'single_select', options: [opt('easy','Easily','সহজে'), opt('with_pain','With pain','ব্যথা সহ'), opt('cannot','Cannot','পারি না')], category: 'shoulder' }),
  q({ id: 'shoulder-back',     text_en: 'Can you reach behind your back?',                text_bn: 'পিঠের পেছনে হাত নিতে পারেন?', answer_type: 'single_select', options: [opt('easy','Easily','সহজে'), opt('difficult','With difficulty','কষ্টে'), opt('cannot','Cannot','পারি না')], category: 'shoulder' }),
  q({ id: 'shoulder-sleep',    text_en: 'Pain when sleeping on that side?',               text_bn: 'ওই পাশে শুলে ব্যথা?',        answer_type: 'yes_no', options: YES_NO, category: 'shoulder' }),
  q({ id: 'shoulder-frozen',   text_en: 'Did the stiffness develop gradually without injury?', text_bn: 'আঘাত ছাড়া ধীরে ধীরে শক্ত হয়েছে?', answer_type: 'yes_no', options: YES_NO, category: 'shoulder' }),
  q({ id: 'shoulder-diabetes', text_en: 'Do you have diabetes?',                          text_bn: 'ডায়াবেটিস আছে?',           answer_type: 'yes_no', options: YES_NO, category: 'shoulder' }),
  q({ id: 'shoulder-injury',   text_en: 'Any recent fall or injury to the shoulder?',     text_bn: 'কাঁধে সাম্প্রতিক আঘাত?',     answer_type: 'yes_no', options: YES_NO, category: 'shoulder' }),
]

// §7.5 Sciatica
const SCIATICA = [
  q({ id: 'sci-side',          text_en: 'Which leg?',                                     text_bn: 'কোন পা?',                   answer_type: 'single_select', options: [opt('left','Left','বাম'), opt('right','Right','ডান'), opt('both','Both','উভয়')], category: 'sciatica' }),
  q({ id: 'sci-quality',       text_en: 'Describe the pain',                              text_bn: 'ব্যথা কেমন?',                answer_type: 'multi_select', options: [opt('sharp','Sharp','তীব্র'), opt('burning','Burning','জ্বালা'), opt('electric','Electric shock','বৈদ্যুতিক ঝাঁকুনি'), opt('dull','Dull ache','ভোঁতা'), opt('pins','Pins and needles','ঝিনঝিন')], category: 'sciatica' }),
  q({ id: 'sci-distance',      text_en: 'How far down does it travel?',                   text_bn: 'কতদূর পর্যন্ত যায়?',        answer_type: 'single_select', options: [opt('buttock','Buttock','নিতম্ব'), opt('thigh','Back of thigh','উরুর পেছনে'), opt('below_knee','Below knee','হাঁটুর নিচে'), opt('foot','Into foot','পা পর্যন্ত')], category: 'sciatica' }),
  q({ id: 'sci-numbness',      text_en: 'Numbness anywhere in the leg or foot?',          text_bn: 'পায়ে অসাড়তা?',              answer_type: 'yes_no', options: YES_NO, category: 'sciatica' }),
  q({ id: 'sci-weakness',      text_en: 'Weakness when lifting the foot or standing on toes?', text_bn: 'পা তুলতে/আঙুলের উপর দাঁড়াতে দুর্বলতা?', answer_type: 'yes_no', options: YES_NO, category: 'sciatica', is_red_flag: true, red_flag_trigger: { equals: 'yes' } }),
  q({ id: 'sci-aggravation',   text_en: 'Pain worse when sitting or coughing/sneezing?',   text_bn: 'বসলে/কাশলে ব্যথা বাড়ে?',   answer_type: 'yes_no_unsure', options: YES_NO_UNSURE, category: 'sciatica' }),
]

// §7.6 Post-stroke
const POST_STROKE = [
  q({ id: 'ps-date',           text_en: 'When did the stroke occur?',                     text_bn: 'স্ট্রোক কখন হয়েছিল?',       answer_type: 'date', category: 'post_stroke' }),
  q({ id: 'ps-side',           text_en: 'Which side is affected?',                         text_bn: 'কোন পাশ আক্রান্ত?',          answer_type: 'single_select', options: [opt('left','Left','বাম'), opt('right','Right','ডান'), opt('both','Both','উভয়')], category: 'post_stroke' }),
  q({ id: 'ps-mobility',       text_en: 'Can the patient walk independently?',             text_bn: 'নিজে হাঁটতে পারেন?',         answer_type: 'single_select', options: [opt('independent','Independent','স্বাধীনভাবে'), opt('support','With support','সাহায্যে'), opt('wheelchair','Wheelchair','হুইলচেয়ার'), opt('bedridden','Bedridden','শয্যাশায়ী')], category: 'post_stroke' }),
  q({ id: 'ps-affected-limbs', text_en: 'Affected limbs',                                  text_bn: 'আক্রান্ত অঙ্গ',              answer_type: 'multi_select', options: [opt('arm','Arm','হাত'), opt('leg','Leg','পা'), opt('face','Face','মুখ'), opt('speech','Speech','কথা')], category: 'post_stroke' }),
  q({ id: 'ps-falls',          text_en: 'Has the patient had any falls?',                  text_bn: 'কোনো পতন হয়েছে?',           answer_type: 'yes_no', options: YES_NO, category: 'post_stroke' }),
  q({ id: 'ps-caregiver',      text_en: 'Caregiver available at home?',                    text_bn: 'বাড়িতে সেবাদানকারী আছেন?',   answer_type: 'yes_no', options: YES_NO, category: 'post_stroke' }),
  q({ id: 'ps-cognitive',      text_en: 'Cognitive issues (memory, understanding instructions)?', text_bn: 'স্মৃতি/বোঝার সমস্যা?', answer_type: 'yes_no_unsure', options: YES_NO_UNSURE, category: 'post_stroke' }),
]

export const QUESTION_BANK = [
  ...COMMON,
  ...RED_FLAGS,
  ...GOALS,
  ...LOWER_BACK,
  ...NECK,
  ...KNEE,
  ...SHOULDER,
  ...SCIATICA,
  ...POST_STROKE,
]

export const ANSWER_TYPES = [
  'pain_scale', 'single_select', 'multi_select', 'yes_no', 'yes_no_unsure',
  'number', 'duration', 'short_text', 'long_text', 'body_region', 'date',
]
