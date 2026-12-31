/* =========================================================
 * Vietnamese Grade-1 Readiness Curriculum & Creative Data
 * (Expanded bank: 58 syllable puzzles, 14 readings, 6 stories, 10 facts)
 * ========================================================= */
const AppData = {
  // Avatars cho hồ sơ bé
  avatars: ['👑', '🧚', '🐱', '🐰', '🦄', '🦋', '🌸', '🚀', '🐼', '🐥', '🐻', '🌈'],

  // 29 chữ cái tiếng Việt chuẩn
  alphabet: [
    { ch: 'a', up: 'A', sound: 'a', type: 'vowel', word: 'quả táo', emoji: '🍎', tip: 'Tròn xoe như quả táo chín đỏ' },
    { ch: 'ă', up: 'Ă', sound: 'á', type: 'vowel', word: 'mặt trăng', emoji: '🌙', tip: 'Có chiếc mũ trăng khuyết trên đầu' },
    { ch: 'â', up: 'Â', sound: 'ớ', type: 'vowel', word: 'cái cân', emoji: '⚖️', tip: 'Có chiếc nón nhỏ xinh xắn' },
    { ch: 'b', up: 'B', sound: 'bờ', type: 'consonant', word: 'bông hoa', emoji: '🌸', tip: 'Bụng tròn bên phải giống bạn ong' },
    { ch: 'c', up: 'C', sound: 'cờ', type: 'consonant', word: 'con cá', emoji: '🐟', tip: 'Cong cong như chiếc cầu vồng nhỏ' },
    { ch: 'd', up: 'D', sound: 'dờ', type: 'consonant', word: 'quả dâu', emoji: '🍓', tip: 'Bụng tròn bên trái rất dễ thương' },
    { ch: 'đ', up: 'Đ', sound: 'đờ', type: 'consonant', word: 'đám mây', emoji: '☁️', tip: 'Giống chữ d nhưng thêm nét ngang' },
    { ch: 'e', up: 'E', sound: 'e', type: 'vowel', word: 'em bé', emoji: '👶', tip: 'Nở nụ cười tươi xinh' },
    { ch: 'ê', up: 'Ê', sound: 'ê', type: 'vowel', word: 'chú ếch', emoji: '🐸', tip: 'Chữ e đội thêm chiếc mũ lá' },
    { ch: 'g', up: 'G', sound: 'gờ', type: 'consonant', word: 'con gà', emoji: '🐓', tip: 'Có chiếc đuôi cong xuống dưới' },
    { ch: 'h', up: 'H', sound: 'hờ', type: 'consonant', word: 'hành tinh', emoji: '🪐', tip: 'Giống chiếc ghế cao xinh xắn' },
    { ch: 'i', up: 'I', sound: 'i', type: 'vowel', word: 'viên bi', emoji: '🔮', tip: 'Cao gầy có dấu chấm nhỏ trên đầu' },
    { ch: 'k', up: 'K', sound: 'ca', type: 'consonant', word: 'kẹo ngọt', emoji: '🍬', tip: 'Giang hai tay chào bạn mới' },
    { ch: 'l', up: 'L', sound: 'lờ', type: 'consonant', word: 'lâu đài', emoji: '🏰', tip: 'Đứng thẳng cao như cây nến' },
    { ch: 'm', up: 'M', sound: 'mờ', type: 'consonant', word: 'mặt trời', emoji: '☀️', tip: 'Có hai ngọn núi liền nhau' },
    { ch: 'n', up: 'N', sound: 'nờ', type: 'consonant', word: 'ngôi sao', emoji: '⭐', tip: 'Có một cánh cổng vòm tròn' },
    { ch: 'o', up: 'O', sound: 'o', type: 'vowel', word: 'con ong', emoji: '🐝', tip: 'O tròn như quả trứng gà' },
    { ch: 'ô', up: 'Ô', sound: 'ô', type: 'vowel', word: 'cái ô', emoji: '☂️', tip: 'Chữ o đội chiếc nón che mưa' },
    { ch: 'ơ', up: 'Ơ', sound: 'ơ', type: 'vowel', word: 'lá cờ', emoji: '🚩', tip: 'Chữ o mọc thêm chiếc râu xinh' },
    { ch: 'p', up: 'P', sound: 'pờ', type: 'consonant', word: 'pháo hoa', emoji: '🎆', tip: 'Có chiếc chân dài bên trái' },
    { ch: 'q', up: 'Q', sound: 'cu', type: 'consonant', word: 'quả quýt', emoji: '🍊', tip: 'Chữ q hay đi cùng bạn u nhé' },
    { ch: 'r', up: 'R', sound: 'rờ', type: 'consonant', word: 'con rùa', emoji: '🐢', tip: 'Vươn cành lá nhỏ sang phải' },
    { ch: 's', up: 'S', sound: 'sờ', type: 'consonant', word: 'sư tử', emoji: '🦁', tip: 'Uốn lượn như chú sâu nhỏ' },
    { ch: 't', up: 'T', sound: 'tờ', type: 'consonant', word: 'tên lửa', emoji: '🚀', tip: 'Đội thanh ngang nhỏ bay lên trời' },
    { ch: 'u', up: 'U', sound: 'u', type: 'vowel', word: 'bông cúc', emoji: '🌼', tip: 'Giống chiếc cốc nhỏ xinh' },
    { ch: 'ư', up: 'Ư', sound: 'ư', type: 'vowel', word: 'thư tình', emoji: '💌', tip: 'Chữ u thêm chiếc râu xinh' },
    { ch: 'v', up: 'V', sound: 'vờ', type: 'consonant', word: 'vũ trụ', emoji: '🌌', tip: 'Mở rộng đôi cánh chim bay' },
    { ch: 'x', up: 'X', sound: 'xờ', type: 'consonant', word: 'xe đạp', emoji: '🚲', tip: 'Hai nét chéo nhau thật vui' },
    { ch: 'y', up: 'Y', sound: 'y', type: 'vowel', word: 'y tá', emoji: '🩺', tip: 'Có chiếc đuôi dài uốn lượn' }
  ],

  // Dấu thanh & bảng áp dụng dấu cho nguyên âm đơn
  tones: [
    { id: 'ngang', label: 'Không dấu', mark: '—' },
    { id: 'huyen', label: 'Huyền', mark: '`' },
    { id: 'sac', label: 'Sắc', mark: '´' },
    { id: 'hoi', label: 'Hỏi', mark: '̉' },
    { id: 'nga', label: 'Ngã', mark: '˜' },
    { id: 'nang', label: 'Nặng', mark: '.' }
  ],

  toneMap: {
    a: { ngang: 'a', huyen: 'à', sac: 'á', hoi: 'ả', nga: 'ã', nang: 'ạ' },
    e: { ngang: 'e', huyen: 'è', sac: 'é', hoi: 'ẻ', nga: 'ẽ', nang: 'ẹ' },
    ê: { ngang: 'ê', huyen: 'ề', sac: 'ế', hoi: 'ể', nga: 'ễ', nang: 'ệ' },
    i: { ngang: 'i', huyen: 'ì', sac: 'í', hoi: 'ỉ', nga: 'ĩ', nang: 'ị' },
    o: { ngang: 'o', huyen: 'ò', sac: 'ó', hoi: 'ỏ', nga: 'õ', nang: 'ọ' },
    ô: { ngang: 'ô', huyen: 'ồ', sac: 'ố', hoi: 'ổ', nga: 'ỗ', nang: 'ộ' },
    ơ: { ngang: 'ơ', huyen: 'ờ', sac: 'ớ', hoi: 'ở', nga: 'ỡ', nang: 'ợ' },
    u: { ngang: 'u', huyen: 'ù', sac: 'ú', hoi: 'ủ', nga: 'ũ', nang: 'ụ' },
    ư: { ngang: 'ư', huyen: 'ừ', sac: 'ứ', hoi: 'ử', nga: 'ữ', nang: 'ự' },
    y: { ngang: 'y', huyen: 'ỳ', sac: 'ý', hoi: 'ỷ', nga: 'ỹ', nang: 'ỵ' }
  },

  // 58 từ đơn chuẩn cho trò chơi Ghép Vần & Dấu Thanh
  syllablePuzzles: [
    { key: 'ca_sac', target: 'cá', onset: 'c', vowel: 'a', tone: 'sac', emoji: '🐟', clue: 'Con bơi dưới nước' },
    { key: 'ca_huyen', target: 'cà', onset: 'c', vowel: 'a', tone: 'huyen', emoji: '🍆', clue: 'Quả tím nấu ăn' },
    { key: 'ba_huyen', target: 'bà', onset: 'b', vowel: 'a', tone: 'huyen', emoji: '👵', clue: 'Người yêu cháu lắm' },
    { key: 'ba_ngang', target: 'ba', onset: 'b', vowel: 'a', tone: 'ngang', emoji: '3️⃣', clue: 'Số đứng sau số hai' },
    { key: 'ga_huyen', target: 'gà', onset: 'g', vowel: 'a', tone: 'huyen', emoji: '🐓', clue: 'Gáy ò ó o mỗi sáng' },
    { key: 'la_sac', target: 'lá', onset: 'l', vowel: 'a', tone: 'sac', emoji: '🍃', clue: 'Màu xanh trên cành cây' },
    { key: 'na_ngang', target: 'na', onset: 'n', vowel: 'a', tone: 'ngang', emoji: '🍈', clue: 'Quả ngọt có nhiều mắt' },
    { key: 'da_sac', target: 'đá', onset: 'đ', vowel: 'a', tone: 'sac', emoji: '🧊', clue: 'Viên lạnh trong cốc nước' },
    { key: 'nha_huyen', target: 'nhà', onset: 'nh', vowel: 'a', tone: 'huyen', emoji: '🏠', clue: 'Nơi gia đình sum vầy' },
    { key: 'cha_ngang', target: 'cha', onset: 'ch', vowel: 'a', tone: 'ngang', emoji: '👨', clue: 'Người bố thân yêu' },
    { key: 'pha_huyen', target: 'phà', onset: 'ph', vowel: 'a', tone: 'huyen', emoji: '⛴️', clue: 'Chở xe qua sông lớn' },
    { key: 'ta_sac', target: 'tá', onset: 't', vowel: 'a', tone: 'sac', emoji: '🩺', clue: 'Cô y tá chăm sóc bệnh nhân' },
    { key: 'ma_ngang', target: 'ma', onset: 'm', vowel: 'a', tone: 'ngang', emoji: '👻', clue: 'Bạn ma vui nhộn hóa trang' },

    { key: 'me_nang', target: 'mẹ', onset: 'm', vowel: 'e', tone: 'nang', emoji: '👩', clue: 'Người sinh ra bé' },
    { key: 'be_sac', target: 'bé', onset: 'b', vowel: 'e', tone: 'sac', emoji: '👧', clue: 'Công chúa nhỏ đáng yêu' },
    { key: 'xe_ngang', target: 'xe', onset: 'x', vowel: 'e', tone: 'ngang', emoji: '🚗', clue: 'Chạy bon bon trên đường' },
    { key: 've_sac', target: 'vé', onset: 'v', vowel: 'e', tone: 'sac', emoji: '🎫', clue: 'Dùng khi vào rạp xem phim' },
    { key: 've_nga', target: 'vẽ', onset: 'v', vowel: 'e', tone: 'nga', emoji: '🎨', clue: 'Dùng bút màu tạo tranh đẹp' },
    { key: 'se_hoi', target: 'sẻ', onset: 's', vowel: 'e', tone: 'hoi', emoji: '🐦', clue: 'Chú chim nhỏ hót líu lo' },
    { key: 'tre_ngang', target: 'tre', onset: 'tr', vowel: 'e', tone: 'ngang', emoji: '🎋', clue: 'Cây xanh cao làm bóng mát' },
    { key: 'me_ngang', target: 'me', onset: 'm', vowel: 'e', tone: 'ngang', emoji: '🌿', clue: 'Quả chua nấu canh ngon' },
    { key: 'he_ngang', target: 'he', onset: 'h', vowel: 'e', tone: 'ngang', emoji: '🌞', clue: 'Mùa nắng rực rỡ được nghỉ' },

    { key: 'le_ngang', target: 'lê', onset: 'l', vowel: 'ê', tone: 'ngang', emoji: '🍐', clue: 'Quả ngọt mát mùa thu' },
    { key: 'be_ngang', target: 'bê', onset: 'b', vowel: 'ê', tone: 'ngang', emoji: '🐮', clue: 'Chú bò con đáng yêu' },
    { key: 'de_ngang', target: 'dê', onset: 'd', vowel: 'ê', tone: 'ngang', emoji: '🐐', clue: 'Kêu be be ăn lá cỏ' },
    { key: 'ghe_sac', target: 'ghế', onset: 'gh', vowel: 'ê', tone: 'sac', emoji: '🪑', clue: 'Đồ bé ngồi khi học bài' },
    { key: 'ke_hoi', target: 'kể', onset: 'k', vowel: 'ê', tone: 'hoi', emoji: '📖', clue: 'Ông bà kể chuyện cổ tích' },
    { key: 've_huyen', target: 'về', onset: 'v', vowel: 'ê', tone: 'huyen', emoji: '🏡', clue: 'Tan học bé trở về nhà' },
    { key: 'be_e_sac', target: 'bế', onset: 'b', vowel: 'ê', tone: 'sac', emoji: '🤱', clue: 'Mẹ ôm em bé trên tay' },
    { key: 'nghe_nang', target: 'nghệ', onset: 'ngh', vowel: 'ê', tone: 'nang', emoji: '🧡', clue: 'Củ màu vàng thơm trong bếp' },

    { key: 'bi_sac', target: 'bí', onset: 'b', vowel: 'i', tone: 'sac', emoji: '🎃', clue: 'Quả biến thành xe công chúa' },
    { key: 'bi_ngang', target: 'bi', onset: 'b', vowel: 'i', tone: 'ngang', emoji: '🔮', clue: 'Viên tròn lăn trên sân' },
    { key: 'di_ngang', target: 'đi', onset: 'đ', vowel: 'i', tone: 'ngang', emoji: '🚶‍♀️', clue: 'Bước chân đến trường vui' },
    { key: 'mi_huyen', target: 'mì', onset: 'm', vowel: 'i', tone: 'huyen', emoji: '🍜', clue: 'Món sợi nóng thơm ngon' },
    { key: 'vi_sac', target: 'ví', onset: 'v', vowel: 'i', tone: 'sac', emoji: '👛', clue: 'Đựng tiền và thẻ của mẹ' },
    { key: 'khi_hoi', target: 'khỉ', onset: 'kh', vowel: 'i', tone: 'hoi', emoji: '🐵', clue: 'Bạn nhỏ thích leo cây ăn chuối' },
    { key: 'di_huyen', target: 'dì', onset: 'd', vowel: 'i', tone: 'huyen', emoji: '👩', clue: 'Em gái của mẹ' },

    { key: 'co_hoi', target: 'cỏ', onset: 'c', vowel: 'o', tone: 'hoi', emoji: '🌿', clue: 'Xanh mướt trên đồi' },
    { key: 'co_huyen', target: 'cò', onset: 'c', vowel: 'o', tone: 'huyen', emoji: '🦢', clue: 'Con trắng bay qua cánh đồng' },
    { key: 'bo_huyen', target: 'bò', onset: 'b', vowel: 'o', tone: 'huyen', emoji: '🐄', clue: 'Cho bé sữa thơm mỗi ngày' },
    { key: 'tho_hoi', target: 'thỏ', onset: 'th', vowel: 'o', tone: 'hoi', emoji: '🐰', clue: 'Tai dài thích ăn cà rốt' },
    { key: 'cho_sac', target: 'chó', onset: 'ch', vowel: 'o', tone: 'sac', emoji: '🐶', clue: 'Bạn cún vẫy đuôi giữ nhà' },
    { key: 'do_hoi', target: 'đỏ', onset: 'đ', vowel: 'o', tone: 'hoi', emoji: '❤️', clue: 'Màu của quả táo và trái tim' },
    { key: 'gio_sac', target: 'gió', onset: 'gi', vowel: 'o', tone: 'sac', emoji: '🌬️', clue: 'Thổi mát làm bay diều' },
    { key: 'lo_nang', target: 'lọ', onset: 'l', vowel: 'o', tone: 'nang', emoji: '🏺', clue: 'Cắm bông hoa tươi xinh' },

    { key: 'bo_sac', target: 'bố', onset: 'b', vowel: 'ô', tone: 'sac', emoji: '👨', clue: 'Người luôn che chở bé' },
    { key: 'co_ngang', target: 'cô', onset: 'c', vowel: 'ô', tone: 'ngang', emoji: '👩‍🏫', clue: 'Cô giáo dạy bé điều hay' },
    { key: 'go_nga', target: 'gỗ', onset: 'g', vowel: 'ô', tone: 'nga', emoji: '🪵', clue: 'Làm bàn ghế chắc khỏe' },
    { key: 'ho_hoi', target: 'hổ', onset: 'h', vowel: 'ô', tone: 'hoi', emoji: '🐯', clue: 'Chúa tể rừng xanh có vằn' },
    { key: 'to_hoi', target: 'tổ', onset: 't', vowel: 'ô', tone: 'hoi', emoji: '🪺', clue: 'Ngôi nhà nhỏ của chim trên cây' },
    { key: 'ngo_ngang', target: 'ngô', onset: 'ng', vowel: 'ô', tone: 'ngang', emoji: '🌽', clue: 'Bắp hạt vàng ngọt thơm' },
    { key: 'pho_sac', target: 'phố', onset: 'ph', vowel: 'ô', tone: 'sac', emoji: '🏙️', clue: 'Con đường đông vui đèn sáng' },

    { key: 'no_ngang', target: 'nơ', onset: 'n', vowel: 'ơ', tone: 'ngang', emoji: '🎀', clue: 'Cài lên tóc thật xinh' },
    { key: 'bo_ngang', target: 'bơ', onset: 'b', vowel: 'ơ', tone: 'ngang', emoji: '🥑', clue: 'Quả xanh béo ngậy' },
    { key: 'vo_hoi', target: 'vở', onset: 'v', vowel: 'ơ', tone: 'hoi', emoji: '📓', clue: 'Bé dùng để tập viết' },
    { key: 'co_o_huyen', target: 'cờ', onset: 'c', vowel: 'ơ', tone: 'huyen', emoji: '🚩', clue: 'Bay phấp phới trong gió' },
    { key: 'pho_hoi', target: 'phở', onset: 'ph', vowel: 'ơ', tone: 'hoi', emoji: '🍲', clue: 'Món ngon buổi sáng nổi tiếng' },
    { key: 'cho_nang', target: 'chợ', onset: 'ch', vowel: 'ơ', tone: 'nang', emoji: '🛒', clue: 'Nơi bà mua rau và hoa' },

    { key: 'cu_sac', target: 'cú', onset: 'c', vowel: 'u', tone: 'sac', emoji: '🦉', clue: 'Chú chim thức ban đêm' },
    { key: 'mu_nga', target: 'mũ', onset: 'm', vowel: 'u', tone: 'nga', emoji: '👒', clue: 'Đội khi đi ra nắng' },
    { key: 'ngu_hoi', target: 'ngủ', onset: 'ng', vowel: 'u', tone: 'hoi', emoji: '😴', clue: 'Đi ngủ sớm để cao lớn' },
    { key: 'tu_hoi', target: 'tủ', onset: 't', vowel: 'u', tone: 'hoi', emoji: '🚪', clue: 'Đựng quần áo gọn gàng' },
    { key: 'nu_nang', target: 'nụ', onset: 'n', vowel: 'u', tone: 'nang', emoji: '🌷', clue: 'Sắp nở thành bông hoa' },
    { key: 'du_huyen', target: 'dù', onset: 'd', vowel: 'u', tone: 'huyen', emoji: '☂️', clue: 'Che mưa nắng cho bé' },

    { key: 'thu_ngang', target: 'thư', onset: 'th', vowel: 'ư', tone: 'ngang', emoji: '💌', clue: 'Gửi lời chúc yêu thương' },
    { key: 'chu_nga', target: 'chữ', onset: 'ch', vowel: 'ư', tone: 'nga', emoji: '🔤', clue: 'Bé học ghép thành tiếng' },
    { key: 'su_ngang', target: 'sư', onset: 's', vowel: 'ư', tone: 'ngang', emoji: '🦁', clue: 'Bạn sư tử dũng cảm' },
    { key: 'giu_nga', target: 'giữ', onset: 'gi', vowel: 'ư', tone: 'nga', emoji: '🤲', clue: 'Giữ gìn sách vở sạch đẹp' }
  ],

  // 14 câu đọc hiểu ngắn cho bé
  readingQuiz: [
    { key: 'rq_01', sentence: 'Bé có con cá cờ đỏ.', question: 'Bé có con gì?', options: ['Con cá', 'Con gà', 'Con bướm'], emojis: ['🐟', '🐓', '🦋'], answer: 'Con cá' },
    { key: 'rq_02', sentence: 'Mẹ cho bé quả lê to.', question: 'Mẹ cho bé quả gì?', options: ['Quả bơ', 'Quả lê', 'Quả táo'], emojis: ['🥑', '🍐', '🍎'], answer: 'Quả lê' },
    { key: 'rq_03', sentence: 'Bà đi chợ mua bó hoa.', question: 'Ai đi chợ?', options: ['Bà', 'Bố', 'Bé'], emojis: ['👵', '👨', '👧'], answer: 'Bà' },
    { key: 'rq_04', sentence: 'Chú mèo nhỏ ngủ trên ghế.', question: 'Ai đang ngủ trên ghế?', options: ['Chú mèo', 'Chú chó', 'Chú thỏ'], emojis: ['🐱', '🐶', '🐰'], answer: 'Chú mèo' },
    { key: 'rq_05', sentence: 'Bầu trời có nhiều ngôi sao.', question: 'Trên bầu trời có gì?', options: ['Ngôi sao', 'Chiếc lá', 'Bông hoa'], emojis: ['⭐', '🍃', '🌸'], answer: 'Ngôi sao' },
    { key: 'rq_06', sentence: 'Bé tự cất vở vào cặp.', question: 'Bé cất đồ gì vào cặp?', options: ['Quyển vở', 'Cái ô', 'Đôi giày'], emojis: ['📓', '☂️', '👟'], answer: 'Quyển vở' },
    { key: 'rq_07', sentence: 'Bạn thỏ thích ăn củ cà rốt.', question: 'Bạn thỏ thích ăn gì?', options: ['Cà rốt', 'Quả na', 'Cái bánh'], emojis: ['🥕', '🍈', '🧁'], answer: 'Cà rốt' },
    { key: 'rq_08', sentence: 'Bố chở bé đi học bằng xe đạp.', question: 'Bố chở bé bằng gì?', options: ['Xe đạp', 'Tên lửa', 'Thuyền'], emojis: ['🚲', '🚀', '⛵'], answer: 'Xe đạp' },
    { key: 'rq_09', sentence: 'Sáng nay, chú gà gáy vang.', question: 'Con vật nào gáy sáng?', options: ['Chú gà', 'Con cá', 'Chú rùa'], emojis: ['🐓', '🐟', '🐢'], answer: 'Chú gà' },
    { key: 'rq_10', sentence: 'Chú bướm đậu trên bông hoa hồng.', question: 'Chú bướm đậu ở đâu?', options: ['Hoa hồng', 'Đám mây', 'Cái ghế'], emojis: ['🌹', '☁️', '🪑'], answer: 'Hoa hồng' },
    { key: 'rq_11', sentence: 'Mưa rơi, bé mang chiếc ô xinh.', question: 'Trời mưa bé mang gì?', options: ['Chiếc ô', 'Cây đàn', 'Quả bóng'], emojis: ['☂️', '🎹', '⚽'], answer: 'Chiếc ô' },
    { key: 'rq_12', sentence: 'Cô giáo khen bé viết chữ đẹp.', question: 'Ai khen bé viết đẹp?', options: ['Cô giáo', 'Bác gấu', 'Chú ong'], emojis: ['👩‍🏫', '🐻', '🐝'], answer: 'Cô giáo' },
    { key: 'rq_13', sentence: 'Bé rửa tay sạch trước khi ăn cơm.', question: 'Bé làm gì trước bữa ăn?', options: ['Rửa tay', 'Đi ngủ', 'Vẽ tranh'], emojis: ['🧼', '😴', '🎨'], answer: 'Rửa tay' },
    { key: 'rq_14', sentence: 'Tên lửa bay lên gần mặt trăng.', question: 'Cái gì bay lên mặt trăng?', options: ['Tên lửa', 'Xe hơi', 'Tàu hỏa'], emojis: ['🚀', '🚗', '🚂'], answer: 'Tên lửa' }
  ],

  // 6 truyện ngắn tương tác có đọc từng câu
  stories: [
    {
      id: 'garden',
      title: 'Khu Vườn Của Nàng Tiên Hoa',
      tag: 'Cổ tích • Thiên nhiên',
      emoji: '🌷🧚',
      sentences: [
        'Trong khu vườn nhỏ sau lâu đài, có một nàng tiên rất yêu hoa.',
        'Mỗi buổi sáng, nàng tưới nước cho hoa hồng, hoa cúc và những mầm xanh.',
        'Chú bướm vàng bay đến khen: “Khu vườn thơm quá!”.',
        'Khi bé biết chăm sóc cây xanh, khu vườn sẽ luôn nở hoa rực rỡ.'
      ],
      questions: [
        { q: 'Mỗi buổi sáng, nàng tiên làm gì?', opts: ['Tưới nước cho hoa', 'Đi ngủ nướng', 'Xem tivi'], ans: 'Tưới nước cho hoa' },
        { q: 'Bạn nào bay đến khen khu vườn thơm?', opts: ['Chú bướm vàng', 'Chú cá nhỏ', 'Chú rùa'], ans: 'Chú bướm vàng' }
      ]
    },
    {
      id: 'moon',
      title: 'Chuyến Bay Lên Mặt Trăng',
      tag: 'Vũ trụ • Khám phá',
      emoji: '🚀🌙',
      sentences: [
        'Đêm nay, bạn thỏ trắng lái chiếc tên lửa màu hồng bay vào vũ trụ.',
        'Qua khung cửa sổ tròn, bạn thấy rất nhiều ngôi sao lấp lánh.',
        'Tên lửa đáp nhẹ nhàng xuống mặt trăng tròn xoe như chiếc bánh.',
        'Bạn thỏ gửi lời chào xuống Trái Đất xanh tươi thân yêu.'
      ],
      questions: [
        { q: 'Bạn thỏ trắng lái cái gì bay vào vũ trụ?', opts: ['Tên lửa màu hồng', 'Xe đạp', 'Thuyền giấy'], ans: 'Tên lửa màu hồng' },
        { q: 'Mặt trăng trông giống cái gì trong truyện?', opts: ['Chiếc bánh tròn', 'Cái ô', 'Quả chuối'], ans: 'Chiếc bánh tròn' }
      ]
    },
    {
      id: 'school',
      title: 'Chiếc Cặp Sách Tự Lập',
      tag: 'Kỹ năng vào lớp 1',
      emoji: '🎒💖',
      sentences: [
        'Sắp sang lớp 1 rồi, công chúa nhỏ học cách tự soạn cặp sách.',
        'Bé xếp quyển vở ngay ngắn, cất hộp bút màu vào ngăn nhỏ.',
        'Sáng hôm sau, bé mỉm cười chào bố mẹ và khoanh tay chào cô giáo.',
        'Mọi người đều khen bé thật ngoan và tự tin!'
      ],
      questions: [
        { q: 'Bé xếp đồ gì ngay ngắn vào cặp?', opts: ['Quyển vở và bút màu', 'Bát cơm', 'Đồ chơi gỗ'], ans: 'Quyển vở và bút màu' },
        { q: 'Khi gặp cô giáo, bé làm gì?', opts: ['Khoanh tay chào cô', 'Chạy trốn', 'Khóc nhè'], ans: 'Khoanh tay chào cô' }
      ]
    },
    {
      id: 'music_cat',
      title: 'Bản Nhạc Của Bạn Mèo Mây',
      tag: 'Âm nhạc • Tình bạn',
      emoji: '🐱🎹',
      sentences: [
        'Bạn mèo Mây có một chiếc đàn cầu vồng phát sáng lung linh.',
        'Chiều thứ Bảy, mèo mời thỏ trắng và chim sẻ đến nghe đàn.',
        'Tiếng đàn vui tươi làm cả khu rừng nhảy múa theo điệu nhạc.',
        'Các bạn vỗ tay rào rào và cùng hát vang bài hát yêu thương.'
      ],
      questions: [
        { q: 'Mèo Mây có chiếc đàn gì?', opts: ['Đàn cầu vồng', 'Trống đồng', 'Cây sáo trúc'], ans: 'Đàn cầu vồng' },
        { q: 'Khi nghe đàn, cả khu rừng làm gì?', opts: ['Nhảy múa vui tươi', 'Ngủ gật', 'Trốn đi'], ans: 'Nhảy múa vui tươi' }
      ]
    },
    {
      id: 'rainbow_rain',
      title: 'Bí Mật Của Cầu Vồng',
      tag: 'Thiên nhiên • Kỳ thú',
      emoji: '🌈🌦️',
      sentences: [
        'Sau cơn mưa rào mát rượi, ánh nắng vàng lấp ló qua đám mây.',
        'Bé nhìn lên bầu trời và reo lên: “Ôi, có chiếc cầu vồng bảy màu!”.',
        'Cầu vồng có đỏ, cam, vàng, lục, lam, chàm và tím thật rực rỡ.',
        'Mưa và nắng bắt tay nhau để vẽ nên bức tranh đẹp nhất bầu trời.'
      ],
      questions: [
        { q: 'Cầu vồng thường xuất hiện khi nào?', opts: ['Sau cơn mưa có nắng', 'Giữa đêm tối', 'Trong tủ lạnh'], ans: 'Sau cơn mưa có nắng' },
        { q: 'Cầu vồng có mấy màu?', opts: ['Bảy màu', 'Hai màu', 'Một màu'], ans: 'Bảy màu' }
      ]
    },
    {
      id: 'share_toy',
      title: 'Sẻ Chia Thật Vui',
      tag: 'Cảm xúc • Kết bạn',
      emoji: '🧸🤝',
      sentences: [
        'Hôm nay, bạn mới đến chơi nhà bé nhưng còn hơi rụt rè.',
        'Bé liền mang hộp bút màu và gấu bông ra mời bạn chơi cùng.',
        'Hai bạn cùng tô một bức tranh lâu đài thật to và rực rỡ.',
        'Nhờ biết chia sẻ, bé đã có thêm một người bạn thân thiết!'
      ],
      questions: [
        { q: 'Bé mời bạn mới chơi cùng món gì?', opts: ['Bút màu và gấu bông', 'Cái chổi', 'Đôi dép'], ans: 'Bút màu và gấu bông' },
        { q: 'Nhờ biết chia sẻ, bé nhận được điều gì?', opts: ['Thêm bạn thân', 'Mất đồ chơi', 'Bị buồn'], ans: 'Thêm bạn thân' }
      ]
    }
  ],

  // 10 thẻ khám phá thế giới & kỹ năng sống
  facts: [
    { key: 'fact_earth', emoji: '🌍', title: 'Trái Đất của chúng ta', text: 'Trái Đất quay quanh Mặt Trời. Nhờ vậy mình có ban ngày rực nắng và ban đêm ngắm sao!' },
    { key: 'fact_saturn', emoji: '🪐', title: 'Sao Thổ có chiếc nhẫn', text: 'Sao Thổ có vòng sáng rất đẹp bao quanh, làm từ băng và đá lấp lánh.' },
    { key: 'fact_butterfly', emoji: '🦋', title: 'Phép màu của bướm', text: 'Trước khi thành bạn bướm xinh, bạn ấy là chú sâu nhỏ rồi ngủ trong kén ấm áp.' },
    { key: 'fact_bee', emoji: '🐝', title: 'Ong chăm chỉ', text: 'Ong bay đi hút mật hoa để làm ra mật ngọt và giúp cây kết nhiều quả ngon.' },
    { key: 'fact_water', emoji: '💧', title: 'Uống đủ nước', text: 'Uống nước đều đặn giúp cơ thể khỏe mạnh và đôi mắt luôn sáng tinh anh khi học.' },
    { key: 'fact_school', emoji: '🎒', title: 'Bí kíp vào lớp 1', text: 'Khi chưa hiểu bài, con chỉ cần giơ tay và nói: “Thưa cô, con nhờ cô giảng giúp ạ!”.' },
    { key: 'fact_moon', emoji: '🌙', title: 'Mặt Trăng biết đổi hình', text: 'Có đêm Trăng tròn như chiếc bánh, có đêm Trăng khuyết cong như chiếc thuyền xinh.' },
    { key: 'fact_tree', emoji: '🌳', title: 'Lá xanh làm không khí sạch', text: 'Cây xanh giúp tỏa bóng mát và tạo ra không khí trong lành cho chúng ta hít thở.' },
    { key: 'fact_sleep', emoji: '😴', title: 'Ngủ sớm để cao lớn', text: 'Ngủ đủ giấc mỗi đêm giúp trí nhớ thật giỏi và cơ thể bé tràn đầy năng lượng.' },
    { key: 'fact_polite', emoji: '🙏', title: 'Ba lời nói phép màu', text: '“Dạ”, “Cảm ơn” và “Xin lỗi” là những từ phép màu giúp ai nghe cũng mỉm cười!' }
  ],

  // 18 Sticker sưu tập trong Lâu Đài Sao
  stickers: [
    { id: 'crown', emoji: '👑', name: 'Vương miện', cost: 0 },
    { id: 'flower', emoji: '🌸', name: 'Hoa anh đào', cost: 0 },
    { id: 'star', emoji: '🌟', name: 'Sao phép màu', cost: 0 },
    { id: 'unicorn', emoji: '🦄', name: 'Kỳ lân', cost: 3 },
    { id: 'fairy', emoji: '🧚', name: 'Nàng tiên', cost: 3 },
    { id: 'cat', emoji: '🐱', name: 'Mèo con', cost: 3 },
    { id: 'bunny', emoji: '🐰', name: 'Thỏ trắng', cost: 3 },
    { id: 'butterfly', emoji: '🦋', name: 'Bướm xinh', cost: 3 },
    { id: 'rainbow', emoji: '🌈', name: 'Cầu vồng', cost: 3 },
    { id: 'rocket', emoji: '🚀', name: 'Tên lửa', cost: 4 },
    { id: 'saturn', emoji: '🪐', name: 'Sao Thổ', cost: 4 },
    { id: 'moon', emoji: '🌙', name: 'Mặt trăng', cost: 4 },
    { id: 'wand', emoji: '🪄', name: 'Đũa phép', cost: 4 },
    { id: 'ribbon', emoji: '🎀', name: 'Nơ hồng', cost: 3 },
    { id: 'tulip', emoji: '🌷', name: 'Hoa tulip', cost: 3 },
    { id: 'dolphin', emoji: '🐬', name: 'Cá heo', cost: 4 },
    { id: 'cupcake', emoji: '🧁', name: 'Bánh ngọt', cost: 3 },
    { id: 'music', emoji: '🎵', name: 'Nốt nhạc', cost: 3 }
  ],

  // Bài hát hướng dẫn cho Đàn Cầu Vồng
  songs: [
    { id: 'star', title: 'Ngôi Sao Nhỏ', emoji: '⭐', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { id: 'butterfly', title: 'Kìa Con Bướm Vàng', emoji: '🦋', notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] },
    { id: 'garden', title: 'Điệu Nhảy Hoa Lá', emoji: '🌸', notes: [0, 2, 4, 2, 5, 4, 2, 0, 1, 3, 5, 4, 2, 1, 0] }
  ],

  // Tranh tô màu SVG
  coloringPages: [
    {
      id: 'castle',
      title: 'Lâu đài',
      emoji: '🏰',
      svg: `<svg viewBox="0 0 360 320" class="coloring-svg" xmlns="http://www.w3.org/2000/svg">
        <rect class="paintable" x="0" y="0" width="360" height="320" rx="22" fill="#eef7ff" stroke="#5b467a" stroke-width="4"/>
        <ellipse class="paintable" cx="180" cy="300" rx="190" ry="60" fill="#dff8e6" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="300" cy="54" r="28" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M55 75 Q70 50 95 60 Q115 45 135 65 Q150 75 135 88 L55 88 Q42 82 55 75Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <rect class="paintable" x="62" y="130" width="58" height="135" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <polygon class="paintable" points="52,132 91,72 130,132" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <rect class="paintable" x="240" y="130" width="58" height="135" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <polygon class="paintable" points="230,132 269,72 308,132" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <rect class="paintable" x="120" y="110" width="120" height="155" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <polygon class="paintable" points="110,112 180,38 250,112" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <line x1="180" y1="38" x2="180" y2="12" stroke="#5b467a" stroke-width="4"/>
        <polygon class="paintable" points="180,14 218,24 180,34" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <path class="paintable" d="M150 265 L150 218 Q180 185 210 218 L210 265 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="180" cy="148" r="20" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <rect class="paintable" x="79" y="160" width="24" height="32" rx="12" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <rect class="paintable" x="257" y="160" width="24" height="32" rx="12" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
      </svg>`
    },
    {
      id: 'butterfly',
      title: 'Bướm xinh',
      emoji: '🦋',
      svg: `<svg viewBox="0 0 360 320" class="coloring-svg" xmlns="http://www.w3.org/2000/svg">
        <rect class="paintable" x="0" y="0" width="360" height="320" rx="22" fill="#fff7fb" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M175 155 C110 55 30 75 48 155 C55 188 125 190 175 170 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M185 155 C250 55 330 75 312 155 C305 188 235 190 185 170 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M175 178 C115 180 65 215 88 262 C110 298 165 265 175 210 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M185 178 C245 180 295 215 272 262 C250 298 195 265 185 210 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="105" cy="132" r="24" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <circle class="paintable" cx="255" cy="132" r="24" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <circle class="paintable" cx="122" cy="232" r="17" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <circle class="paintable" cx="238" cy="232" r="17" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <ellipse class="paintable" cx="180" cy="182" rx="18" ry="62" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="180" cy="108" r="24" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle cx="171" cy="104" r="3.5" fill="#5b467a"/>
        <circle cx="189" cy="104" r="3.5" fill="#5b467a"/>
        <path d="M172 115 Q180 123 188 115" fill="none" stroke="#5b467a" stroke-width="3" stroke-linecap="round"/>
        <path d="M168 86 Q152 55 138 62" fill="none" stroke="#5b467a" stroke-width="4" stroke-linecap="round"/>
        <path d="M192 86 Q208 55 222 62" fill="none" stroke="#5b467a" stroke-width="4" stroke-linecap="round"/>
        <circle class="paintable" cx="136" cy="62" r="8" fill="#ffffff" stroke="#5b467a" stroke-width="3"/>
        <circle class="paintable" cx="224" cy="62" r="8" fill="#ffffff" stroke="#5b467a" stroke-width="3"/>
      </svg>`
    },
    {
      id: 'rocket',
      title: 'Tên lửa',
      emoji: '🚀',
      svg: `<svg viewBox="0 0 360 320" class="coloring-svg" xmlns="http://www.w3.org/2000/svg">
        <rect class="paintable" x="0" y="0" width="360" height="320" rx="22" fill="#e9e6ff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="65" cy="70" r="24" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <ellipse class="paintable" cx="65" cy="70" rx="44" ry="9" fill="none" stroke="#5b467a" stroke-width="4"/>
        <polygon class="paintable" points="290,46 297,66 318,66 301,79 307,99 290,87 273,99 279,79 262,66 283,66" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
        <path class="paintable" d="M148 232 Q180 302 212 232 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M162 232 Q180 276 198 232 Z" fill="#ffffff" stroke="#5b467a" stroke-width="3"/>
        <path class="paintable" d="M135 170 L88 235 L138 228 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M225 170 L272 235 L222 228 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M180 34 C132 82 128 158 136 232 L224 232 C232 158 228 82 180 34 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M145 86 Q180 96 215 86 C204 62 193 46 180 34 C167 46 156 62 145 86 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="180" cy="146" r="28" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="180" cy="146" r="18" fill="#ffffff" stroke="#5b467a" stroke-width="3.5"/>
      </svg>`
    },
    {
      id: 'flower',
      title: 'Hoa vườn',
      emoji: '🌺',
      svg: `<svg viewBox="0 0 360 320" class="coloring-svg" xmlns="http://www.w3.org/2000/svg">
        <rect class="paintable" x="0" y="0" width="360" height="320" rx="22" fill="#f0fff5" stroke="#5b467a" stroke-width="4"/>
        <rect class="paintable" x="171" y="160" width="18" height="105" rx="8" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M172 225 Q118 190 98 232 Q125 262 172 238 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <path class="paintable" d="M188 212 Q242 178 262 220 Q235 250 188 226 Z" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <polygon class="paintable" points="122,262 238,262 222,306 138,306" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <rect class="paintable" x="114" y="246" width="132" height="22" rx="10" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="180" cy="74" r="34" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="230" cy="108" r="34" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="212" cy="166" r="34" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="148" cy="166" r="34" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="130" cy="108" r="34" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle class="paintable" cx="180" cy="126" r="36" fill="#ffffff" stroke="#5b467a" stroke-width="4"/>
        <circle cx="168" cy="121" r="4" fill="#5b467a"/>
        <circle cx="192" cy="121" r="4" fill="#5b467a"/>
        <path d="M167 136 Q180 148 193 136" fill="none" stroke="#5b467a" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`
    }
  ],

  offlineTips: [
    'Chơi “Tìm chữ quanh nhà”: bố mẹ đọc âm một chữ cái hoặc tiếng đơn (ví dụ “cá”, “nơ”), bé chạy tìm đồ vật bắt đầu bằng âm đó.',
    'Tách – gộp đồ thật: dùng 5–10 hạt lạc, kẹo hoặc lego chia vào 2 chiếc đĩa để bé hiểu sâu bản chất phép cộng – trừ.',
    'Luyện vận động tinh mỗi ngày 5 phút: nặn đất sét, xâu hạt vòng, cắt dán giấy thủ công để cổ tay bé dẻo khi viết lớp 1.',
    'Đọc truyện tranh trước giờ ngủ: sau mỗi trang hỏi bé 1 câu nhẹ nhàng (“Con nghĩ bạn thỏ sẽ làm gì tiếp?”).',
    'Rèn kỹ năng tự lập: cùng bé tự xếp sách vở, nhận biết đồ dùng cá nhân và tập nói lời cảm ơn, xin phép tự nhiên.'
  ]
};
