import type { AppLocale, TarotSuit } from '../types/tarot';

export interface TranslationDict {
  docTitle: string;
  brandWordmark: string;
  brandFull: string;
  loadingApp: string;
  nav: {
    reading: string;
    library: string;
    libraryShort: string;
    history: string;
    signOut: string;
    newReading: string;
  };
  footer: {
    left: string;
    right: string;
  };
  errorBoundary: {
    title: string;
    fallback: string;
    reload: string;
  };
  auth: {
    kicker: string;
    title: string;
    description: string;
    highlights: [string, string, string];
    signIn: string;
    signingIn: string;
    privacyNote: string;
    altAltar: string;
    altCardBack: string;
    errClosed: string;
    errDomain: string;
    errGeneric: string;
    defaultUserName: string;
  };
  suits: Record<'all' | TarotSuit, string>;
  suitLabels: Record<TarotSuit, string>;
  suitTabsCount: Record<'all' | TarotSuit, string>;
  orientation: {
    upright: string;
    reversed: string;
    uprightShort: string;
    reversedShort: string;
    uprightLabel: string;
    reversedLabel: string;
    uprightFull: string;
    reversedFull: string;
    viewUpright: string;
    viewReversed: string;
    cardUpright: string;
    cardReversed: string;
  };
  marital: Record<string, string>;
  steps: {
    step1: string;
    step2: string;
    step3: string;
  };
  step1: {
    title: string;
    subtitle: string;
    spreadHeading: string;
    profileHeading: string;
    questionLabel: string;
    questionPlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    dobLabel: string;
    zodiacPrefix: string;
    lifePathPrefix: string;
    jobLabel: string;
    jobPlaceholder: string;
    maritalLabel: string;
    continueBtn: string;
    errMissingQuestion: string;
    errMissingName: string;
  };
  step2: {
    title: string;
    subtitle: string;
    editProfile: string;
    questionRecap: (name: string) => string;
    cardSlotKicker: (num: number, label: string) => string;
    chooseSlot: (num: number) => string;
    fromDeckHint: string;
    changeCard: string;
    removeCard: string;
    selectedCount: (count: number) => string;
    analyzeBtn: string;
    errIncomplete: string;
    altAltar: string;
  };
  step3: {
    defaultTitle: string;
    flipAgain: string;
    createOracleBtn: string;
    seeOriginalMeaning: string;
    analyzingTitle: string;
    analyzingDesc: (dobText: string) => string;
    yourBirthDate: string;
    errorHeading: string;
    retry: string;
    backToCards: string;
    errReadFallback: string;
    errCallFallback: string;
    coreAnswerLabel: string;
    individualHeading: string;
    lookupSymbolism: string;
    synthesisHeading: string;
    adviceHeading: string;
    saveShareKicker: string;
    oracleCtaTitle: (title: string) => string;
    oracleCtaBtn: string;
    altAltar: string;
    altCardBack: string;
    touchToFlip: string;
    ariaCardFlipped: (pos: string, name: string, dir: string) => string;
    ariaCardHidden: (pos: string) => string;
    translatingNotice: string;
    translateErrFallback: string;
    retryTranslate: string;
  };
  picker: {
    kicker: (num: number, label: string) => string;
    title: string;
    closeAria: string;
    dialogAria: (num: number) => string;
    searchPlaceholder: string;
    emptyResult: (query: string) => string;
    usedInSlot: (num: number) => string;
    selectedNow: string;
  };
  drawer: {
    dialogAria: (name: string) => string;
    kicker: (suit: string, roman: string) => string;
    closeAria: string;
    elementLabel: string;
    keywordsHeading: string;
    symbolismHeading: string;
    generalHeading: (dir: string) => string;
    careerHeading: string;
    loveHeading: string;
    adviceHeading: string;
  };
  library: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    emptyResult: (query: string) => string;
  };
  history: {
    kicker: (count: number) => string;
    title: string;
    subtitle: string;
    loading: string;
    loadError: string;
    emptyTitle: string;
    emptyDesc: string;
    startBtn: string;
    viewAgain: string;
    card916: string;
    deleting: string;
    confirmDelete: string;
    cancel: string;
    deleteAria: string;
  };
  oracle: {
    dialogAria: string;
    closeAria: string;
    canvasAria: string;
    generatingArt: string;
    renderingText: string;
    kicker: string;
    descAi: string;
    descDefault: string;
    toneLabel: string;
    toneDark: string;
    toneWarm: string;
    messagePreviewLabel: string;
    regenerateBtn: string;
    generateBtn: string;
    downloadBtn: string;
    errArtFallback: string;
    errArtInvalid: string;
    errArtCall: string;
    canvasCardFallback: (num: number) => string;
    canvasFooter: string;
    translatingCard: string;
    retryTranslate: string;
    retryArt: string;
    editionLabel: (palette: string, frame: string, artStyle: string) => string;
    lockedNote: string;
    frames: Record<'arch' | 'celestial' | 'diamond' | 'botanical' | 'monolith' | 'medallion' | 'sunburst', string>;
    palettes: Record<
      | 'alabaster'
      | 'champagne'
      | 'rosequartz'
      | 'skymist'
      | 'crimson'
      | 'terracotta'
      | 'sovereignGold'
      | 'emerald'
      | 'midnight'
      | 'teal'
      | 'amethyst'
      | 'obsidian',
      string
    >;
    artStyles: Record<'engraving' | 'stainedGlass' | 'watercolor' | 'artNouveau' | 'oilFresco', string>;
  };
}

export const TRANSLATIONS: Record<AppLocale, TranslationDict> = {
  vi: {
    docTitle: 'Huyền Ấn Tarot — Trải bài Rider-Waite-Smith 78 lá',
    brandWordmark: 'Huyền Ấn',
    brandFull: 'Huyền Ấn Tarot',
    loadingApp: 'Đang mở không gian Huyền Ấn…',
    nav: {
      reading: 'Trải Bài',
      library: 'Thư Viện 78 Lá',
      libraryShort: '78 Lá',
      history: 'Lịch Sử',
      signOut: 'Đăng xuất',
      newReading: 'Xem Mới',
    },
    footer: {
      left: 'Huyền Ấn Tarot · Rider-Waite-Smith 78 lá',
      right: 'Lịch sử được lưu riêng tư theo tài khoản Google của bạn',
    },
    errorBoundary: {
      title: 'Có gián đoạn xảy ra',
      fallback: 'Đã xảy ra lỗi không mong muốn.',
      reload: 'Tải lại trang',
    },
    auth: {
      kicker: 'Rider-Waite-Smith · 78 Lá Bài',
      title: 'Huyền Ấn Tarot',
      description:
        'Bốc ba lá bài thật từ bộ bài của bạn, nhập lại theo đúng thứ tự và hướng đã lật. Hệ thống sẽ kết nối biểu tượng cổ điển với câu hỏi cùng thông tin cá nhân để viết lời giải sâu sắc và tạo tấm thẻ Oracle dọc 9:16 mang tranh nghệ thuật riêng để tải về.',
      highlights: ['Đủ 78 lá chuẩn RWS', 'Lật bài 3D mượt mà', 'Thẻ Oracle 9:16 PNG'],
      signIn: 'Đăng nhập bằng Google',
      signingIn: 'Đang kết nối Google…',
      privacyNote: 'Lịch sử xem bài và hồ sơ cá nhân được lưu riêng tư theo tài khoản Google của bạn.',
      altAltar: 'Bàn trải nhung đen thêu vàng kim',
      altCardBack: 'Mặt sau lá bài Tarot vàng kim',
      errClosed: 'Bạn đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.',
      errDomain: 'Tên miền hiện tại chưa được cấp phép đăng nhập Google trên Firebase.',
      errGeneric: 'Đăng nhập Google không thành công. Vui lòng thử lại.',
      defaultUserName: 'Người tìm đường',
    },
    suits: {
      all: 'Tất cả',
      major: 'Ẩn chính',
      wands: 'Gậy',
      cups: 'Cốc',
      swords: 'Kiếm',
      pentacles: 'Tiền',
    },
    suitLabels: {
      major: 'Ẩn chính',
      wands: 'Gậy',
      cups: 'Cốc',
      swords: 'Kiếm',
      pentacles: 'Tiền',
    },
    suitTabsCount: {
      all: 'Tất cả (78)',
      major: 'Ẩn chính (22)',
      wands: 'Gậy (14)',
      cups: 'Cốc (14)',
      swords: 'Kiếm (14)',
      pentacles: 'Tiền (14)',
    },
    orientation: {
      upright: 'Xuôi',
      reversed: 'Ngược',
      uprightShort: 'Xuôi',
      reversedShort: 'Ngược',
      uprightLabel: 'Chiều Xuôi',
      reversedLabel: 'Chiều Ngược',
      uprightFull: 'Xuôi (Upright)',
      reversedFull: 'Ngược',
      viewUpright: 'Xem chiều Xuôi',
      viewReversed: 'Chiều Ngược',
      cardUpright: 'Lá Xuôi',
      cardReversed: 'Lá Ngược',
    },
    marital: {
      'Độc thân': 'Độc thân',
      'Đang tìm hiểu': 'Đang tìm hiểu',
      'Đang hẹn hò': 'Đang hẹn hò',
      'Đã kết hôn': 'Đã kết hôn',
      'Ly thân / Đã ly hôn': 'Ly thân / Đã ly hôn',
      'Phức tạp': 'Phức tạp',
    },
    steps: {
      step1: '01. Bố cục & Hồ sơ',
      step2: '02. Nhập 3 lá bài',
      step3: '03. Lật bài & Giải nghĩa',
    },
    step1: {
      title: 'Thiết lập phiên trải bài',
      subtitle:
        'Chọn bố cục giải nghĩa cho ba lá bài bạn chuẩn bị bốc ở ngoài, sau đó chia sẻ câu hỏi cùng vài thông tin cá nhân để lời giải chạm đúng hoàn cảnh của bạn.',
      spreadHeading: 'Chọn kiểu trải bài 3 lá',
      profileHeading: 'Câu hỏi & Thông tin người hỏi',
      questionLabel: 'Câu hỏi trọng tâm',
      questionPlaceholder:
        'Ví dụ: Trong 6 tháng tới công việc của mình sẽ chuyển biến ra sao, và mình nên tập trung vào điều gì?',
      nameLabel: 'Họ tên hoặc tên thường gọi',
      namePlaceholder: 'Nguyễn Minh Anh',
      dobLabel: 'Ngày sinh',
      zodiacPrefix: 'Cung',
      lifePathPrefix: 'Số chủ đạo',
      jobLabel: 'Công việc hiện tại',
      jobPlaceholder: 'Thiết kế đồ họa, kinh doanh…',
      maritalLabel: 'Tình trạng hôn nhân',
      continueBtn: 'Tiếp tục điền 3 lá bài',
      errMissingQuestion: 'Vui lòng nhập câu hỏi trọng tâm trước khi chuyển sang bước điền bài.',
      errMissingName: 'Vui lòng nhập tên của bạn để lời giải mang dấu ấn cá nhân.',
    },
    step2: {
      title: 'Điền 3 lá bạn đã bốc',
      subtitle:
        'Hãy giữ đúng thứ tự từ trái sang phải như khi bạn lật bài ngoài đời. Chạm vào từng ô để chọn trong đủ 78 lá Rider-Waite-Smith và chỉnh chiều Xuôi / Ngược.',
      editProfile: 'Sửa thông tin',
      questionRecap: (name) => `Câu hỏi của ${name}: `,
      cardSlotKicker: (num, label) => `Lá 0${num} · ${label}`,
      chooseSlot: (num) => `Chọn lá thứ ${num}`,
      fromDeckHint: 'Từ 78 lá chuẩn RWS',
      changeCard: 'Đổi lá',
      removeCard: 'Gỡ',
      selectedCount: (count) => `Đã chọn ${count}/3 lá bài`,
      analyzeBtn: 'Lật bài & Giải nghĩa',
      errIncomplete: 'Vui lòng điền đủ đúng 3 lá bài theo thứ tự bạn đã lật.',
      altAltar: 'Bàn trải nhung đen',
    },
    step3: {
      defaultTitle: 'Khởi mở thông điệp 3 lá',
      flipAgain: 'Lật lại',
      createOracleBtn: 'Tạo thẻ Oracle 9:16',
      seeOriginalMeaning: 'Xem nghĩa gốc RWS',
      analyzingTitle: 'Đang luận giải kết nối ba lá bài…',
      analyzingDesc: (dobText) =>
        `Đối chiếu biểu tượng Rider-Waite-Smith với câu hỏi, công việc và năng lượng ngày sinh ${dobText}.`,
      yourBirthDate: 'của bạn',
      errorHeading: 'Chưa thể hoàn tất luận giải',
      retry: 'Thử lại',
      backToCards: 'Quay lại chọn bài',
      errReadFallback: 'Không thể hoàn tất luận giải AI. Vui lòng thử lại.',
      errCallFallback: 'Có lỗi xảy ra khi gọi AI luận giải.',
      coreAnswerLabel: 'Câu trả lời cốt lõi',
      individualHeading: 'Giải nghĩa từng lá bài theo thứ tự',
      lookupSymbolism: 'Tra cứu biểu tượng gốc',
      synthesisHeading: 'Mạch kết nối năng lượng',
      adviceHeading: 'Gợi ý hành động',
      saveShareKicker: 'Lưu giữ & Chia sẻ',
      oracleCtaTitle: (title) => `Thẻ Oracle 9:16 — ${title}`,
      oracleCtaBtn: 'Tạo & Tải Thẻ 9:16',
      altAltar: 'Bàn trải nhung đen',
      altCardBack: 'Mặt sau lá bài Tarot Huyền Ấn',
      touchToFlip: 'Chạm để lật',
      ariaCardFlipped: (pos, name, dir) => `${pos ? `${pos}: ` : ''}${name} (${dir}). Nhấn để xem giải nghĩa.`,
      ariaCardHidden: (pos) => `Lá bài úp${pos ? ` vị trí ${pos}` : ''}. Nhấn để lật.`,
      translatingNotice: 'Đang chuyển ngữ bài luận sang tiếng Việt…',
      translateErrFallback: 'Chưa thể chuyển ngữ bài luận lúc này. Đang hiển thị bản gốc.',
      retryTranslate: 'Thử dịch lại',
    },
    picker: {
      kicker: (num, label) => `Lá thứ ${num} · ${label}`,
      title: 'Chọn lá bài bạn đã bốc ngoài đời',
      closeAria: 'Đóng bảng chọn bài',
      dialogAria: (num) => `Chọn lá bài thứ ${num}`,
      searchPlaceholder: 'Tìm theo tên tiếng Anh, số hoặc từ khóa (VD: The Fool, Ten of Cups, VIII…)',
      emptyResult: (query) => `Không tìm thấy lá bài phù hợp với từ khóa “${query}”.`,
      usedInSlot: (num) => `Đã chọn ở Lá ${num}`,
      selectedNow: 'Đang chọn',
    },
    drawer: {
      dialogAria: (name) => `Chi tiết lá bài ${name}`,
      kicker: (suit, roman) => `${suit} · Lá số ${roman}`,
      closeAria: 'Đóng ngăn giải nghĩa',
      elementLabel: 'Nguyên tố',
      keywordsHeading: 'Từ khóa trọng tâm',
      symbolismHeading: 'Biểu tượng Rider-Waite-Smith',
      generalHeading: (dir) => `Ý nghĩa tổng quan (${dir})`,
      careerHeading: 'Công việc & Tài chính',
      loveHeading: 'Tình cảm & Quan hệ',
      adviceHeading: 'Lời khuyên từ lá bài',
    },
    library: {
      kicker: 'Bộ Rider-Waite-Smith · Đủ 78 Lá',
      title: 'Thư Viện Giải Nghĩa',
      subtitle:
        'Tra cứu biểu tượng gốc, nguyên tố, từ khóa và ý nghĩa chi tiết theo hai chiều Xuôi / Ngược cho từng lá bài trong bộ Tarot kinh điển Rider-Waite-Smith.',
      searchPlaceholder: 'Tìm lá bài theo tên tiếng Anh, từ khóa hoặc số thứ tự…',
      emptyResult: (query) => `Không tìm thấy lá bài nào khớp với “${query}”.`,
    },
    history: {
      kicker: (count) => `Lưu theo tài khoản Google · ${count} lượt xem`,
      title: 'Lịch Sử Trải Bài',
      subtitle:
        'Mở lại bất kỳ phiên xem Tarot nào trước đây để đọc lại luận giải chi tiết hoặc tạo lại tấm thẻ Oracle dọc 9:16.',
      loading: 'Đang tải lịch sử từ tài khoản của bạn…',
      loadError: 'Không thể tải lịch sử từ cơ sở dữ liệu lúc này.',
      emptyTitle: 'Chưa có lượt trải bài nào',
      emptyDesc:
        'Bốc ba lá bài thật ở ngoài rồi điền vào bàn trải để lưu giữ hành trình chiêm nghiệm đầu tiên của bạn.',
      startBtn: 'Bắt đầu trải bài',
      viewAgain: 'Xem lại',
      card916: 'Thẻ 9:16',
      deleting: 'Đang xóa…',
      confirmDelete: 'Xác nhận',
      cancel: 'Hủy',
      deleteAria: 'Xóa lượt xem này',
    },
    oracle: {
      dialogAria: 'Tạo và tải thẻ Oracle 9:16',
      closeAria: 'Đóng khung thẻ Oracle',
      canvasAria: 'Xem trước thẻ Oracle 9:16',
      generatingArt: 'AI đang khắc tranh huyền bí 9:16…',
      renderingText: 'Đang ghép chữ tiếng Việt…',
      kicker: 'Thẻ Oracle 9:16 · 1080 × 1920 px',
      descAi: 'Tranh nền huyền bí đã được AI vẽ riêng theo đúng năng lượng 3 lá bài bạn đã rút.',
      descDefault:
        'Hiện đang hiển thị nền thiên văn mặc định. Nhấn nút bên dưới để AI vẽ một bức tranh nền độc bản theo 3 lá bài của bạn.',
      toneLabel: 'Sắc độ nền phủ',
      toneDark: 'Tối Sâu',
      toneWarm: 'Ấm Ánh Kim',
      messagePreviewLabel: 'Thông điệp in trên thẻ',
      regenerateBtn: 'Vẽ Tranh Nền Khác',
      generateBtn: 'Tạo Tranh Nền AI',
      downloadBtn: 'Tải Thẻ PNG',
      errArtFallback: 'Không thể tạo tranh nền AI. Vui lòng thử lại.',
      errArtInvalid: 'Máy chủ không trả về hình ảnh hợp lệ.',
      errArtCall: 'Lỗi khi gọi AI vẽ tranh nền.',
      canvasCardFallback: (num) => `Lá ${num}`,
      canvasFooter: 'Rider-Waite-Smith  ·  Huyền Ấn Tarot',
      translatingCard: 'Đang chuyển ngữ nội dung thẻ sang tiếng Việt…',
      retryTranslate: 'Thử dịch lại',
      retryArt: 'Thử vẽ lại tranh',
      editionLabel: (palette, frame, artStyle) => `Ấn bản độc bản · ${palette} · ${frame} · ${artStyle}`,
      lockedNote: 'Mỗi lượt trải bài chỉ phát hành duy nhất 1 tấm thẻ cố định với tông màu, hình thái khung, chất liệu minh họa và chòm sao riêng.',
      frames: {
        arch: 'Vòm',
        celestial: 'Thiên cầu',
        diamond: 'Đá quý',
        botanical: 'Cổ điển',
        monolith: 'Bia đá',
        medallion: 'Ấn tròn',
        sunburst: 'Hào quang',
      },
      palettes: {
        alabaster: 'Trắng ngà',
        champagne: 'Kem vàng',
        rosequartz: 'Hồng phấn',
        skymist: 'Xanh thiên thanh',
        crimson: 'Đỏ chu sa',
        terracotta: 'Cam đất nung',
        sovereignGold: 'Vàng hoàng kim',
        emerald: 'Xanh ngọc lục',
        midnight: 'Xanh lam đêm',
        teal: 'Xanh ngọc bích',
        amethyst: 'Tím thạch anh',
        obsidian: 'Hắc diện thạch',
      },
      artStyles: {
        engraving: 'Khắc gỗ',
        stainedGlass: 'Kính màu',
        watercolor: 'Thủy mặc',
        artNouveau: 'Art Nouveau',
        oilFresco: 'Sơn dầu',
      },
    },
  },
  en: {
    docTitle: 'Huyền Ấn Tarot — 78-Card Rider-Waite-Smith Reading',
    brandWordmark: 'Huyền Ấn',
    brandFull: 'Huyền Ấn Tarot',
    loadingApp: 'Opening the Huyền Ấn sanctuary…',
    nav: {
      reading: 'Reading',
      library: '78-Card Library',
      libraryShort: 'Library',
      history: 'History',
      signOut: 'Sign Out',
      newReading: 'New Reading',
    },
    footer: {
      left: 'Huyền Ấn Tarot · Rider-Waite-Smith 78 Cards',
      right: 'Your reading history is saved privately to your Google account',
    },
    errorBoundary: {
      title: 'Something interrupted the session',
      fallback: 'An unexpected error occurred.',
      reload: 'Reload Page',
    },
    auth: {
      kicker: 'Rider-Waite-Smith · 78 Cards',
      title: 'Huyền Ấn Tarot',
      description:
        'Draw three physical cards from your own deck, record them in exact flipped order and orientation. The system weaves classical symbolism with your question and personal details to compose a rich reading and a downloadable 9:16 Oracle Card with bespoke artwork.',
      highlights: ['Full 78 RWS cards', 'Smooth 3D card flip', '9:16 Oracle PNG'],
      signIn: 'Continue with Google',
      signingIn: 'Connecting to Google…',
      privacyNote: 'Your reading history and profile preferences are stored privately under your Google account.',
      altAltar: 'Obsidian velvet altar cloth with antique gold embroidery',
      altCardBack: 'Antique gold tarot card back engraving',
      errClosed: 'You closed the Google sign-in window before completing sign-in.',
      errDomain: 'This domain is not yet authorized for Google Sign-In in Firebase.',
      errGeneric: 'Google sign-in failed. Please try again.',
      defaultUserName: 'Seeker',
    },
    suits: {
      all: 'All',
      major: 'Major Arcana',
      wands: 'Wands',
      cups: 'Cups',
      swords: 'Swords',
      pentacles: 'Pentacles',
    },
    suitLabels: {
      major: 'Major Arcana',
      wands: 'Wands',
      cups: 'Cups',
      swords: 'Swords',
      pentacles: 'Pentacles',
    },
    suitTabsCount: {
      all: 'All (78)',
      major: 'Major Arcana (22)',
      wands: 'Wands (14)',
      cups: 'Cups (14)',
      swords: 'Swords (14)',
      pentacles: 'Pentacles (14)',
    },
    orientation: {
      upright: 'Upright',
      reversed: 'Reversed',
      uprightShort: 'Upright',
      reversedShort: 'Reversed',
      uprightLabel: 'Upright',
      reversedLabel: 'Reversed',
      uprightFull: 'Upright',
      reversedFull: 'Reversed',
      viewUpright: 'Upright',
      viewReversed: 'Reversed',
      cardUpright: 'Upright',
      cardReversed: 'Reversed',
    },
    marital: {
      'Độc thân': 'Single',
      'Đang tìm hiểu': 'Talking / Exploring',
      'Đang hẹn hò': 'Dating',
      'Đã kết hôn': 'Married',
      'Ly thân / Đã ly hôn': 'Separated / Divorced',
      'Phức tạp': 'It’s complicated',
    },
    steps: {
      step1: '01. Spread & Profile',
      step2: '02. Enter 3 Cards',
      step3: '03. Reveal & Reading',
    },
    step1: {
      title: 'Prepare your reading',
      subtitle:
        'Choose a three-card spread for the cards you are about to draw physically, then share your question and background so the interpretation speaks directly to your situation.',
      spreadHeading: 'Select a 3-card spread',
      profileHeading: 'Question & Seeker Details',
      questionLabel: 'Core question',
      questionPlaceholder:
        'Example: How is my career likely to evolve over the next 6 months, and where should I focus my energy?',
      nameLabel: 'Full name or preferred name',
      namePlaceholder: 'Alex Nguyen',
      dobLabel: 'Date of birth',
      zodiacPrefix: 'Zodiac',
      lifePathPrefix: 'Life Path',
      jobLabel: 'Current occupation',
      jobPlaceholder: 'Designer, founder, student…',
      maritalLabel: 'Relationship status',
      continueBtn: 'Continue to 3 Cards',
      errMissingQuestion: 'Please enter your core question before moving to card entry.',
      errMissingName: 'Please enter your name so the reading can be personalized.',
    },
    step2: {
      title: 'Enter the 3 cards you drew',
      subtitle:
        'Keep the exact left-to-right order in which you turned your physical cards. Tap each slot to choose from all 78 Rider-Waite-Smith cards and set Upright or Reversed orientation.',
      editProfile: 'Edit details',
      questionRecap: (name) => `${name}’s question: `,
      cardSlotKicker: (num, label) => `Card 0${num} · ${label}`,
      chooseSlot: (num) => `Select card ${num}`,
      fromDeckHint: 'From 78 RWS cards',
      changeCard: 'Change',
      removeCard: 'Remove',
      selectedCount: (count) => `Selected ${count}/3 cards`,
      analyzeBtn: 'Flip & Interpret',
      errIncomplete: 'Please place all 3 cards in the exact order you drew them.',
      altAltar: 'Obsidian velvet altar table',
    },
    step3: {
      defaultTitle: 'Unveiling the three-card message',
      flipAgain: 'Flip Again',
      createOracleBtn: 'Create 9:16 Oracle Card',
      seeOriginalMeaning: 'View RWS meaning',
      analyzingTitle: 'Weaving the three cards together…',
      analyzingDesc: (dobText) =>
        `Comparing Rider-Waite-Smith symbolism with your question, occupation, and birth date energy (${dobText}).`,
      yourBirthDate: 'your profile',
      errorHeading: 'Unable to complete reading',
      retry: 'Try Again',
      backToCards: 'Back to cards',
      errReadFallback: 'Could not generate the AI reading. Please try again.',
      errCallFallback: 'An error occurred while requesting the AI reading.',
      coreAnswerLabel: 'Core Answer',
      individualHeading: 'Card-by-Card Interpretation',
      lookupSymbolism: 'View classic symbolism',
      synthesisHeading: 'Energetic Synthesis',
      adviceHeading: 'Guided Actions',
      saveShareKicker: 'Keep & Share',
      oracleCtaTitle: (title) => `9:16 Oracle Card — ${title}`,
      oracleCtaBtn: 'Create & Download 9:16',
      altAltar: 'Obsidian velvet altar table',
      altCardBack: 'Huyền Ấn Tarot card back',
      touchToFlip: 'Tap to flip',
      ariaCardFlipped: (pos, name, dir) => `${pos ? `${pos}: ` : ''}${name} (${dir}). Click to read meaning.`,
      ariaCardHidden: (pos) => `Face-down card${pos ? ` at ${pos}` : ''}. Click to flip.`,
      translatingNotice: 'Translating this reading into English…',
      translateErrFallback: 'Unable to translate this reading right now. Showing original text.',
      retryTranslate: 'Retry translation',
    },
    picker: {
      kicker: (num, label) => `Card ${num} · ${label}`,
      title: 'Choose the card you drew physically',
      closeAria: 'Close card picker',
      dialogAria: (num) => `Select card ${num}`,
      searchPlaceholder: 'Search by English name, number, or keyword (e.g. The Fool, Ten of Cups, VIII…)',
      emptyResult: (query) => `No card matches “${query}”.`,
      usedInSlot: (num) => `Placed in Card ${num}`,
      selectedNow: 'Selected',
    },
    drawer: {
      dialogAria: (name) => `Card meaning for ${name}`,
      kicker: (suit, roman) => `${suit} · Card ${roman}`,
      closeAria: 'Close meaning drawer',
      elementLabel: 'Element',
      keywordsHeading: 'Core Keywords',
      symbolismHeading: 'Rider-Waite-Smith Symbolism',
      generalHeading: (dir) => `General Meaning (${dir})`,
      careerHeading: 'Career & Finances',
      loveHeading: 'Love & Relationships',
      adviceHeading: 'Card Guidance',
    },
    library: {
      kicker: 'Rider-Waite-Smith Deck · All 78 Cards',
      title: 'Tarot Meaning Library',
      subtitle:
        'Explore classic symbolism, elements, keywords, and detailed Upright and Reversed meanings for every card in the Rider-Waite-Smith deck.',
      searchPlaceholder: 'Search by English card name, keyword, or number…',
      emptyResult: (query) => `No card matches “${query}”.`,
    },
    history: {
      kicker: (count) => `Saved to Google account · ${count} ${count === 1 ? 'reading' : 'readings'}`,
      title: 'Reading History',
      subtitle:
        'Reopen any past tarot session to revisit the full interpretation or recreate its vertical 9:16 Oracle Card.',
      loading: 'Loading history from your account…',
      loadError: 'Unable to load reading history right now.',
      emptyTitle: 'No readings yet',
      emptyDesc:
        'Draw three physical cards and enter them on the table to save your first reading.',
      startBtn: 'Start a Reading',
      viewAgain: 'Reopen',
      card916: '9:16 Card',
      deleting: 'Deleting…',
      confirmDelete: 'Confirm',
      cancel: 'Cancel',
      deleteAria: 'Delete this reading',
    },
    oracle: {
      dialogAria: 'Create and download 9:16 Oracle Card',
      closeAria: 'Close Oracle Card studio',
      canvasAria: '9:16 Oracle Card preview',
      generatingArt: 'Painting mystical 9:16 artwork…',
      renderingText: 'Typesetting card overlay…',
      kicker: '9:16 Oracle Card · 1080 × 1920 px',
      descAi: 'This mystical artwork was generated uniquely from the energy of your three drawn cards.',
      descDefault:
        'Showing the default celestial engraving. Click below to have AI paint a bespoke backdrop inspired by your three cards.',
      toneLabel: 'Background tone',
      toneDark: 'Deep Obsidian',
      toneWarm: 'Warm Gilded',
      messagePreviewLabel: 'Oracle message on card',
      regenerateBtn: 'Generate New Art',
      generateBtn: 'Generate AI Art',
      downloadBtn: 'Download PNG',
      errArtFallback: 'Unable to generate AI artwork. Please try again.',
      errArtInvalid: 'The server did not return a valid image.',
      errArtCall: 'Error requesting AI artwork.',
      canvasCardFallback: (num) => `Card ${num}`,
      canvasFooter: 'Rider-Waite-Smith  ·  Huyền Ấn Tarot',
      translatingCard: 'Translating card text into English…',
      retryTranslate: 'Retry translation',
      retryArt: 'Retry artwork',
      editionLabel: (palette, frame, artStyle) => `Unique edition · ${palette} · ${frame} · ${artStyle}`,
      lockedNote: 'Each reading issues a single fixed card with its own unique palette, frame silhouette, art style, and seeded constellation.',
      frames: {
        arch: 'Arch',
        celestial: 'Astrolabe',
        diamond: 'Prism',
        botanical: 'Botanical',
        monolith: 'Monolith',
        medallion: 'Medallion',
        sunburst: 'Sunburst',
      },
      palettes: {
        alabaster: 'Alabaster White',
        champagne: 'Champagne Cream',
        rosequartz: 'Rose Quartz',
        skymist: 'Celestial Mist',
        crimson: 'Imperial Red',
        terracotta: 'Terracotta Sun',
        sovereignGold: 'Sovereign Gold',
        emerald: 'Forest Emerald',
        midnight: 'Midnight Lapis',
        teal: 'Teal Jade',
        amethyst: 'Royal Amethyst',
        obsidian: 'Obsidian Gold',
      },
      artStyles: {
        engraving: 'Woodcut',
        stainedGlass: 'Stained Glass',
        watercolor: 'Watercolor',
        artNouveau: 'Art Nouveau',
        oilFresco: 'Oil Fresco',
      },
    },
  },
};

export function hasVietnameseDiacritics(text: string): boolean {
  return /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(text);
}
