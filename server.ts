import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || "classbank.db";
const db = new Database(dbPath);

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_number INTEGER,
    name TEXT NOT NULL,
    nickname TEXT,
    avatar_url TEXT,
    pin TEXT DEFAULT '0000',
    balance INTEGER DEFAULT 0,
    attendance_streak INTEGER DEFAULT 0,
    last_checkin TEXT,
    job_id INTEGER,
    FOREIGN KEY(job_id) REFERENCES jobs(id)
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    salary INTEGER NOT NULL,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS class_goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    target_amount INTEGER NOT NULL,
    current_amount INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    date TEXT,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    amount INTEGER,
    type TEXT, -- 'reward', 'spend'
    description TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS shop_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT,
    stock INTEGER DEFAULT -1 -- -1 for infinite
  );

  CREATE TABLE IF NOT EXISTS class_stamps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    count INTEGER DEFAULT 0,
    target_count INTEGER DEFAULT 10
  );

  CREATE TABLE IF NOT EXISTS voting_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS voting_options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER,
    text TEXT NOT NULL,
    votes INTEGER DEFAULT 0,
    FOREIGN KEY(session_id) REFERENCES voting_sessions(id)
  );

  CREATE TABLE IF NOT EXISTS student_votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    session_id INTEGER,
    option_id INTEGER,
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(session_id) REFERENCES voting_sessions(id),
    FOREIGN KEY(option_id) REFERENCES voting_options(id),
    UNIQUE(student_id, session_id)
  );

  CREATE TABLE IF NOT EXISTS certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    reward_amount INTEGER DEFAULT 0,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS student_certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    certification_id INTEGER,
    awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(certification_id) REFERENCES certifications(id),
    UNIQUE(student_id, certification_id)
  );

  CREATE TABLE IF NOT EXISTS writing_topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS writing_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    topic_id INTEGER,
    content TEXT,
    feedback TEXT,
    date TEXT,
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(topic_id) REFERENCES writing_topics(id),
    UNIQUE(student_id, date)
  );

  CREATE TABLE IF NOT EXISTS pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER UNIQUE,
    type TEXT NOT NULL, -- 'slime', 'robot', 'seed', 'warrior'
    name TEXT NOT NULL,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );
`);

// Seed initial settings
const stampCount = db.prepare("SELECT COUNT(*) as count FROM class_stamps").get() as { count: number };
if (stampCount.count === 0) {
  db.prepare("INSERT INTO class_stamps (count, target_count) VALUES (0, 10)").run();
}
const currencySetting = db.prepare("SELECT * FROM settings WHERE key = 'currency_name'").get();
if (!currencySetting) {
  db.prepare("INSERT INTO settings (key, value) VALUES ('currency_name', '미소')").run();
}
const passwordSetting = db.prepare("SELECT * FROM settings WHERE key = 'teacher_password'").get();
if (!passwordSetting) {
  db.prepare("INSERT INTO settings (key, value) VALUES ('teacher_password', '1234')").run();
}

// Seed initial data if empty
const studentCount = db.prepare("SELECT COUNT(*) as count FROM students").get() as { count: number };
if (studentCount.count === 0) {
  const insertStudent = db.prepare("INSERT INTO students (student_number, name, balance) VALUES (?, ?, ?)");
  [
    { num: 1, name: "김철수" },
    { num: 2, name: "이영희" },
    { num: 3, name: "박지민" },
    { num: 4, name: "최유진" },
    { num: 5, name: "정민호" }
  ].forEach(s => insertStudent.run(s.num, s.name, 1000));

  const insertItem = db.prepare("INSERT INTO shop_items (name, price, description) VALUES (?, ?, ?)");
  insertItem.run("숙제 면제권", 500, "오늘 하루 숙제를 면제받습니다.");
  insertItem.run("자리 바꾸기권", 1000, "원하는 친구 옆자리로 이동합니다.");
  insertItem.run("간식 쿠폰", 300, "맛있는 간식으로 교환 가능!");
}

const topicCount = db.prepare("SELECT COUNT(*) as count FROM writing_topics").get() as { count: number };
if (topicCount.count === 0) {
  const topics = [
    "내가 가장 좋아하는 음식과 그 이유는?",
    "만약 내가 하늘을 날 수 있다면 가장 먼저 가고 싶은 곳은?",
    "우리 반에서 가장 고마운 친구에게 전하고 싶은 말은?",
    "내가 어른이 되면 꼭 해보고 싶은 일은?",
    "나에게 초능력이 하나 생긴다면 어떤 능력을 갖고 싶나요?",
    "내가 가장 행복했던 순간은 언제인가요?",
    "만약 내가 동물이 된다면 어떤 동물이 되고 싶나요?",
    "학교에 올 때 나의 기분은 어떤가요?",
    "내가 가장 아끼는 보물 1호는 무엇인가요?",
    "우리 가족의 장점을 세 가지만 자랑해 보세요.",
    "내가 만약 학교 선생님이 된다면 어떤 수업을 하고 싶나요?",
    "내가 가장 좋아하는 계절과 그 이유는?",
    "어제 있었던 일 중에서 가장 기억에 남는 일은?",
    "내가 만약 로봇 친구를 갖게 된다면 어떤 도움을 받고 싶나요?",
    "세상에서 가장 맛있는 간식은 무엇이라고 생각하나요?",
    "내가 가고 싶은 꿈의 나라는 어떤 모습인가요?",
    "나의 장점은 무엇인가요? 스스로를 칭찬해 보세요.",
    "만약 내가 우주 여행을 간다면 무엇을 가져가고 싶나요?",
    "내가 가장 좋아하는 운동은 무엇인가요?",
    "비가 오는 날에는 무엇을 하고 싶나요?",
    "내가 만약 작가가 된다면 어떤 이야기를 쓰고 싶나요?",
    "우리 동네에서 내가 가장 좋아하는 장소는?",
    "내가 가장 좋아하는 색깔과 그 느낌은?",
    "만약 내가 바다 속을 탐험한다면 무엇을 보고 싶나요?",
    "나의 꿈은 무엇이며, 그 꿈을 이루기 위해 무엇을 해야 할까요?",
    "내가 가장 좋아하는 책은 무엇인가요?",
    "만약 내가 시간을 되돌릴 수 있다면 언제로 가고 싶나요?",
    "내가 생각하는 '착한 사람'은 어떤 사람인가요?",
    "우리 학교의 좋은 점 세 가지를 적어보세요.",
    "내가 가장 좋아하는 노래는 무엇인가요?",
    "만약 내가 발명가라면 어떤 물건을 만들고 싶나요?",
    "내가 가장 무서워하는 것은 무엇인가요?",
    "친구와 다퉜을 때 화해하는 나만의 방법은?",
    "내가 만약 요리사라면 어떤 요리를 대접하고 싶나요?",
    "나의 하루 중에서 가장 좋아하는 시간은?",
    "내가 가장 좋아하는 동물은 무엇인가요?",
    "만약 내가 마법사가 된다면 어떤 마법을 부리고 싶나요?",
    "내가 가장 좋아하는 과일은 무엇인가요?",
    "우리 반 친구들과 함께 하고 싶은 놀이는?",
    "내가 만약 대통령이 된다면 어떤 나라를 만들고 싶나요?",
    "나의 보물 상자에는 무엇을 담고 싶나요?",
    "내가 가장 좋아하는 영화나 만화는 무엇인가요?",
    "만약 내가 식물이 된다면 어떤 꽃이나 나무가 되고 싶나요?",
    "내가 생각하는 '진정한 친구'란?",
    "우리 가족과 함께 가고 싶은 여행지는?",
    "내가 가장 좋아하는 과목은 무엇인가요?",
    "만약 내가 거인이 된다면 무엇을 해보고 싶나요?",
    "나의 성격 중에서 가장 마음에 드는 부분은?",
    "내가 가장 좋아하는 장난감은 무엇인가요?",
    "만약 내가 외계인을 만난다면 어떤 말을 하고 싶나요?",
    "내가 가장 좋아하는 연예인이나 유명인은 누구인가요?",
    "우리 집에서 내가 가장 좋아하는 곳은?",
    "내가 만약 경찰관이 된다면 어떤 일을 하고 싶나요?",
    "나의 취미는 무엇인가요?",
    "내가 가장 좋아하는 곤충은 무엇인가요?",
    "만약 내가 새가 된다면 어디로 날아가고 싶나요?",
    "내가 생각하는 '행복'이란 무엇인가요?",
    "우리 반 선생님께 드리고 싶은 말은?",
    "내가 가장 좋아하는 아이스크림 맛은?",
    "만약 내가 보물 지도를 발견한다면?",
    "나의 습관 중에서 고치고 싶은 것은?",
    "내가 가장 좋아하는 옷은 무엇인가요?",
    "만약 내가 투명인간이 된다면 하고 싶은 장난은?",
    "내가 생각하는 '용기'란 무엇인가요?",
    "우리 나라에서 가보고 싶은 도시는?",
    "내가 가장 좋아하는 꽃은 무엇인가요?",
    "만약 내가 공룡을 만난다면?",
    "나의 꿈을 응원해주는 사람은 누구인가요?",
    "내가 가장 좋아하는 게임은 무엇인가요?",
    "만약 내가 구름 위에 올라갈 수 있다면?",
    "내가 생각하는 '정의'란 무엇인가요?",
    "우리 반에서 내가 가장 잘하는 것은?",
    "내가 가장 좋아하는 음료수는?",
    "만약 내가 타임머신을 타고 미래로 간다면?",
    "나의 이름에 담긴 뜻은 무엇인가요?",
    "내가 가장 좋아하는 채소는?",
    "만약 내가 개미만큼 작아진다면?",
    "내가 생각하는 '사랑'이란 무엇인가요?",
    "우리 가족에게 고마운 점은?",
    "내가 가장 좋아하는 신발은?",
    "만약 내가 달에 간다면?",
    "나의 좌우명이나 좋아하는 문구는?",
    "내가 가장 좋아하는 빵은?",
    "만약 내가 물고기가 되어 헤엄친다면?",
    "내가 생각하는 '평화'란 무엇인가요?",
    "우리 학교 급식 중에서 가장 맛있는 메뉴는?",
    "내가 가장 좋아하는 모자는?",
    "만약 내가 눈사람이 된다면?",
    "나의 장래희망이 바뀐 적이 있나요?",
    "내가 가장 좋아하는 우유 맛은?",
    "만약 내가 별이 된다면?",
    "내가 생각하는 '희망'이란 무엇인가요?",
    "우리 반 친구들에게 칭찬 한마디씩 해보세요.",
    "내가 가장 좋아하는 가방은?",
    "만약 내가 나무가 된다면?",
    "나의 하루 일과 중에서 가장 보람찬 일은?",
    "내가 가장 좋아하는 사탕은?",
    "만약 내가 바람이 된다면?",
    "내가 생각하는 '나눔'이란 무엇인가요?",
    "우리 반에서 지켜야 할 규칙은 무엇이라고 생각하나요?",
    "내가 가장 좋아하는 필기구는?",
    "만약 내가 해적왕이 된다면?",
    "나의 꿈을 이루기 위해 오늘 실천한 일은?",
    "내가 가장 좋아하는 피자 토핑은?",
    "만약 내가 산타클로스가 된다면?",
    "내가 생각하는 '배려'란 무엇인가요?",
    "우리 반 친구들과 찍고 싶은 사진 포즈는?",
    "내가 가장 좋아하는 햄버거는?",
    "만약 내가 인어가 된다면?",
    "나의 보물 지도를 그려본다면 어디에 보물을 숨길까요?",
    "내가 가장 좋아하는 치킨 부위는?",
    "만약 내가 슈퍼히어로가 된다면 이름은 무엇으로 할까요?",
    "내가 생각하는 '정직'이란 무엇인가요?",
    "우리 반에서 가장 웃긴 친구는 누구인가요?",
    "내가 가장 좋아하는 라면은?",
    "만약 내가 숲속 요정이 된다면?",
    "나의 꿈을 위해 배우고 싶은 기술은?",
    "내가 가장 좋아하는 떡볶이 스타일은?",
    "만약 내가 왕이나 여왕이 된다면?",
    "내가 생각하는 '끈기'란 무엇인가요?",
    "우리 반 친구들과 가고 싶은 소풍 장소는?",
    "내가 가장 좋아하는 도넛은?",
    "만약 내가 로봇 수사대가 된다면?",
    "나의 장점 리스트를 10개 써보세요.",
    "내가 가장 좋아하는 만두는?",
    "만약 내가 무인도에 떨어진다면 가져갈 세 가지는?",
    "내가 생각하는 '협동'이란 무엇인가요?",
    "우리 반 친구들과 만들고 싶은 학급 신문 주제는?",
    "내가 가장 좋아하는 샌드위치는?",
    "만약 내가 천사가 된다면?",
    "나의 꿈을 시각화해서 설명해 보세요.",
    "내가 가장 좋아하는 볶음밥은?",
    "만약 내가 탐정이 되어 사건을 해결한다면?",
    "내가 생각하는 '예절'이란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 운동회 종목은?",
    "내가 가장 좋아하는 파스타는?",
    "만약 내가 우주 비행사가 되어 화성에 간다면?",
    "나의 하루를 한 단어로 표현한다면?",
    "내가 가장 좋아하는 김밥 재료는?",
    "만약 내가 마술사가 되어 공연을 한다면?",
    "내가 생각하는 '감사'란 무엇인가요?",
    "우리 반 친구들과 나누고 싶은 간식은?",
    "내가 가장 좋아하는 국수 요리는?",
    "만약 내가 탐험가가 되어 정글에 간다면?",
    "나의 미래 모습은 어떤 모습일까요?",
    "내가 가장 좋아하는 튀김은?",
    "만약 내가 화가가 되어 전시회를 연다면?",
    "내가 생각하는 '성실'이란 무엇인가요?",
    "우리 반 친구들과 부르고 싶은 노래는?",
    "내가 가장 좋아하는 샐러드는?",
    "만약 내가 음악가가 되어 콘서트를 연다면?",
    "나의 오늘 기분을 날씨로 표현한다면?",
    "내가 가장 좋아하는 스프는?",
    "만약 내가 운동선수가 되어 금메달을 딴다면?",
    "내가 생각하는 '우정'이란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 요리 실습은?",
    "내가 가장 좋아하는 스테이크 굽기는?",
    "만약 내가 과학자가 되어 신약을 개발한다면?",
    "나의 꿈을 이루었을 때 가장 먼저 하고 싶은 일은?",
    "내가 가장 좋아하는 초콜릿은?",
    "만약 내가 건축가가 되어 멋진 집을 짓는다면?",
    "내가 생각하는 '책임'이란 무엇인가요?",
    "우리 반 친구들과 가고 싶은 캠핑장은?",
    "내가 가장 좋아하는 잼은?",
    "만약 내가 패션 디자이너가 되어 옷을 만든다면?",
    "나의 오늘 하루를 칭찬해 주세요.",
    "내가 가장 좋아하는 시리얼은?",
    "만약 내가 영화 감독이 되어 영화를 만든다면?",
    "내가 생각하는 '질서'란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 연극 주제는?",
    "내가 가장 좋아하는 요거트 맛은?",
    "만약 내가 사진작가가 되어 멋진 풍경을 찍는다면?",
    "나의 내일 계획은 무엇인가요?",
    "내가 가장 좋아하는 푸딩은?",
    "만약 내가 댄서가 되어 멋진 춤을 춘다면?",
    "내가 생각하는 '절약'이란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 미술 활동은?",
    "내가 가장 좋아하는 젤리는?",
    "만약 내가 정원사가 되어 예쁜 정원을 가꾼다면?",
    "나의 일주일 중에서 가장 기다려지는 요일은?",
    "내가 가장 좋아하는 쿠키는?",
    "만약 내가 동물 조련사가 되어 동물과 소통한다면?",
    "내가 생각하는 '겸손'이란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 과학 실험은?",
    "내가 가장 좋아하는 케이크는?",
    "만약 내가 고고학자가 되어 유물을 발견한다면?",
    "나의 한 달 목표는 무엇인가요?",
    "내가 가장 좋아하는 파이는?",
    "만약 내가 기상캐스터가 되어 날씨를 전한다면?",
    "내가 생각하는 '인내'란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 독서 토론 주제는?",
    "내가 가장 좋아하는 타르트는?",
    "만약 내가 수의사가 되어 아픈 동물을 치료한다면?",
    "나의 올해 목표는 무엇인가요?",
    "내가 가장 좋아하는 마카롱은?",
    "만약 내가 소방관이 되어 사람들을 구한다면?",
    "내가 생각하는 '봉사'란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 전통 놀이는?",
    "내가 가장 좋아하는 와플은?",
    "만약 내가 비행기 조종사가 되어 세계 일주를 한다면?",
    "나의 10년 후 모습은 어떨까요?",
    "내가 가장 좋아하는 크레페는?",
    "만약 내가 선장이 되어 커다란 배를 운전한다면?",
    "내가 생각하는 '존중'이란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 환경 보호 활동은?",
    "내가 가장 좋아하는 팬케이크는?",
    "만약 내가 버스 기사님이 되어 손님들을 태운다면?",
    "나의 20년 후 모습은 어떨까요?",
    "내가 가장 좋아하는 머핀은?",
    "만약 내가 지하철 기관사님이 되어 열차를 운전한다면?",
    "내가 생각하는 '공정'이란 무엇인가요?",
    "우리 반 친구들과 하고 싶은 봉사 활동은?",
    "내가 가장 좋아하는 스콘은?",
    "만약 내가 택시 기사님이 되어 손님들을 목적지까지 모신다면?",
    "나의 30년 후 모습은 어떨까요?"
  ];
  const insertTopic = db.prepare("INSERT INTO writing_topics (topic) VALUES (?)");
  topics.forEach(t => insertTopic.run(t));
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // Migrations for existing DB
  try { db.exec("ALTER TABLE students ADD COLUMN nickname TEXT"); } catch (e) {}
  try { db.exec("ALTER TABLE students ADD COLUMN avatar_url TEXT"); } catch (e) {}

  app.use(express.json());

  app.get("/api/backup/export", (req, res) => {
    try {
      const data = {
        students: db.prepare("SELECT * FROM students").all(),
        transactions: db.prepare("SELECT * FROM transactions").all(),
        jobs: db.prepare("SELECT * FROM jobs").all(),
        goals: db.prepare("SELECT * FROM goals").all(),
        certifications: db.prepare("SELECT * FROM certifications").all(),
        student_certifications: db.prepare("SELECT * FROM student_certifications").all(),
        settings: db.prepare("SELECT * FROM settings").all(),
        shop_items: db.prepare("SELECT * FROM shop_items").all(),
        stamps: db.prepare("SELECT * FROM stamps").all(),
        voting_sessions: db.prepare("SELECT * FROM voting_sessions").all(),
        voting_options: db.prepare("SELECT * FROM voting_options").all(),
        attendance: db.prepare("SELECT * FROM attendance").all(),
        writing_submissions: db.prepare("SELECT * FROM writing_submissions").all(),
      };
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "백업 생성 실패" });
    }
  });

  app.post("/api/backup/import", (req, res) => {
    const data = req.body;
    try {
      const transaction = db.transaction(() => {
        // Clear all tables
        const tables = [
          "students", "transactions", "jobs", "goals", "certifications", 
          "student_certifications", "settings", "shop_items", "stamps", 
          "voting_sessions", "voting_options", "attendance", "writing_submissions"
        ];
        tables.forEach(table => db.prepare(`DELETE FROM ${table}`).run());

        // Restore data
        if (data.students) data.students.forEach((s: any) => db.prepare("INSERT INTO students (id, student_number, name, nickname, avatar_url, pin, balance, attendance_streak, last_checkin, job_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(s.id, s.student_number, s.name, s.nickname, s.avatar_url, s.pin, s.balance, s.attendance_streak, s.last_checkin, s.job_id));
        if (data.transactions) data.transactions.forEach((t: any) => db.prepare("INSERT INTO transactions (id, student_id, amount, type, description, timestamp) VALUES (?, ?, ?, ?, ?, ?)").run(t.id, t.student_id, t.amount, t.type, t.description, t.timestamp));
        if (data.jobs) data.jobs.forEach((j: any) => db.prepare("INSERT INTO jobs (id, title, salary, description) VALUES (?, ?, ?, ?)").run(j.id, j.title, j.salary, j.description));
        if (data.goals) data.goals.forEach((g: any) => db.prepare("INSERT INTO goals (id, title, target_amount, current_amount, is_completed) VALUES (?, ?, ?, ?, ?)").run(g.id, g.title, g.target_amount, g.current_amount, g.is_completed ? 1 : 0));
        if (data.certifications) data.certifications.forEach((c: any) => db.prepare("INSERT INTO certifications (id, name, reward_amount, description) VALUES (?, ?, ?, ?)").run(c.id, c.name, c.reward_amount, c.description));
        if (data.student_certifications) data.student_certifications.forEach((sc: any) => db.prepare("INSERT INTO student_certifications (id, student_id, certification_id, awarded_at) VALUES (?, ?, ?, ?)").run(sc.id, sc.student_id, sc.certification_id, sc.awarded_at));
        if (data.settings) data.settings.forEach((s: any) => db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(s.key, s.value));
        if (data.shop_items) data.shop_items.forEach((si: any) => db.prepare("INSERT INTO shop_items (id, name, price, description, stock) VALUES (?, ?, ?, ?, ?)").run(si.id, si.name, si.price, si.description, si.stock));
        if (data.stamps) data.stamps.forEach((st: any) => db.prepare("INSERT INTO stamps (id, count, target_count) VALUES (?, ?, ?)").run(st.id, st.count, st.target_count));
        if (data.voting_sessions) data.voting_sessions.forEach((vs: any) => db.prepare("INSERT INTO voting_sessions (id, title, is_active, created_at) VALUES (?, ?, ?, ?)").run(vs.id, vs.title, vs.is_active ? 1 : 0, vs.created_at));
        if (data.voting_options) data.voting_options.forEach((vo: any) => db.prepare("INSERT INTO voting_options (id, session_id, text, votes) VALUES (?, ?, ?, ?)").run(vo.id, vo.session_id, vo.text, vo.votes));
        if (data.attendance) data.attendance.forEach((a: any) => db.prepare("INSERT INTO attendance (id, student_id, date) VALUES (?, ?, ?)").run(a.id, a.student_id, a.date));
        if (data.writing_submissions) data.writing_submissions.forEach((ws: any) => db.prepare("INSERT INTO writing_submissions (id, student_id, topic, content, date, feedback, status) VALUES (?, ?, ?, ?, ?, ?, ?)").run(ws.id, ws.student_id, ws.topic, ws.content, ws.date, ws.feedback, ws.status));
      });
      transaction();
      res.json({ success: true });
    } catch (error) {
      console.error("Import Error:", error);
      res.status(500).json({ error: "데이터 복구 실패" });
    }
  });

  app.get("/api/pets/:studentId", (req, res) => {
    const pet = db.prepare("SELECT * FROM pets WHERE student_id = ?").get(req.params.studentId);
    res.json(pet || null);
  });

  app.post("/api/pets", (req, res) => {
    const { studentId, type, name } = req.body;
    try {
      const info = db.prepare("INSERT INTO pets (student_id, type, name) VALUES (?, ?, ?)").run(studentId, type, name);
      res.json({ id: info.lastInsertRowid, studentId, type, name, level: 1, xp: 0 });
    } catch (error) {
      res.status(400).json({ error: "이미 캐릭터가 존재하거나 생성에 실패했습니다." });
    }
  });

  app.post("/api/pets/xp", (req, res) => {
    const { studentId, amount } = req.body;
    const pet = db.prepare("SELECT * FROM pets WHERE student_id = ?").get(studentId) as any;
    if (!pet) return res.status(404).json({ error: "캐릭터가 없습니다." });

    let newXp = pet.xp + amount;
    let newLevel = pet.level;
    
    // Simple level up logic: level * 100 xp needed for next level
    while (newXp >= newLevel * 100) {
      newXp -= newLevel * 100;
      newLevel++;
    }

    db.prepare("UPDATE pets SET level = ?, xp = ? WHERE student_id = ?").run(newLevel, newXp, studentId);
    res.json({ level: newLevel, xp: newXp, gained: amount });
  });

  // API Routes
  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    const settingsObj = settings.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsObj);
  });

  app.post("/api/settings", (req, res) => {
    const { currency_name, teacher_password } = req.body;
    if (currency_name) {
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('currency_name', ?)").run(currency_name);
    }
    if (teacher_password) {
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('teacher_password', ?)").run(teacher_password);
    }
    if (req.body.gemini_api_key !== undefined) {
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('gemini_api_key', ?)").run(req.body.gemini_api_key);
    }
    res.json({ success: true });
  });

  app.post("/api/auth/teacher", (req, res) => {
    const { password } = req.body;
    const setting = db.prepare("SELECT value FROM settings WHERE key = 'teacher_password'").get() as { value: string } | undefined;
    if (setting && setting.value === password) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "비밀번호가 틀렸습니다." });
    }
  });

  app.post("/api/auth/student", (req, res) => {
    const { id, pin } = req.body;
    const student = db.prepare("SELECT pin FROM students WHERE id = ?").get(id) as { pin: string };
    if (student && student.pin === pin) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "PIN 번호가 틀렸습니다." });
    }
  });

  app.post("/api/students/pin", (req, res) => {
    const { id, pin } = req.body;
    db.prepare("UPDATE students SET pin = ? WHERE id = ?").run(pin, id);
    res.json({ success: true });
  });

  // Jobs API
  app.get("/api/jobs", (req, res) => {
    const jobs = db.prepare("SELECT * FROM jobs").all();
    res.json(jobs);
  });

  app.post("/api/jobs", (req, res) => {
    const { title, salary, description } = req.body;
    db.prepare("INSERT INTO jobs (title, salary, description) VALUES (?, ?, ?)").run(title, salary, description);
    res.json({ success: true });
  });

  app.post("/api/students/assign-job", (req, res) => {
    const { studentId, jobId } = req.body;
    db.prepare("UPDATE students SET job_id = ? WHERE id = ?").run(jobId, studentId);
    res.json({ success: true });
  });

  // Class Goals API
  app.get("/api/goals", (req, res) => {
    const goals = db.prepare("SELECT * FROM class_goals").all();
    res.json(goals);
  });

  app.post("/api/goals", (req, res) => {
    const { title, target_amount } = req.body;
    db.prepare("INSERT INTO class_goals (title, target_amount) VALUES (?, ?)").run(title, target_amount);
    res.json({ success: true });
  });

  app.post("/api/goals/contribute", (req, res) => {
    const { goalId, amount } = req.body;
    db.prepare("UPDATE class_goals SET current_amount = current_amount + ? WHERE id = ?").run(amount, goalId);
    res.json({ success: true });
  });

  // Daily Attendance Check-in
  app.post("/api/students/checkin", (req, res) => {
    const { studentId } = req.body;
    const today = new Date().toISOString().split('T')[0];
    
    const existing = db.prepare("SELECT * FROM attendance WHERE student_id = ? AND date = ?").get(studentId, today);
    if (existing) {
      return res.status(400).json({ error: "이미 오늘 출석 체크를 했습니다." });
    }

    db.prepare("INSERT INTO attendance (student_id, date) VALUES (?, ?)").run(studentId, today);
    
    // Reward for attendance
    const rewardAmount = 50;
    db.prepare("UPDATE students SET balance = balance + ?, last_checkin = ? WHERE id = ?").run(rewardAmount, today, studentId);
    db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, 'reward', '일일 등교 보상')").run(studentId, rewardAmount);
    
    res.json({ success: true, reward: rewardAmount });
  });

  // Random Event
  app.get("/api/random-event", (req, res) => {
    const events = [
      { title: "대청소의 날", description: "교실을 깨끗이 청소하면 모두에게 100 보너스!", type: "info" },
      { title: "독서왕 탄생", description: "오늘 책을 가장 많이 읽은 친구에게 300 보상!", type: "info" },
      { title: "급식 매너왕", description: "급식을 남기지 않고 바르게 먹으면 50 보상!", type: "info" },
      { title: "깜짝 퀴즈", description: "선생님의 퀴즈를 맞히면 200 보상!", type: "info" }
    ];
    const randomEvent = events[Math.floor(Math.random() * events.length)];
    res.json(randomEvent);
  });

  // Class Stamps API
  app.get("/api/stamps", (req, res) => {
    const stamps = db.prepare("SELECT * FROM class_stamps LIMIT 1").get();
    res.json(stamps);
  });

  app.post("/api/stamps/add", (req, res) => {
    const { amount = 1, rewardAmount = 100 } = req.body;
    
    // 1. Increment stamps
    db.prepare("UPDATE class_stamps SET count = count + ?").run(amount);
    
    // 2. Reward all students
    const students = db.prepare("SELECT id FROM students").all() as { id: number }[];
    const updateBalance = db.prepare("UPDATE students SET balance = balance + ? WHERE id = ?");
    const insertTx = db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, 'reward', '학급 도장 획득 보상')");

    const transaction = db.transaction((ids: number[]) => {
      for (const id of ids) {
        updateBalance.run(rewardAmount, id);
        insertTx.run(id, rewardAmount);
      }
    });

    transaction(students.map(s => s.id));
    
    res.json({ success: true });
  });

  app.post("/api/stamps/reset", (req, res) => {
    db.prepare("UPDATE class_stamps SET count = 0").run();
    res.json({ success: true });
  });

  // Voting API
  app.get("/api/voting", (req, res) => {
    const sessions = db.prepare("SELECT * FROM voting_sessions WHERE is_active = 1").all() as any[];
    const result = sessions.map(session => {
      const options = db.prepare("SELECT * FROM voting_options WHERE session_id = ?").all();
      return { ...session, options };
    });
    res.json(result);
  });

  app.post("/api/voting", (req, res) => {
    const { title, options } = req.body; // options: string[]
    
    const transaction = db.transaction(() => {
      // Deactivate old sessions
      db.prepare("UPDATE voting_sessions SET is_active = 0").run();
      
      const sessionInfo = db.prepare("INSERT INTO voting_sessions (title) VALUES (?)").run(title);
      const sessionId = sessionInfo.lastInsertRowid;
      
      const insertOption = db.prepare("INSERT INTO voting_options (session_id, text) VALUES (?, ?)");
      for (const opt of options) {
        insertOption.run(sessionId, opt);
      }
    });
    
    transaction();
    res.json({ success: true });
  });

  app.post("/api/voting/vote", (req, res) => {
    const { studentId, sessionId, optionId } = req.body;
    
    try {
      const transaction = db.transaction(() => {
        db.prepare("INSERT INTO student_votes (student_id, session_id, option_id) VALUES (?, ?, ?)").run(studentId, sessionId, optionId);
        db.prepare("UPDATE voting_options SET votes = votes + 1 WHERE id = ?").run(optionId);
      });
      transaction();
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ error: "이미 투표하셨거나 잘못된 요청입니다." });
    }
  });

  app.post("/api/voting/close", (req, res) => {
    const { sessionId } = req.body;
    db.prepare("UPDATE voting_sessions SET is_active = 0 WHERE id = ?").run(sessionId);
    res.json({ success: true });
  });

  // Certification API
  app.get("/api/certifications", (req, res) => {
    const certs = db.prepare("SELECT * FROM certifications").all();
    res.json(certs);
  });

  app.post("/api/certifications", (req, res) => {
    const { name, reward_amount, description } = req.body;
    db.prepare("INSERT INTO certifications (name, reward_amount, description) VALUES (?, ?, ?)").run(name, reward_amount, description);
    res.json({ success: true });
  });

  app.get("/api/students/:id/certifications", (req, res) => {
    const { id } = req.params;
    const certs = db.prepare(`
      SELECT c.*, sc.awarded_at 
      FROM certifications c 
      JOIN student_certifications sc ON c.id = sc.certification_id 
      WHERE sc.student_id = ?
    `).all(id);
    res.json(certs);
  });

  app.post("/api/certifications/award", (req, res) => {
    const { studentId, certificationId } = req.body;
    
    const cert = db.prepare("SELECT * FROM certifications WHERE id = ?").get(certificationId) as any;
    if (!cert) return res.status(404).json({ error: "자격증 정보를 찾을 수 없습니다." });

    try {
      const transaction = db.transaction(() => {
        db.prepare("INSERT INTO student_certifications (student_id, certification_id) VALUES (?, ?)").run(studentId, certificationId);
        db.prepare("UPDATE students SET balance = balance + ? WHERE id = ?").run(cert.reward_amount, studentId);
        db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, 'reward', ?)").run(
          studentId, 
          cert.reward_amount, 
          `${cert.name} 자격증 취득 보상`
        );
      });

      transaction();
      res.json({ success: true });
    } catch (err: any) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: "이미 취득한 자격증입니다." });
      } else {
        res.status(500).json({ error: "서버 오류가 발생했습니다." });
      }
    }
  });

  app.get("/api/students", (req, res) => {
    const students = db.prepare("SELECT * FROM students ORDER BY student_number ASC").all();
    res.json(students);
  });

  app.post("/api/students/import", (req, res) => {
    const { students } = req.body; // Array of { student_number, name }
    
    const insert = db.prepare("INSERT INTO students (student_number, name, balance) VALUES (?, ?, 0)");
    const deleteOld = db.prepare("DELETE FROM students");
    
    const transaction = db.transaction((list: any[]) => {
      deleteOld.run();
      for (const s of list) {
        insert.run(s.student_number, s.name);
      }
    });

    transaction(students);
    res.json({ success: true });
  });

  app.post("/api/students", (req, res) => {
    const { name, student_number } = req.body;
    const info = db.prepare("INSERT INTO students (student_number, name, balance) VALUES (?, ?, ?)").run(student_number, name, 0);
    res.json({ id: info.lastInsertRowid, name, student_number, balance: 0 });
  });

  app.post("/api/reward", (req, res) => {
    const { studentIds, amount, description } = req.body;
    const updateBalance = db.prepare("UPDATE students SET balance = balance + ? WHERE id = ?");
    const insertTx = db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, 'reward', ?)");

    const transaction = db.transaction((ids: number[]) => {
      for (const id of ids) {
        updateBalance.run(amount, id);
        insertTx.run(id, amount, description);
      }
    });

    transaction(studentIds);
    res.json({ success: true });
  });

  app.post("/api/spend", (req, res) => {
    const { studentId, amount, description } = req.body;
    const student = db.prepare("SELECT balance FROM students WHERE id = ?").get() as { balance: number };
    
    if (student.balance < amount) {
      return res.status(400).json({ error: "잔액이 부족합니다." });
    }

    const updateBalance = db.prepare("UPDATE students SET balance = balance - ? WHERE id = ?");
    const insertTx = db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, 'spend', ?)");

    const transaction = db.transaction(() => {
      updateBalance.run(amount, studentId);
      insertTx.run(studentId, amount, description);
    });

    transaction();
    res.json({ success: true });
  });

  app.get("/api/transactions/:studentId", (req, res) => {
    const txs = db.prepare("SELECT * FROM transactions WHERE student_id = ? ORDER BY timestamp DESC LIMIT 20").all(req.params.studentId);
    res.json(txs);
  });

  app.post("/api/students/update-profile", (req, res) => {
    const { studentId, nickname, avatarUrl } = req.body;
    try {
      db.prepare("UPDATE students SET nickname = ?, avatar_url = ? WHERE id = ?").run(nickname, avatarUrl, studentId);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "프로필 업데이트 실패" });
    }
  });

  app.post("/api/students/update-pin", (req, res) => {
    const { studentId, oldPin, newPin } = req.body;
    const student = db.prepare("SELECT pin FROM students WHERE id = ?").get(studentId) as { pin: string };
    
    if (!student || student.pin !== oldPin) {
      return res.status(401).json({ error: "기존 PIN 번호가 일치하지 않습니다." });
    }
    
    db.prepare("UPDATE students SET pin = ? WHERE id = ?").run(newPin, studentId);
    res.json({ success: true });
  });

  // Writing Mission Endpoints
  app.get("/api/writing/topic", (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    // Use date to pick a topic consistently for everyone today
    const dateHash = today.split('-').reduce((acc, part) => acc + parseInt(part), 0);
    const topics = db.prepare("SELECT * FROM writing_topics").all() as { id: number, topic: string }[];
    if (topics.length === 0) return res.status(404).json({ error: "No topics found" });
    const topic = topics[dateHash % topics.length];
    res.json(topic);
  });

  app.get("/api/writing/status/:studentId", (req, res) => {
    const { studentId } = req.params;
    const today = new Date().toISOString().split('T')[0];
    const submission = db.prepare("SELECT * FROM writing_submissions WHERE student_id = ? AND date = ?").get(studentId, today);
    res.json({ completed: !!submission, submission });
  });

  app.post("/api/writing/submit", (req, res) => {
    const { studentId, topicId, content, feedback, rewardAmount } = req.body;
    const today = new Date().toISOString().split('T')[0];
    
    try {
      const transaction = db.transaction(() => {
        db.prepare("INSERT INTO writing_submissions (student_id, topic_id, content, feedback, date) VALUES (?, ?, ?, ?, ?)").run(studentId, topicId, content, feedback, today);
        db.prepare("UPDATE students SET balance = balance + ? WHERE id = ?").run(rewardAmount, studentId);
        db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, 'reward', ?)").run(studentId, rewardAmount, "오늘의 글쓰기 미션 완료");
      });
      transaction();
      res.json({ success: true });
    } catch (err) {
      console.error("Submit Error:", err);
      res.status(500).json({ error: "제출 실패" });
    }
  });

  app.post("/api/transfer", (req, res) => {
    const { fromId, toId, amount, description } = req.body;
    
    if (fromId === toId) {
      return res.status(400).json({ error: "자기 자신에게는 보낼 수 없습니다." });
    }

    const fromStudent = db.prepare("SELECT balance, name FROM students WHERE id = ?").get(fromId) as { balance: number, name: string };
    const toStudent = db.prepare("SELECT name FROM students WHERE id = ?").get(toId) as { name: string };

    if (!fromStudent || !toStudent) {
      return res.status(404).json({ error: "학생 정보를 찾을 수 없습니다." });
    }

    if (fromStudent.balance < amount) {
      return res.status(400).json({ error: "잔액이 부족합니다." });
    }

    const updateFrom = db.prepare("UPDATE students SET balance = balance - ? WHERE id = ?");
    const updateTo = db.prepare("UPDATE students SET balance = balance + ? WHERE id = ?");
    const insertTx = db.prepare("INSERT INTO transactions (student_id, amount, type, description) VALUES (?, ?, ?, ?)");

    const transaction = db.transaction(() => {
      updateFrom.run(amount, fromId);
      updateTo.run(amount, toId);
      insertTx.run(fromId, amount, 'transfer_out', `${toStudent.name}님에게 송금: ${description}`);
      insertTx.run(toId, amount, 'transfer_in', `${fromStudent.name}님으로부터 송금: ${description}`);
    });

    try {
      transaction();
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "송금 실패" });
    }
  });

  app.get("/api/writing/submissions", (req, res) => {
    const submissions = db.prepare(`
      SELECT ws.*, s.name as student_name, s.student_number, wt.topic
      FROM writing_submissions ws
      JOIN students s ON ws.student_id = s.id
      JOIN writing_topics wt ON ws.topic_id = wt.id
      ORDER BY ws.date DESC
    `).all();
    res.json(submissions);
  });

  app.post("/api/stamps/settings", (req, res) => {
    const { targetCount } = req.body;
    db.prepare("UPDATE class_stamps SET target_count = ?").run(targetCount);
    res.json({ success: true });
  });

  app.post("/api/goals/update", (req, res) => {
    const { id, title, target_amount } = req.body;
    db.prepare("UPDATE class_goals SET title = ?, target_amount = ? WHERE id = ?").run(title, target_amount, id);
    res.json({ success: true });
  });

  app.get("/api/transactions/all/:studentId", (req, res) => {
    const txs = db.prepare("SELECT * FROM transactions WHERE student_id = ? ORDER BY timestamp DESC").all(req.params.studentId);
    res.json(txs);
  });

  app.get("/api/shop", (req, res) => {
    const items = db.prepare("SELECT * FROM shop_items").all();
    res.json(items);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
