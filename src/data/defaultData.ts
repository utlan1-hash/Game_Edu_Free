import { ClassRoster, GameCatalogItem, QuestionPack } from '../types';

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'lucky-wheel',
    title: 'Vòng Quay May Mắn',
    category: 'Gọi tên & Trắc nghiệm',
    duration: '5–15 phút',
    modeLabel: 'Cả lớp',
    summary:
      'Quay ngẫu nhiên học sinh hoặc chủ đề phần thưởng, kết hợp bật câu hỏi ngay sau mỗi lượt quay để cộng điểm thi đua.',
    image: '/src/assets/images/game_lucky_wheel_1797139223858.jpg',
  },
  {
    id: 'duck-race',
    title: 'Đua Vịt Kiến Thức',
    category: 'Khởi động & Thi đua',
    duration: '5–10 phút',
    modeLabel: '4–12 người chơi',
    summary:
      'Đường đua sôi động trên sông theo danh sách lớp hoặc theo tổ, hỗ trợ chế độ đua ngẫu nhiên hoặc trả lời đúng để tăng tốc.',
    image: '/src/assets/images/game_duck_race_1797139224786.jpg',
  },
  {
    id: 'tug-of-war',
    title: 'Kéo Co Kiến Thức',
    category: 'Đối kháng 2 đội',
    duration: '10–15 phút',
    modeLabel: '2 đội thi đấu',
    summary:
      'Chia lớp thành Đội Xanh và Đội Đỏ thi trả lời câu hỏi nhanh. Mỗi câu trả lời đúng kéo dây thừng tiến gần vạch chiến thắng.',
    image: '/src/assets/images/game_tug_of_war_1797139226012.jpg',
  },
  {
    id: 'mystery-box',
    title: 'Hộp Quà Bí Mật',
    category: 'Ôn tập chủ đề',
    duration: '10–20 phút',
    modeLabel: '2–4 đội',
    summary:
      '12 hộp quà chứa câu hỏi kiến thức xen kẽ các thẻ sự kiện bất ngờ như nhân đôi điểm, tặng điểm cho đội bạn hoặc ngôi sao may mắn.',
    image: '/src/assets/images/game_mystery_box_1797139225139.jpg',
  },
  {
    id: 'golden-bell',
    title: 'Rung Chuông Vàng',
    category: 'Kiểm tra bài cũ',
    duration: '10–15 phút',
    modeLabel: 'Trình chiếu toàn màn hình',
    summary:
      'Đấu trường trắc nghiệm với đồng hồ đếm ngược, âm thanh báo giờ, hiển thị đáp án kèm giải thích ngắn gọn trên màn hình máy chiếu.',
  },
];

export const DEFAULT_QUESTION_PACKS: QuestionPack[] = [
  {
    id: 'pack-toan-5',
    title: 'Toán lớp 5 — Phân số & Tỉ số phần trăm',
    subject: 'Toán học',
    grade: 'Lớp 5',
    updatedAt: '2026-12-10',
    isBuiltin: true,
    questions: [
      {
        id: 't5-1',
        prompt: 'Phân số nào dưới đây bằng với phân số 3/4?',
        options: ['6/12', '9/12', '12/15', '15/24'],
        correctIndex: 1,
        explanation: 'Nhân cả tử và mẫu của 3/4 với 3 ta được 9/12.',
      },
      {
        id: 't5-2',
        prompt: 'Tỉ số phần trăm của 18 và 25 là bao nhiêu?',
        options: ['62%', '70%', '72%', '75%'],
        correctIndex: 2,
        explanation: '18 : 25 = 0,72 = 72%.',
      },
      {
        id: 't5-3',
        prompt: '25% của 120 bằng bao nhiêu?',
        options: ['24', '30', '35', '40'],
        correctIndex: 1,
        explanation: '120 × 25 : 100 = 30.',
      },
      {
        id: 't5-4',
        prompt: 'Hỗn số 3 và 2/5 viết dưới dạng phân số là:',
        options: ['17/5', '15/5', '13/5', '11/5'],
        correctIndex: 0,
        explanation: '(3 × 5 + 2) / 5 = 17/5.',
      },
      {
        id: 't5-5',
        prompt: 'Một hình chữ nhật có chiều dài 12 cm, chiều rộng 8 cm. Diện tích hình đó là:',
        options: ['40 cm²', '86 cm²', '96 cm²', '104 cm²'],
        correctIndex: 2,
        explanation: 'Diện tích = 12 × 8 = 96 cm².',
      },
      {
        id: 't5-6',
        prompt: 'Số thập phân 0,45 viết dưới dạng tỉ số phần trăm là:',
        options: ['4,5%', '45%', '450%', '0,45%'],
        correctIndex: 1,
        explanation: '0,45 × 100% = 45%.',
      },
      {
        id: 't5-7',
        prompt: 'Tìm x biết: x + 2,5 = 7,8',
        options: ['5,3', '4,3', '5,2', '10,3'],
        correctIndex: 0,
        explanation: 'x = 7,8 − 2,5 = 5,3.',
      },
      {
        id: 't5-8',
        prompt: 'Một lớp có 40 học sinh, trong đó có 16 học sinh nữ. Tỉ số phần trăm học sinh nữ là:',
        options: ['35%', '40%', '45%', '60%'],
        correctIndex: 1,
        explanation: '16 : 40 = 0,4 = 40%.',
      },
    ],
  },
  {
    id: 'pack-van-viet',
    title: 'Ngữ văn & Tiếng Việt — Thành ngữ & Từ loại',
    subject: 'Ngữ văn',
    grade: 'THCS',
    updatedAt: '2026-12-10',
    isBuiltin: true,
    questions: [
      {
        id: 'nv-1',
        prompt: 'Thành ngữ nào sau đây nói về lòng biết ơn nguồn cội?',
        options: ['Ăn quả nhớ kẻ trồng cây', 'Nước đến chân mới nhảy', 'Đứng núi này trông núi nọ', 'Cưỡi ngựa xem hoa'],
        correctIndex: 0,
        explanation: '“Ăn quả nhớ kẻ trồng cây” nhắc nhở biết ơn những người đã tạo dựng thành quả.',
      },
      {
        id: 'nv-2',
        prompt: 'Từ “lung linh” thuộc loại từ láy nào?',
        options: ['Láy toàn bộ', 'Láy âm đầu', 'Láy vần', 'Từ ghép đẳng lập'],
        correctIndex: 1,
        explanation: 'Hai tiếng “lung” và “linh” lặp lại âm đầu l-.',
      },
      {
        id: 'nv-3',
        prompt: 'Trong câu “Mặt trời thức dậy sau rặng tre”, biện pháp tu từ nào được sử dụng?',
        options: ['So sánh', 'Nhân hóa', 'Nói quá', 'Điệp ngữ'],
        correctIndex: 1,
        explanation: 'Gán hành động “thức dậy” của con người cho “Mặt trời”.',
      },
      {
        id: 'nv-4',
        prompt: 'Tác giả của bài thơ “Đêm nay Bác không ngủ” là ai?',
        options: ['Tố Hữu', 'Chính Hữu', 'Minh Huệ', 'Huy Cận'],
        correctIndex: 2,
        explanation: 'Bài thơ “Đêm nay Bác không ngủ” do nhà thơ Minh Huệ sáng tác năm 1951.',
      },
      {
        id: 'nv-5',
        prompt: 'Từ nào viết đúng chính tả?',
        options: ['Xán lạn', 'Sán lạn', 'Xáng lạng', 'Sáng lạn'],
        correctIndex: 0,
        explanation: '“Xán lạn” (rực rỡ, tươi sáng) là cách viết chuẩn tiếng Việt.',
      },
      {
        id: 'nv-6',
        prompt: 'Chủ ngữ trong câu “Trên cành cao, những chú chim đang hót líu lo” là:',
        options: ['Trên cành cao', 'những chú chim', 'đang hót líu lo', 'Trên cành cao, những chú chim'],
        correctIndex: 1,
        explanation: '“Trên cành cao” là trạng ngữ chỉ nơi chốn; “những chú chim” là chủ ngữ.',
      },
    ],
  },
  {
    id: 'pack-english',
    title: 'Tiếng Anh — Ngữ pháp & Giao tiếp cơ bản',
    subject: 'Tiếng Anh',
    grade: 'Lớp 6–8',
    updatedAt: '2026-12-10',
    isBuiltin: true,
    questions: [
      {
        id: 'en-1',
        prompt: 'Chọn đáp án đúng: She ______ to school by bicycle every morning.',
        options: ['go', 'goes', 'going', 'went'],
        correctIndex: 1,
        explanation: 'Thì hiện tại đơn với chủ ngữ ngôi thứ ba số ít “She” dùng động từ thêm -es (goes).',
      },
      {
        id: 'en-2',
        prompt: 'Từ nào có phần gạch chân phát âm khác: books, pens, maps, cats?',
        options: ['books', 'pens', 'maps', 'cats'],
        correctIndex: 1,
        explanation: '“pens” phát âm đuôi /z/, các từ còn lại phát âm đuôi /s/.',
      },
      {
        id: 'en-3',
        prompt: 'Chọn giới từ phù hợp: Our English club meets ______ Friday afternoon.',
        options: ['in', 'at', 'on', 'by'],
        correctIndex: 2,
        explanation: 'Dùng giới từ “on” trước các thứ trong tuần hoặc buổi của thứ cụ thể.',
      },
      {
        id: 'en-4',
        prompt: 'Nghĩa tiếng Việt của cụm từ “protect the environment” là gì?',
        options: ['Phát triển công nghệ', 'Bảo vệ môi trường', 'Tiết kiệm thời gian', 'Khám phá vũ trụ'],
        correctIndex: 1,
        explanation: '“protect the environment” nghĩa là bảo vệ môi trường.',
      },
      {
        id: 'en-5',
        prompt: 'Hoàn thành câu: How ______ students are there in your class?',
        options: ['much', 'many', 'often', 'far'],
        correctIndex: 1,
        explanation: '“students” là danh từ đếm được số nhiều nên dùng “How many”.',
      },
      {
        id: 'en-6',
        prompt: 'Chọn câu trả lời lịch sự khi bạn nói “Thank you very much!”:',
        options: ['Yes, please.', 'You are welcome!', 'I am fine.', 'See you later.'],
        correctIndex: 1,
        explanation: '“You are welcome!” dùng để đáp lại lời cảm ơn một cách lịch sự.',
      },
    ],
  },
  {
    id: 'pack-khtn',
    title: 'Khoa học tự nhiên — Trái Đất, Năng lượng & Sinh vật',
    subject: 'Khoa học tự nhiên',
    grade: 'Lớp 6–9',
    updatedAt: '2026-12-10',
    isBuiltin: true,
    questions: [
      {
        id: 'khtn-1',
        prompt: 'Quá trình quang hợp ở cây xanh giải phóng khí nào vào không khí?',
        options: ['Khí Nitơ', 'Khí Oxygen (O₂)', 'Khí Carbon dioxide (CO₂)', 'Khí Hydrogen'],
        correctIndex: 1,
        explanation: 'Cây xanh hấp thụ CO₂ và nước dưới ánh sáng để tạo chất hữu cơ và giải phóng O₂.',
      },
      {
        id: 'khtn-2',
        prompt: 'Đơn vị đo cường độ dòng điện trong hệ SI là gì?',
        options: ['Vôn (V)', 'Ampe (A)', 'Ôm (Ω)', 'Oát (W)'],
        correctIndex: 1,
        explanation: 'Cường độ dòng điện đo bằng đơn vị Ampe (ký hiệu A).',
      },
      {
        id: 'khtn-3',
        prompt: 'Ở điều kiện áp suất tiêu chuẩn, nước tinh khiết sôi ở nhiệt độ nào?',
        options: ['80 °C', '90 °C', '100 °C', '110 °C'],
        correctIndex: 2,
        explanation: 'Nước tinh khiết sôi ở 100 °C tại áp suất khí quyển 1 atm.',
      },
      {
        id: 'khtn-4',
        prompt: 'Hành tinh nào gần Mặt Trời nhất trong Hệ Mặt Trời?',
        options: ['Sao Kim', 'Sao Thủy', 'Sao Hỏa', 'Trái Đất'],
        correctIndex: 1,
        explanation: 'Sao Thủy (Mercury) là hành tinh nằm gần Mặt Trời nhất.',
      },
      {
        id: 'khtn-5',
        prompt: 'Công thức hóa học của nước là:',
        options: ['CO₂', 'NaCl', 'H₂O', 'O₂'],
        correctIndex: 2,
        explanation: 'Mỗi phân tử nước gồm 2 nguyên tử Hydrogen và 1 nguyên tử Oxygen (H₂O).',
      },
      {
        id: 'khtn-6',
        prompt: 'Nguồn năng lượng nào sau đây là năng lượng tái tạo?',
        options: ['Than đá', 'Dầu mỏ', 'Năng lượng mặt trời', 'Khí đốt tự nhiên'],
        correctIndex: 2,
        explanation: 'Năng lượng mặt trời là nguồn năng lượng sạch, có khả năng tái tạo liên tục.',
      },
    ],
  },
  {
    id: 'pack-lichsu-diali',
    title: 'Lịch sử & Địa lí Việt Nam — Kiến thức trọng tâm',
    subject: 'Lịch sử & Địa lí',
    grade: 'Phổ thông',
    updatedAt: '2026-12-10',
    isBuiltin: true,
    questions: [
      {
        id: 'ls-1',
        prompt: 'Chiến thắng Bạch Đằng năm 938 gắn liền với tên tuổi vị anh hùng nào?',
        options: ['Lý Thường Kiệt', 'Ngô Quyền', 'Trần Hưng Đạo', 'Lê Lợi'],
        correctIndex: 1,
        explanation: 'Năm 938, Ngô Quyền lãnh đạo nhân dân đánh tan quân Nam Hán trên sông Bạch Đằng.',
      },
      {
        id: 'ls-2',
        prompt: 'Đỉnh núi cao nhất Việt Nam nằm trên dãy Hoàng Liên Sơn là:',
        options: ['Fansipan', 'Pu Si Lung', 'Ngọc Linh', 'Bà Đen'],
        correctIndex: 0,
        explanation: 'Đỉnh Fansipan cao 3.143 m (3.147,3 m theo đo đạc mới), mệnh danh là “Nóc nhà Đông Dương”.',
      },
      {
        id: 'ls-3',
        prompt: 'Kinh thành Thăng Long được vua Lý Thái Tổ dời đô từ Hoa Lư ra vào năm nào?',
        options: ['Năm 968', 'Năm 1010', 'Năm 1075', 'Năm 1225'],
        correctIndex: 1,
        explanation: 'Mùa thu năm 1010, vua Lý Thái Tổ ban Chiếu dời đô ra thành Đại La và đổi tên thành Thăng Long.',
      },
      {
        id: 'ls-4',
        prompt: 'Đồng bằng lớn nhất nước ta là đồng bằng nào?',
        options: ['Đồng bằng sông Hồng', 'Đồng bằng duyên hải miền Trung', 'Đồng bằng sông Cửu Long', 'Đồng bằng Thanh Hóa'],
        correctIndex: 2,
        explanation: 'Đồng bằng sông Cửu Long có diện tích khoảng 40.000 km², là vựa lúa lớn nhất cả nước.',
      },
      {
        id: 'ls-5',
        prompt: 'Quốc tử giám — trường đại học đầu tiên của Việt Nam — được thành lập dưới triều đại nào?',
        options: ['Nhà Đinh', 'Nhà Lý', 'Nhà Trần', 'Nhà Hậu Lê'],
        correctIndex: 1,
        explanation: 'Quốc Tử Giám được lập năm 1076 dưới triều vua Lý Nhân Tông.',
      },
      {
        id: 'ls-6',
        prompt: 'Dòng sông nào chảy qua cố đô Huế?',
        options: ['Sông Hồng', 'Sông Thu Bồn', 'Sông Hương', 'Sông Tiền'],
        correctIndex: 2,
        explanation: 'Sông Hương là biểu tượng văn hóa và cảnh quan gắn liền với thành phố Huế.',
      },
    ],
  },
];

export const DEFAULT_CLASS_ROSTERS: ClassRoster[] = [
  {
    id: 'class-5a1',
    name: 'Lớp 5A1',
    grade: 'Tiểu học',
    students: [
      { id: 's1', name: 'Nguyễn Minh An', points: 20 },
      { id: 's2', name: 'Trần Bảo Ngọc', points: 30 },
      { id: 's3', name: 'Lê Hoàng Nam', points: 10 },
      { id: 's4', name: 'Phạm Thảo Vy', points: 25 },
      { id: 's5', name: 'Đặng Gia Huy', points: 15 },
      { id: 's6', name: 'Vũ Khánh Linh', points: 35 },
      { id: 's7', name: 'Bùi Đức Anh', points: 20 },
      { id: 's8', name: 'Hoàng Phương Anh', points: 15 },
      { id: 's9', name: 'Đỗ Tuấn Kiệt', points: 25 },
      { id: 's10', name: 'Ngô Ngọc Diệp', points: 30 },
    ],
  },
  {
    id: 'class-8b',
    name: 'Lớp 8B',
    grade: 'THCS',
    students: [
      { id: 'b1', name: 'Nguyễn Hải Đăng', points: 10 },
      { id: 'b2', name: 'Trần Quỳnh Chi', points: 20 },
      { id: 'b3', name: 'Lê Minh Khôi', points: 15 },
      { id: 'b4', name: 'Phạm Gia Bảo', points: 25 },
      { id: 'b5', name: 'Võ Thanh Trúc', points: 30 },
      { id: 'b6', name: 'Huỳnh Nhật Minh', points: 15 },
      { id: 'b7', name: 'Dương Bảo Trâm', points: 20 },
      { id: 'b8', name: 'Tô Quốc Bảo', points: 10 },
    ],
  },
];

const PACKS_STORAGE_KEY = 'bangvang_question_packs_v1';
const CLASSES_STORAGE_KEY = 'bangvang_class_rosters_v1';

export function loadQuestionPacks(): QuestionPack[] {
  try {
    const raw = localStorage.getItem(PACKS_STORAGE_KEY);
    if (!raw) return DEFAULT_QUESTION_PACKS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_QUESTION_PACKS;
}

export function saveQuestionPacks(packs: QuestionPack[]) {
  try {
    localStorage.setItem(PACKS_STORAGE_KEY, JSON.stringify(packs));
  } catch {
    // ignore storage errors
  }
}

export function loadClassRosters(): ClassRoster[] {
  try {
    const raw = localStorage.getItem(CLASSES_STORAGE_KEY);
    if (!raw) return DEFAULT_CLASS_ROSTERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CLASS_ROSTERS;
}

export function saveClassRosters(rosters: ClassRoster[]) {
  try {
    localStorage.setItem(CLASSES_STORAGE_KEY, JSON.stringify(rosters));
  } catch {
    // ignore storage errors
  }
}
