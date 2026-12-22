import type {
  DrawnCard,
  GalleryFilter,
  SpreadMode,
  SpreadPosition,
  TarotCard,
  ThreeCardVariant,
  YesNoValue,
} from '../types/tarot';

export function shuffleDeck<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getRequiredCardCount(mode: SpreadMode): number {
  switch (mode) {
    case 'one-card':
      return 1;
    case 'three-card':
      return 3;
    case 'celtic-cross':
      return 10;
  }
}

export function getSpreadPositions(
  mode: SpreadMode,
  threeCardVariant: ThreeCardVariant = 'time',
): SpreadPosition[] {
  if (mode === 'one-card') {
    return [
      {
        index: 0,
        titleTh: 'คำตอบจากไพ่ (Yes / No Oracle)',
        subtitleTh: 'พลังงานหลักและคำแนะนำตรงใจสำหรับคำถามของคุณ',
      },
    ];
  }

  if (mode === 'three-card') {
    if (threeCardVariant === 'guidance') {
      return [
        {
          index: 0,
          titleTh: '1. สถานการณ์ปัจจุบัน',
          subtitleTh: 'ภาพรวมสิ่งที่กำลังเกิดขึ้นรอบตัวคุณตอนนี้',
        },
        {
          index: 1,
          titleTh: '2. อุปสรรคหรือบทเรียน',
          subtitleTh: 'สิ่งที่ท้าทายหรือควรระมัดระวังเป็นพิเศษ',
        },
        {
          index: 2,
          titleTh: '3. คำแนะนำจากไพ่',
          subtitleTh: 'แนวทางที่อ่อนโยนและดีที่สุดในการก้าวต่อ',
        },
      ];
    }

    return [
      {
        index: 0,
        titleTh: '1. อดีตที่ผ่านมา',
        subtitleTh: 'รากฐานและเหตุการณ์ที่ส่งผลมาถึงวันนี้',
      },
      {
        index: 1,
        titleTh: '2. ปัจจุบันที่เป็นอยู่',
        subtitleTh: 'พลังงานและสถานการณ์ที่คุณกำลังเผชิญ',
      },
      {
        index: 2,
        titleTh: '3. แนวโน้มอนาคต',
        subtitleTh: 'ทิศทางที่กำลังคลี่คลายไปข้างหน้า',
      },
    ];
  }

  return [
    {
      index: 0,
      titleTh: '1. สถานการณ์ปัจจุบัน',
      subtitleTh: 'หัวใจของเรื่องราวที่คุณกำลังเผชิญอยู่ในตอนนี้',
    },
    {
      index: 1,
      titleTh: '2. แรงหนุนหรืออุปสรรค',
      subtitleTh: 'พลังงานที่พาดผ่านเข้ามาท้าทายหรือส่งเสริมเรื่องนี้',
    },
    {
      index: 2,
      titleTh: '3. รากฐานเบื้องลึก',
      subtitleTh: 'ความรู้สึกใต้สำนึกหรือต้นเหตุที่ซ่อนอยู่',
    },
    {
      index: 3,
      titleTh: '4. อดีตที่เพิ่งผ่านไป',
      subtitleTh: 'เรื่องราวที่เพิ่งคลี่คลายและยังส่งอิทธิพลอยู่',
    },
    {
      index: 4,
      titleTh: '5. เป้าหมายและสิ่งที่เป็นไปได้',
      subtitleTh: 'ความคาดหวังสูงสุดหรือทิศทางที่คุณมุ่งหวัง',
    },
    {
      index: 5,
      titleTh: '6. อนาคตอันใกล้',
      subtitleTh: 'ก้าวถัดไปที่จะเกิดขึ้นในเร็วๆ นี้',
    },
    {
      index: 6,
      titleTh: '7. ตัวตนและท่าทีของคุณ',
      subtitleTh: 'มุมมองและความรู้สึกของคุณต่อสถานการณ์นี้',
    },
    {
      index: 7,
      titleTh: '8. สภาพแวดล้อมและคนรอบข้าง',
      subtitleTh: 'อิทธิพลจากผู้คนหรือบริบทรอบตัวคุณ',
    },
    {
      index: 8,
      titleTh: '9. ความหวังและความกังวล',
      subtitleTh: 'สิ่งที่คุณแอบหวังหรือแอบกลัวอยู่ในใจ',
    },
    {
      index: 9,
      titleTh: '10. บทสรุปและผลลัพธ์',
      subtitleTh: 'บทสรุปภาพรวมของเส้นทางนี้หากดำเนินต่อไป',
    },
  ];
}

export function drawCardsFromDeck(
  shuffledDeck: readonly TarotCard[],
  selectedPositionsInDeck: readonly number[],
  mode: SpreadMode,
  threeCardVariant: ThreeCardVariant,
  allowReversed: boolean,
  rng: () => number = Math.random,
): DrawnCard[] {
  const spreadPositions = getSpreadPositions(mode, threeCardVariant);
  return spreadPositions.map((position, idx) => {
    const deckPos = selectedPositionsInDeck[idx] ?? idx;
    const card = shuffledDeck[deckPos % shuffledDeck.length];
    const isReversed = allowReversed ? rng() < 0.35 : false;
    return {
      card,
      isReversed,
      isRevealed: false,
      position,
    };
  });
}

export interface YesNoEvaluation {
  verdict: YesNoValue;
  labelTh: string;
  badgeTone: 'yes' | 'no' | 'maybe';
  explanationTh: string;
}

export function evaluateYesNo(card: TarotCard, isReversed: boolean): YesNoEvaluation {
  let verdict: YesNoValue = card.yesNo;

  if (isReversed) {
    if (card.yesNo === 'yes') {
      verdict = 'maybe';
    } else if (card.yesNo === 'no') {
      verdict = 'maybe';
    } else {
      verdict = 'no';
    }
  }

  const labelMap: Record<YesNoValue, string> = {
    yes: 'ใช่ (Yes)',
    no: 'ไม่ใช่ (No)',
    maybe: 'อาจจะ (Maybe)',
  };

  const explanationTh = isReversed
    ? `${card.yesNoReason} (เนื่องจากไพ่เปิดได้แบบกลับหัว จึงแนะนำให้ชะลอและทบทวนรายละเอียดอีกเล็กน้อยก่อนตัดสินใจ)`
    : card.yesNoReason;

  return {
    verdict,
    labelTh: labelMap[verdict],
    badgeTone: verdict,
    explanationTh,
  };
}

export function filterAndSearchCards(
  deck: readonly TarotCard[],
  category: GalleryFilter,
  query: string,
): TarotCard[] {
  const normalizedQuery = query.trim().toLowerCase();
  return deck.filter((card) => {
    const matchesCategory = category === 'all' || card.suit === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      card.nameEn.toLowerCase().includes(normalizedQuery) ||
      card.nameTh.toLowerCase().includes(normalizedQuery) ||
      card.romanNumeral.toLowerCase().includes(normalizedQuery) ||
      card.keywordsUp.some((kw) => kw.toLowerCase().includes(normalizedQuery))
    );
  });
}

export function buildLocalReadingSummary(
  question: string,
  mode: SpreadMode,
  threeCardVariant: ThreeCardVariant,
  drawnCards: readonly DrawnCard[],
): string {
  if (drawnCards.length === 0) {
    return '';
  }

  const questionIntro = question.trim()
    ? `สำหรับคำถามเรื่อง "${question.trim()}" `
    : 'สำหรับพลังงานโดยรวมของคุณในตอนนี้ ';

  if (mode === 'one-card') {
    const first = drawnCards[0];
    const orientation = first.isReversed ? 'กลับหัว' : 'ตั้งตรง';
    const yesNo = evaluateYesNo(first.card, first.isReversed);
    const meaning = first.isReversed ? first.card.meaningRev : first.card.meaningUp;
    return `${questionIntro}ไพ่ "${first.card.nameTh}" (${first.card.nameEn}) แบบ${orientation} ออกมาให้คำตอบว่า "${yesNo.labelTh}"\n\n${yesNo.explanationTh}\n\n${meaning} ขอให้โอบกอดตัวเองอย่างอ่อนโยนและค่อยๆ ก้าวไปในจังหวะที่สบายใจที่สุดนะคะ`;
  }

  if (mode === 'three-card') {
    const [first, second, third] = drawnCards;
    const flowLabel =
      threeCardVariant === 'guidance'
        ? 'สถานการณ์ อุปสรรค และคำแนะนำ'
        : 'อดีต ปัจจุบัน และอนาคต';
    const firstMeaning = first.isReversed ? first.card.meaningRev : first.card.meaningUp;
    const secondMeaning = second.isReversed ? second.card.meaningRev : second.card.meaningUp;
    const thirdMeaning = third.isReversed ? third.card.meaningRev : third.card.meaningUp;

    return `${questionIntro}เมื่อเชื่อมโยงไพ่ทั้ง 3 ใบตามลำดับ${flowLabel}:\n\n• จุดเริ่มต้น (${first.card.nameTh}): ${firstMeaning}\n\n• จุดเชื่อมตรงกลาง (${second.card.nameTh}): ${secondMeaning}\n\n• ทิศทางและคำแนะนำ (${third.card.nameTh}): ${thirdMeaning}\n\nโดยรวมแล้ว ไพ่กำลังชวนคุณค่อยๆ คลี่คลายเรื่องที่ค้างคาด้วยความใจเย็น สิ่งสำคัญที่สุดคือการฟังเสียงหัวใจตัวเองและดูแลพลังใจให้สดใสอยู่เสมอค่ะ`;
  }

  // Celtic Cross 10-card local synthesis
  const core = drawnCards[0];
  const cross = drawnCards[1];
  const root = drawnCards[2];
  const nearFuture = drawnCards[5];
  const outcome = drawnCards[9];

  const coreText = core.isReversed ? core.card.meaningRev : core.card.meaningUp;
  const crossText = cross.isReversed ? cross.card.meaningRev : cross.card.meaningUp;
  const outcomeText = outcome.isReversed ? outcome.card.meaningRev : outcome.card.meaningUp;

  return `${questionIntro}จากผังไพ่ Celtic Cross ทั้ง 10 ใบ เห็นภาพเรื่องราวที่เชื่อมโยงกันอย่างชัดเจน:\n\n• แก่นของเรื่อง (${core.card.nameTh}) และสิ่งที่พาดผ่าน (${cross.card.nameTh}): ${coreText} ขณะเดียวกันยังมีประเด็นของ ${cross.card.nameTh} เข้ามาเกี่ยวข้อง: ${crossText}\n\n• รากฐานและอนาคตอันใกล้ (${root.card.nameTh} → ${nearFuture.card.nameTh}): พลังงานลึกๆ กำลังเคลื่อนจากบทเรียนของ ${root.card.nameTh} ไปสู่จังหวะใหม่ของ ${nearFuture.card.nameTh}\n\n• บทสรุปปลายทาง (${outcome.card.nameTh}): ${outcomeText}\n\nขอให้คุณเชื่อมั่นในจังหวะชีวิตของตัวเอง ไม่ว่าตอนนี้จะอยู่ในช่วงไหน ทุกย่างก้าวที่ทำด้วยความจริงใจและความเมตตาจะพาคุณไปสู่ความสงบสุขที่คู่ควรเสมอค่ะ`;
}

export function formatReadingForCopy(
  question: string,
  mode: SpreadMode,
  threeCardVariant: ThreeCardVariant,
  drawnCards: readonly DrawnCard[],
  summary: string,
): string {
  const modeName =
    mode === 'one-card'
      ? 'เปิดไพ่ 1 ใบ (Yes / No Oracle)'
      : mode === 'three-card'
        ? threeCardVariant === 'guidance'
          ? 'เปิดไพ่ 3 ใบ (สถานการณ์ - อุปสรรค - คำแนะนำ)'
          : 'เปิดไพ่ 3 ใบ (อดีต - ปัจจุบัน - อนาคต)'
        : 'เปิดไพ่ 10 ใบ (Celtic Cross)';

  const lines: string[] = [
    'Pastel Sky Tarot — บันทึกคำทำนายไพ่ทาโรต์',
    `รูปแบบ: ${modeName}`,
  ];

  if (question.trim()) {
    lines.push(`คำถาม: ${question.trim()}`);
  }

  lines.push('');
  for (const item of drawnCards) {
    const orientation = item.isReversed ? 'กลับหัว' : 'ตั้งตรง';
    const meaning = item.isReversed ? item.card.meaningRev : item.card.meaningUp;
    lines.push(`[${item.position.titleTh}] ${item.card.nameTh} (${item.card.nameEn}) — ${orientation}`);
    lines.push(meaning);
    lines.push('');
  }

  if (summary.trim()) {
    lines.push('--- สรุปคำทำนายภาพรวม ---');
    lines.push(summary.trim());
  }

  return lines.join('\n');
}
