import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Wallet, 
  ShoppingBag, 
  CheckCircle2, 
  TrendingUp, 
  Plus, 
  History,
  Award,
  Vote,
  ArrowRightLeft,
  Sparkles,
  ChevronRight,
  User as UserIcon,
  Settings as SettingsIcon,
  Upload,
  Coins,
  Smile,
  BookOpen,
  Target,
  FileText,
  Medal,
  X,
  Lock,
  Share2,
  FileSpreadsheet,
  Download,
  HelpCircle,
  Edit3,
  Send,
  Cloud,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Papa from 'papaparse';
import { Student, ShopItem, Transaction, Job, ClassGoal, StampData, VotingSession, Certification, StudentCertification, Pet } from './types';
import { generateEncouragement, analyzeEconomy, evaluateWriting } from './services/geminiService';

const IScreamLogo = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-1 ${className}`}>
    <span className="text-2xl font-black text-[#444] tracking-tighter">i-Scream</span>
    <div className="w-7 h-7 bg-[#F27D26] rounded-full flex items-center justify-center text-white text-[16px] font-black shadow-sm ml-1">
      S
    </div>
  </div>
);

export default function App() {
  const [view, setView] = useState<'teacher' | 'student'>('teacher');
  const [activeTab, setActiveTab] = useState<'wallet' | 'shop' | 'stats' | 'settings' | 'guide'>('wallet');
  const [students, setStudents] = useState<Student[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [aiMessage, setAiMessage] = useState<string>("");
  const [currencyName, setCurrencyName] = useState<string>("미소");
  const [geminiApiKey, setGeminiApiKey] = useState<string>("");
  const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [goals, setGoals] = useState<ClassGoal[]>([]);
  const [stamps, setStamps] = useState<StampData | null>(null);
  const [stampRewardAmount, setStampRewardAmount] = useState<number>(100);
  const [votingSessions, setVotingSessions] = useState<VotingSession[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [studentCertifications, setStudentCertifications] = useState<StudentCertification[]>([]);
  const [pet, setPet] = useState<Pet | null>(null);
  const [randomEvent, setRandomEvent] = useState<{ title: string, description: string, type: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [isTeacherAuth, setIsTeacherAuth] = useState(false);
  const [isStudentAuth, setIsStudentAuth] = useState(false);
  const [showPinChangeModal, setShowPinChangeModal] = useState(false);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [showPetCreateModal, setShowPetCreateModal] = useState(false);
  const [showWritingModal, setShowWritingModal] = useState(false);
  const [writingTopic, setWritingTopic] = useState<{ id: number, topic: string } | null>(null);
  const [writingContent, setWritingContent] = useState("");
  const [writingStatus, setWritingStatus] = useState<{ completed: boolean, submission?: any } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [editNickname, setEditNickname] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingStudent, setPendingStudent] = useState<Student | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferTargetId, setTransferTargetId] = useState<number | "">("");
  const [transferAmount, setTransferAmount] = useState<number | "">("");
  const [transferDescription, setTransferDescription] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [transactionMonth, setTransactionMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [showStudentHistoryModal, setShowStudentHistoryModal] = useState(false);
  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);
  const [writingSubmissions, setWritingSubmissions] = useState<any[]>([]);
  const [showWritingSubmissionsModal, setShowWritingSubmissionsModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<ClassGoal | null>(null);
  const [showGoalEditModal, setShowGoalEditModal] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, shopRes, settingsRes, jobsRes, goalsRes, eventRes, stampsRes, votingRes, certsRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/shop'),
        fetch('/api/settings'),
        fetch('/api/jobs'),
        fetch('/api/goals'),
        fetch('/api/random-event'),
        fetch('/api/stamps'),
        fetch('/api/voting'),
        fetch('/api/certifications')
      ]);
      const studentsData = await studentsRes.json();
      const shopData = await shopRes.json();
      const settingsData = await settingsRes.json();
      const jobsData = await jobsRes.json();
      const goalsData = await goalsRes.json();
      const eventData = await eventRes.json();
      const stampsData = await stampsRes.json();
      const votingData = await votingRes.json();
      const certsData = await certsRes.json();
      
      setStudents(studentsData);
      setShopItems(shopData);
      setJobs(jobsData);
      setGoals(goalsData);
      setRandomEvent(eventData);
      setStamps(stampsData);
      setVotingSessions(votingData);
      setCertifications(certsData);

      if (settingsData.currency_name) {
        setCurrencyName(settingsData.currency_name);
      }
      if (settingsData.gemini_api_key) {
        setGeminiApiKey(settingsData.gemini_api_key);
      } else if (isTeacherAuth) {
        setShowSetupModal(true);
      }
      
      if (studentsData.length > 0) {
        const msg = await analyzeEconomy(studentsData, settingsData.currency_name || "미소", settingsData.gemini_api_key || "");
        setAiMessage(msg);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateCurrencyName = async (newName: string) => {
    setCurrencyName(newName);
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currency_name: newName })
    });
  };

  const updateTeacherPassword = async (newPassword: string) => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacher_password: newPassword })
    });
    alert("선생님 비밀번호가 변경되었습니다.");
  };

  const updateGeminiApiKey = async (newKey: string) => {
    setGeminiApiKey(newKey);
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gemini_api_key: newKey })
    });
    if (newKey) setShowSetupModal(false);
  };

  const handleExportData = async () => {
    try {
      const res = await fetch('/api/backup/export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `classbank_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      showToast("데이터 백업 파일이 다운로드되었습니다.");
    } catch (err) {
      showToast("백업 생성 중 오류가 발생했습니다.", "error");
    }
  };

  const handleImportData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm("데이터를 복구하면 현재 모든 데이터가 삭제되고 백업 파일의 내용으로 대체됩니다. 계속하시겠습니까?")) {
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        const res = await fetch('/api/backup/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (res.ok) {
          showToast("데이터가 성공적으로 복구되었습니다. 페이지를 새로고침합니다.");
          setTimeout(() => window.location.reload(), 1500);
        } else {
          showToast("데이터 복구에 실패했습니다.", "error");
        }
      } catch (err) {
        showToast("파일 형식이 올바르지 않습니다.", "error");
      }
    };
    reader.readAsText(file);
  };

 const handleTeacherLogin = async () => {
    // 1. 초기 비밀번호 '1234'로 로그인을 시도합니다.
    // (서버가 응답하지 않는 상황을 대비해 브라우저에서 직접 확인합니다.)
    if (authPassword === "1234") { 
      setIsTeacherAuth(true);
      setAuthPassword("");
      
      // 2. 로그인 성공 후 서버 데이터를 가져오려 시도합니다.
      try {
        const settingsRes = await fetch('/api/settings');
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          
          // 기존에 설정된 화폐 이름이나 API 키가 있다면 불러옵니다.
          if (settingsData.currency_name) setCurrencyName(settingsData.currency_name);
          if (settingsData.gemini_api_key) {
            setGeminiApiKey(settingsData.gemini_api_key);
          } else {
            // API 키가 없다면 바로 입력창(SetupModal)을 띄웁니다.
            setShowSetupModal(true);
          }
        } else {
          // 서버 응답이 없으면(404 등) 신규 사용자로 간주하고 설정창을 띄웁니다.
          setShowSetupModal(true);
        }
        
        fetchData(); // 학생 명단 등 나머지 데이터 로드 시도
      } catch (e) {
        // 서버와 연결이 완전히 안 되는 배포 환경에서도 설정창은 띄워줍니다.
        console.error("서버 연결 실패 - 로컬 모드로 전환");
        setShowSetupModal(true);
      }
      
      showToast("선생님 환영합니다! ✨");
    } else {
      alert("비밀번호가 틀렸습니다. (초기 비밀번호: 1234)");
    }
  };

  const handleStudentLogin = async () => {
    if (!pendingStudent) return;
    const res = await fetch('/api/auth/student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: pendingStudent.id, pin: authPin })
    });
    if (res.ok) {
      setIsStudentAuth(true);
      setSelectedStudent(pendingStudent);
      fetchTransactions(pendingStudent.id);
      fetchCertifications(pendingStudent.id);
      fetchPet(pendingStudent.id);
      setAuthPin("");
      setShowAuthModal(false);
      
      // Non-blocking AI message
      generateEncouragement(pendingStudent.name, pendingStudent.balance, currencyName, geminiApiKey)
        .then(msg => setAiMessage(msg))
        .catch(err => console.error(err));
    } else {
      alert("PIN 번호가 틀렸습니다.");
    }
  };

  const handleUpdateProfile = async () => {
    if (!selectedStudent) return;
    const res = await fetch('/api/students/update-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        studentId: selectedStudent.id, 
        nickname: editNickname, 
        avatarUrl: editAvatarUrl 
      })
    });
    if (res.ok) {
      showToast("프로필이 업데이트되었습니다.");
      setShowProfileEditModal(false);
      fetchData();
      // Update local selected student
      setSelectedStudent({ ...selectedStudent, nickname: editNickname, avatar_url: editAvatarUrl });
    } else {
      showToast("업데이트 실패", "error");
    }
  };

  const fetchWritingTopic = async () => {
    const res = await fetch('/api/writing/topic');
    if (res.ok) {
      const data = await res.json();
      setWritingTopic(data);
    }
  };

  const fetchWritingStatus = async (studentId: number) => {
    const res = await fetch(`/api/writing/status/${studentId}`);
    if (res.ok) {
      const data = await res.json();
      setWritingStatus(data);
    }
  };

  const handleWritingSubmit = async () => {
    if (!selectedStudent || !writingTopic || !writingContent) return;
    
    setIsEvaluating(true);
    try {
      const evaluation = await evaluateWriting(writingTopic.topic, writingContent, geminiApiKey);
      
      if (evaluation.status === 'PASS') {
        const res = await fetch('/api/writing/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: selectedStudent.id,
            topicId: writingTopic.id,
            content: writingContent,
            feedback: evaluation.feedback,
            rewardAmount: 100
          })
        });
        
        if (res.ok) {
          showToast("🎉 글쓰기 미션 성공! 100 보상을 받았습니다.");
          alert(`선생님의 피드백: ${evaluation.feedback}`);
          setShowWritingModal(false);
          fetchData();
          fetchWritingStatus(selectedStudent.id);
          fetchTransactions(selectedStudent.id);
          setWritingContent("");
          gainXp(50);
        }
      } else {
        alert(`조금 더 정성껏 써볼까요? \n\n선생님의 조언: ${evaluation.feedback}`);
      }
    } catch (error) {
      showToast("평가 중 오류가 발생했습니다.", "error");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleReward = async (ids: number[], amount: number, desc: string) => {
    await fetch('/api/reward', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentIds: ids, amount, description: desc })
    });
    showToast(`${ids.length}명의 학생에게 보상을 지급했습니다.`);
    fetchData();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const importedStudents = results.data.map((row: any) => ({
          student_number: parseInt(row['번호'] || row['number'] || row['no']),
          name: row['이름'] || row['name']
        })).filter(s => !isNaN(s.student_number) && s.name);

        if (importedStudents.length > 0) {
          setIsImporting(true);
          await fetch('/api/students/import', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ students: importedStudents })
          });
          setIsImporting(false);
          fetchData();
          alert(`${importedStudents.length}명의 학생 명단을 불러왔습니다!`);
        } else {
          alert("파일 형식이 올바르지 않습니다. '번호'와 '이름' 컬럼이 필요합니다.");
        }
      }
    });
  };

  const handleSpend = async (studentId: number, amount: number, desc: string) => {
    const res = await fetch('/api/spend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, amount, description: desc })
    });
    if (res.ok) {
      fetchData();
      if (selectedStudent?.id === studentId) {
        fetchTransactions(studentId);
      }
    } else {
      alert("잔액이 부족합니다!");
    }
  };

  const fetchTransactions = async (id: number) => {
    const res = await fetch(`/api/transactions/${id}`);
    const data = await res.json();
    setTransactions(data);
  };

  const fetchAllTransactions = async (id: number) => {
    const res = await fetch(`/api/transactions/all/${id}`);
    const data = await res.json();
    setAllTransactions(data);
  };

  const fetchWritingSubmissions = async () => {
    const res = await fetch('/api/writing/submissions');
    const data = await res.json();
    setWritingSubmissions(data);
  };

  const handleTransfer = async () => {
    if (!selectedStudent || !transferTargetId || !transferAmount || !transferDescription) {
      showToast("모든 정보를 입력해주세요.", "error");
      return;
    }

    if (transferAmount > selectedStudent.balance) {
      showToast("잔액이 부족합니다.", "error");
      return;
    }

    setIsTransferring(true);
    try {
      const res = await fetch('/api/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromId: selectedStudent.id,
          toId: transferTargetId,
          amount: transferAmount,
          description: transferDescription
        })
      });

      if (res.ok) {
        showToast("송금이 완료되었습니다! 💸");
        setShowTransferModal(false);
        setTransferTargetId("");
        setTransferAmount("");
        setTransferDescription("");
        fetchData();
        fetchAllTransactions(selectedStudent.id);
        // Update local balance
        setSelectedStudent({ ...selectedStudent, balance: selectedStudent.balance - Number(transferAmount) });
      } else {
        const err = await res.json();
        showToast(err.error || "송금 실패", "error");
      }
    } catch (err) {
      showToast("서버 오류", "error");
    } finally {
      setIsTransferring(false);
    }
  };

  const updateStampTarget = async (target: number) => {
    await fetch('/api/stamps/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetCount: target })
    });
    showToast("도장 목표가 수정되었습니다.");
    fetchData();
  };

  const handleUpdateGoal = async (id: number, title: string, target: number) => {
    await fetch('/api/goals/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, target_amount: target })
    });
    showToast("학급 목표가 수정되었습니다.");
    setShowGoalEditModal(false);
    fetchData();
  };

  const fetchCertifications = async (id: number) => {
    const res = await fetch(`/api/students/${id}/certifications`);
    const data = await res.json();
    setStudentCertifications(data);
  };

  const fetchPet = async (studentId: number) => {
    const res = await fetch(`/api/pets/${studentId}`);
    const data = await res.json();
    setPet(data);
  };

  const handleCreatePet = async (type: string, name: string) => {
    if (!selectedStudent) return;
    const res = await fetch('/api/pets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selectedStudent.id, type, name })
    });
    if (res.ok) {
      const data = await res.json();
      setPet(data);
      showToast("나만의 캐릭터가 생성되었습니다!");
    }
  };

  const gainXp = async (amount: number) => {
    if (!selectedStudent || !pet) return;
    const res = await fetch('/api/pets/xp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selectedStudent.id, amount })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.level > pet.level) {
        showToast(`레벨 업! 캐릭터가 레벨 ${data.level}이 되었습니다! 🎉`);
      }
      setPet({ ...pet, level: data.level, xp: data.xp });
    }
  };

  const selectStudent = (student: Student) => {
    setPendingStudent(student);
    setShowAuthModal(true);
    setAuthPin("");
    fetchWritingTopic();
    fetchWritingStatus(student.id);
  };

  const handleLogout = () => {
    setIsTeacherAuth(false);
    setIsStudentAuth(false);
    setSelectedStudent(null);
    setAiMessage("");
  };
  const handleCheckin = async () => {
    if (!selectedStudent) return;
    const res = await fetch('/api/students/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selectedStudent.id })
    });
    if (res.ok) {
      const data = await res.json();
      showToast(`🎉 출석 체크 완료! ${data.reward}${currencyName} 보상을 받았습니다.`);
      fetchData();
      fetchTransactions(selectedStudent.id);
      if (selectedStudent) {
        const updatedStudent = { ...selectedStudent, balance: selectedStudent.balance + data.reward };
        setSelectedStudent(updatedStudent);
      }
      gainXp(30);
    } else {
      const error = await res.json();
      showToast(error.error, 'error');
    }
  };

  const handlePinChange = async () => {
    if (!selectedStudent) return;
    if (newPin.length !== 4) {
      showToast("새 PIN 번호는 4자리여야 합니다.", "error");
      return;
    }
    const res = await fetch('/api/students/update-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selectedStudent.id, oldPin, newPin })
    });
    if (res.ok) {
      showToast("PIN 번호가 성공적으로 변경되었습니다.");
      setShowPinChangeModal(false);
      setOldPin("");
      setNewPin("");
    } else {
      const data = await res.json();
      showToast(data.error || "PIN 번호 변경에 실패했습니다.", "error");
    }
  };

  const handlePinReset = async (studentId: number, studentName: string) => {
    if (confirm(`${studentName} 학생의 PIN 번호를 '0000'으로 초기화할까요?`)) {
      const res = await fetch('/api/students/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: studentId, pin: '0000' })
      });
      if (res.ok) {
        showToast("PIN 번호가 '0000'으로 초기화되었습니다.");
      }
    }
  };

  const handleExportCSV = () => {
    if (students.length === 0) return;
    
    const headers = ["번호", "이름", "잔액", "출석횟수", "직업"];
    const rows = students.map(s => [
      s.student_number,
      s.name,
      s.balance,
      s.attendance_streak,
      jobs.find(j => j.id === s.job_id)?.title || "없음"
    ]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");
    
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `classbank_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSample = () => {
    const csvContent = "번호,이름\n1,홍길동\n2,김철수\n3,이영희";
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "학급명단_샘플.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const contributeToGoal = async (goalId: number, amount: number) => {
    if (!selectedStudent || selectedStudent.balance < amount) {
      alert("잔액이 부족합니다!");
      return;
    }
    
    // First spend from student
    const spendRes = await fetch('/api/spend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selectedStudent.id, amount, description: "학급 목표 기부" })
    });

    if (spendRes.ok) {
      await fetch('/api/goals/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId, amount })
      });
      fetchData();
      fetchTransactions(selectedStudent.id);
      alert("기부해주셔서 감사합니다!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  // Teacher Login Screen
  if (view === 'teacher' && !isTeacherAuth) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl w-full max-w-sm text-center"
        >
          <div className="w-16 h-16 bg-orange-500 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-orange-100">
            <SettingsIcon size={32} />
          </div>
          <h2 className="text-2xl font-black text-gray-800 mb-2">선생님 로그인</h2>
          <p className="text-sm text-gray-400 font-bold mb-8">비밀번호를 입력해주세요<br/><span className="text-[10px] text-orange-400">(초기 비밀번호: 1234)</span></p>
          <input 
            type="password" 
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTeacherLogin()}
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-center text-lg font-black tracking-widest focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all mb-4"
            placeholder="••••"
          />
          <button 
            onClick={handleTeacherLogin}
            className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
          >
            로그인하기
          </button>
          <button 
            onClick={() => setView('student')}
            className="mt-6 text-sm font-bold text-gray-400 hover:text-orange-600 transition-colors"
          >
            학생 모드로 돌아가기
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row font-sans selection:bg-orange-100 selection:text-orange-900">
      <AnimatePresence>
        {showSetupModal && (
          <div className="fixed inset-0 bg-gray-900/95 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl flex flex-col md:flex-row gap-10"
            >
              <div className="flex-1 text-center md:text-left">
                <div className="w-16 h-16 bg-purple-100 rounded-[1.5rem] flex items-center justify-center text-purple-600 mx-auto md:mx-0 mb-6">
                  <Sparkles size={32} />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-4">AI 학급 경영 시작하기</h2>
                <p className="text-gray-500 font-bold mb-8 leading-relaxed text-sm">
                  이 앱은 Google Gemini AI를 사용하여 작동합니다. 계속하려면 선생님의 <b>Gemini API 키</b>를 입력해주세요.
                </p>
                
                <div className="space-y-6">
                  <div className="text-left">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block ml-2">Gemini API Key</label>
                    <input 
                      type="password" 
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-mono focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all"
                      placeholder="API 키를 입력하세요"
                    />
                  </div>
                  
                  <button 
                    onClick={() => updateGeminiApiKey(geminiApiKey)}
                    disabled={!geminiApiKey}
                    className={`w-full py-4 rounded-2xl font-black text-lg shadow-xl transition-all ${
                      geminiApiKey ? 'bg-purple-600 text-white shadow-purple-100 neo-button' : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                    }`}
                  >
                    설정 완료 및 시작하기
                  </button>
                  
                  <p className="text-[10px] text-gray-400 font-bold">
                    API 키가 없으신가요? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-purple-600 underline">여기에서 무료로 발급</a>받을 수 있습니다.
                  </p>
                </div>
              </div>

              <div className="flex-1 bg-gray-50 rounded-[2rem] p-8 text-left border border-gray-100">
                <h3 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
                  <HelpCircle size={20} className="text-orange-500" />
                  빠른 시작 가이드
                </h3>
                <ul className="space-y-4 text-xs font-bold text-gray-600">
                  <li className="flex gap-2">
                    <span className="text-orange-500">01.</span>
                    <span><b>학생 명단 등록:</b> '학생 관리' 탭에서 학생들을 등록하거나 엑셀로 한 번에 불러오세요.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-orange-500">02.</span>
                    <span><b>화폐 설정:</b> '설정' 탭에서 우리 반만의 화폐 이름(예: 미소, 포인트)을 정하세요.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-orange-500">03.</span>
                    <span><b>AI 격려:</b> API 키를 등록하면 학생들이 로그인할 때마다 AI 선생님이 따뜻한 격려를 건넵니다.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-orange-500">04.</span>
                    <span><b>데이터 백업:</b> 소중한 데이터는 '설정' 탭에서 언제든 파일로 백업해둘 수 있습니다.</span>
                  </li>
                </ul>
                <div className="mt-6 p-4 bg-white rounded-xl border border-gray-100 text-[10px] text-gray-400">
                  초기 선생님 비밀번호는 <b>1234</b>이며, 로그인 후 설정 탭에서 변경 가능합니다.
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl font-black text-white flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-gray-900' : 'bg-red-500'
            }`}
          >
            {toast.type === 'success' ? <Sparkles size={20} className="text-orange-400" /> : <X size={20} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Student Login Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-[2.5rem] w-full max-w-sm text-center shadow-2xl"
          >
            <div className="w-16 h-16 bg-orange-100 rounded-3xl flex items-center justify-center text-orange-600 mx-auto mb-6">
              <Users size={32} />
            </div>
            <h2 className="text-2xl font-black text-gray-800 mb-2">{pendingStudent?.name} 통장</h2>
            <p className="text-sm text-gray-400 font-bold mb-8">PIN 번호 4자리를 입력하세요</p>
            <input 
              type="password" 
              maxLength={4}
              value={authPin}
              onChange={(e) => setAuthPin(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStudentLogin()}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-center text-2xl font-black tracking-[1em] focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all mb-6"
              placeholder="••••"
              autoFocus
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setShowAuthModal(false)}
                className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-black"
              >
                취소
              </button>
              <button 
                onClick={handleStudentLogin}
                className="flex-2 bg-orange-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
              >
                확인
              </button>
            </div>
            <div className="mt-6 space-y-1">
              <p className="text-xs text-gray-300 font-medium">초기 비밀번호는 0000입니다</p>
              <p className="text-[10px] text-gray-400 font-bold">로그인 후 프로필 설정에서 변경할 수 있어요!</p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center text-white">
                <Send size={24} />
              </div>
              <h2 className="text-2xl font-black text-gray-800">송금하기 (기부)</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block ml-2">받는 친구</label>
                <select 
                  value={transferTargetId}
                  onChange={(e) => setTransferTargetId(Number(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                >
                  <option value="">친구를 선택하세요</option>
                  {students.filter(s => s.id !== selectedStudent?.id).map(s => (
                    <option key={s.id} value={s.id}>{s.student_number}번 {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block ml-2">보낼 금액 ({currencyName})</label>
                <input 
                  type="number" 
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(Number(e.target.value) || "")}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  placeholder="금액을 입력하세요"
                />
              </div>

              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block ml-2">보내는 이유</label>
                <input 
                  type="text" 
                  value={transferDescription}
                  onChange={(e) => setTransferDescription(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  placeholder="예: 생일 축하해!, 도와줘서 고마워"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setShowTransferModal(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black"
                >
                  취소
                </button>
                <button 
                  onClick={handleTransfer}
                  disabled={isTransferring}
                  className="flex-2 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100 neo-button disabled:opacity-50"
                >
                  {isTransferring ? "송금 중..." : "송금하기"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Student History Modal (Teacher View) */}
      {showStudentHistoryModal && historyStudent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl max-h-[80vh] flex flex-col"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white">
                  <History size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-800">{historyStudent.name} 학생 거래 내역</h2>
                  <p className="text-sm font-bold text-gray-400">현재 잔액: {historyStudent.balance.toLocaleString()} {currencyName}</p>
                </div>
              </div>
              <button onClick={() => setShowStudentHistoryModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} className="text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
              <div className="divide-y divide-gray-50">
                {allTransactions.map(tx => (
                  <div key={tx.id} className="py-4 flex items-center justify-between">
                    <div>
                      <p className="font-black text-gray-800">{tx.description}</p>
                      <p className="text-xs font-bold text-gray-400">{new Date(tx.timestamp).toLocaleString()}</p>
                    </div>
                    <div className={`font-black ${tx.type.includes('reward') || tx.type === 'transfer_in' ? 'text-orange-600' : 'text-red-600'}`}>
                      {tx.type.includes('reward') || tx.type === 'transfer_in' ? '+' : '-'}{tx.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
                {allTransactions.length === 0 && (
                  <div className="py-10 text-center text-gray-300 font-bold">거래 내역이 없습니다.</div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Writing Submissions Modal (Teacher View) */}
      {showWritingSubmissionsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-4xl w-full shadow-2xl max-h-[80vh] flex flex-col"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center text-white">
                  <FileText size={24} />
                </div>
                <h2 className="text-2xl font-black text-gray-800">학생 글쓰기 제출함</h2>
              </div>
              <button onClick={() => setShowWritingSubmissionsModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} className="text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
              <div className="space-y-6">
                {writingSubmissions.map(sub => (
                  <div key={sub.id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-black text-gray-800">{sub.student_number}번 {sub.student_name}</span>
                      <span className="text-xs font-bold text-gray-400">{sub.date}</span>
                    </div>
                    <p className="text-xs font-black text-purple-500 mb-2">주제: {sub.topic}</p>
                    <div className="bg-white p-4 rounded-xl border border-gray-100 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
                      {sub.content}
                    </div>
                    <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-xs font-bold text-purple-700">
                      AI 피드백: {sub.feedback}
                    </div>
                  </div>
                ))}
                {writingSubmissions.length === 0 && (
                  <div className="py-20 text-center text-gray-300 font-bold">제출된 글이 없습니다.</div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Goal Edit Modal (Teacher View) */}
      {showGoalEditModal && editingGoal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[70] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl"
          >
            <h2 className="text-2xl font-black text-gray-800 mb-8">학급 목표 수정</h2>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-black text-gray-400 mb-2 block">목표 이름</label>
                <input 
                  type="text" 
                  value={editingGoal.title}
                  onChange={(e) => setEditingGoal({ ...editingGoal, title: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 mb-2 block">목표 금액</label>
                <input 
                  type="number" 
                  value={editingGoal.target_amount}
                  onChange={(e) => setEditingGoal({ ...editingGoal, target_amount: Number(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowGoalEditModal(false)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black">취소</button>
                <button 
                  onClick={() => handleUpdateGoal(editingGoal.id, editingGoal.title, editingGoal.target_amount)}
                  className="flex-1 py-4 bg-orange-500 text-white rounded-2xl font-black shadow-lg shadow-orange-100"
                >
                  수정 완료
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Profile Edit Modal */}
      {showProfileEditModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-md w-full shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white">
                <Smile size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-800">프로필 수정</h2>
                <p className="text-sm font-bold text-gray-400">나만의 별명과 캐릭터를 설정하세요</p>
              </div>
            </div>

            <div className="space-y-6 mb-10">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block text-left">별명</label>
                <input 
                  type="text" 
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                  placeholder="멋진 별명을 입력하세요"
                />
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block text-left">캐릭터 이미지 URL</label>
                <input 
                  type="text" 
                  value={editAvatarUrl}
                  onChange={(e) => setEditAvatarUrl(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                  placeholder="https://example.com/image.png"
                />
                <p className="text-[10px] text-gray-400 mt-2 font-bold leading-relaxed">
                  * 오픈된 공간(예: 블로그, 이미지 호스팅)의 이미지 주소를 입력해주세요.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowProfileEditModal(false)}
                className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-black"
              >
                취소
              </button>
              <button 
                onClick={handleUpdateProfile}
                className="flex-2 bg-orange-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
              >
                저장하기
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Writing Mission Modal */}
      {showWritingModal && writingTopic && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center text-white">
                <Edit3 size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-800">오늘의 글쓰기 미션</h2>
                <p className="text-sm font-bold text-gray-400">생각을 쑥쑥 키워보세요! (+100 보상)</p>
              </div>
            </div>

            <div className="bg-purple-50 p-8 rounded-[2rem] mb-8 border border-purple-100">
              <p className="text-xs font-black text-purple-400 uppercase tracking-widest mb-2">Today's Topic</p>
              <h3 className="text-xl font-black text-purple-900">"{writingTopic.topic}"</h3>
            </div>

            <div className="space-y-4 mb-10">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest block text-left">나의 글</label>
              <textarea 
                value={writingContent}
                onChange={(e) => setWritingContent(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-6 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all min-h-[200px]"
                placeholder="여기에 글을 작성해 주세요. 정성껏 쓸수록 통과 확률이 높아요!"
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowWritingModal(false)}
                className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-black"
                disabled={isEvaluating}
              >
                나중에 하기
              </button>
              <button 
                onClick={handleWritingSubmit}
                disabled={isEvaluating || !writingContent.trim()}
                className="flex-2 bg-purple-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-purple-100 neo-button flex items-center justify-center gap-2"
              >
                {isEvaluating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    선생님이 읽어보시는 중...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    제출하고 평가받기
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Student PIN Change Modal */}
      {showPinChangeModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-[2.5rem] w-full max-w-sm text-center shadow-2xl"
          >
            <div className="w-16 h-16 bg-orange-100 rounded-3xl flex items-center justify-center text-orange-600 mx-auto mb-6">
              <Lock size={32} />
            </div>
            <h2 className="text-2xl font-black text-gray-800 mb-2">PIN 번호 변경</h2>
            <p className="text-sm text-gray-400 font-bold mb-8">기존 PIN과 새 PIN을 입력하세요</p>
            
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block text-left">기존 PIN</label>
                <input 
                  type="password" 
                  maxLength={4}
                  value={oldPin}
                  onChange={(e) => setOldPin(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-center text-xl font-black tracking-[0.5em] focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                  placeholder="••••"
                />
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block text-left">새 PIN (4자리)</label>
                <input 
                  type="password" 
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-center text-xl font-black tracking-[0.5em] focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                  placeholder="••••"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setShowPinChangeModal(false);
                  setOldPin("");
                  setNewPin("");
                }}
                className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-black"
              >
                취소
              </button>
              <button 
                onClick={handlePinChange}
                className="flex-2 bg-orange-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
              >
                변경하기
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Sidebar for PC */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-100 flex-col sticky top-0 h-screen shrink-0">
        <div className="p-8">
          <IScreamLogo className="mb-10" />
          
          <nav className="space-y-2">
            {[
              { id: 'wallet', icon: Wallet, label: '자산/통장' },
              { id: 'shop', icon: ShoppingBag, label: '보상 상점' },
              { id: 'stats', icon: TrendingUp, label: '학급 경제' },
              { id: 'settings', icon: SettingsIcon, label: '설정/관리' },
              { id: 'guide', icon: HelpCircle, label: '사용 가이드' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-black transition-all ${
                  activeTab === item.id 
                    ? 'bg-orange-50 text-orange-600' 
                    : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-auto p-8">
          <button 
            onClick={() => {
              if (view === 'teacher') {
                handleLogout();
                setView('student');
              } else {
                setView('teacher');
              }
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-gray-900 text-white rounded-2xl font-black text-sm shadow-lg shadow-gray-200 hover:bg-gray-800 transition-all"
          >
            {view === 'teacher' ? <Users size={16} /> : <SettingsIcon size={16} />}
            {view === 'teacher' ? '학생 모드' : '선생님 모드'}
          </button>
        </div>
      </aside>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-10 pb-24 md:pb-10 overflow-y-auto">

        {/* Header for Mobile */}
        <header className="md:hidden flex items-center justify-between mb-8">
          <IScreamLogo />
          <button 
            onClick={() => {
              if (view === 'teacher') {
                handleLogout();
                setView('student');
              } else {
                setView('teacher');
              }
            }}
            className="px-4 py-2 bg-gray-900 text-white rounded-xl font-black text-xs shadow-lg shadow-gray-200"
          >
            {view === 'teacher' ? '학생' : '선생님'}
          </button>
        </header>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {/* Random Event Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-gradient-to-br from-orange-500 to-primary-dark p-8 rounded-[3rem] text-white shadow-2xl shadow-orange-100 relative overflow-hidden"
          >
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={20} className="text-orange-200" />
                <span className="text-xs font-black uppercase tracking-widest text-orange-100">Today's Event</span>
              </div>
              <h2 className="text-3xl font-black mb-3">{randomEvent?.title}</h2>
              <p className="text-orange-50 text-lg font-bold opacity-90 leading-relaxed">{randomEvent?.description}</p>
            </div>
            <div className="absolute -right-12 -bottom-12 opacity-10">
              <Sparkles size={200} />
            </div>
          </motion.div>

          {/* Class Stamp Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                  <Award size={22} />
                </div>
                <span className="text-sm font-black text-gray-400 uppercase tracking-widest">Class Stamps</span>
              </div>
              <h3 className="text-2xl font-black text-gray-800 mb-2">학급 도장</h3>
              <p className="text-sm font-bold text-gray-400">전담/외부강사 시간 태도 100점!</p>
            </div>
            
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl font-black text-orange-600">{stamps?.count || 0} <span className="text-lg text-gray-400">/ {stamps?.target_count || 10}</span></span>
                <div className="flex gap-1 flex-wrap justify-end">
                  {Array.from({ length: stamps?.target_count || 10 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-2 h-2 rounded-full ${i < (stamps?.count || 0) ? 'bg-orange-500' : 'bg-gray-100'}`}
                    />
                  ))}
                </div>
              </div>
              <div className="w-full h-3 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${((stamps?.count || 0) / (stamps?.target_count || 10)) * 100}%` }}
                  className="h-full bg-orange-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Class Goal Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Target size={20} className="text-orange-500" />
                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Class Goal</span>
              </div>
              <span className="text-sm font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                {goals[0] ? Math.round((goals[0].current_amount / goals[0].target_amount) * 100) : 0}%
              </span>
            </div>
            <h3 className="text-lg font-black text-gray-800 mb-4">{goals[0]?.title || "학급 목표를 설정해주세요"}</h3>
            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden mb-3">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: goals[0] ? `${(goals[0].current_amount / goals[0].target_amount) * 100}%` : 0 }}
                className="h-full bg-orange-500 rounded-full shadow-inner"
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs font-bold text-gray-400 italic">함께 힘을 모아요!</p>
              <p className="text-xs font-black text-gray-600">
                {goals[0]?.current_amount.toLocaleString()} / {goals[0]?.target_amount.toLocaleString()} {currencyName}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Main Content Area */}
        <AnimatePresence mode="wait">
        {view === 'teacher' ? (
            <motion.div 
              key="teacher-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {activeTab === 'wallet' && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* Teacher Controls */}
                  <section className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-100">
                <Award size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-800">보상 퀵 액션</h2>
                <p className="text-sm font-bold text-gray-400">학생들에게 즉시 보상을 지급하세요</p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">교시별 성실 참여 보상</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                      if (confirm("모든 학생에게 5교시 성실 참여 보상(1)을 지급할까요?")) {
                        handleReward(students.map(s => s.id), 1, "5교시 성실 참여");
                      }
                    }}
                    className="p-6 bg-white border border-gray-100 rounded-[2rem] hover:border-orange-200 hover:bg-orange-50/30 transition-all group text-center shadow-sm"
                  >
                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:bg-orange-500 group-hover:text-white transition-all">
                      <span className="text-xl font-black">5</span>
                    </div>
                    <p className="text-sm font-black text-gray-700">5교시 성실</p>
                    <p className="text-xs font-bold text-orange-500 mt-1">+1 {currencyName}</p>
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm("모든 학생에게 6교시 성실 참여 보상(1)을 지급할까요?")) {
                        handleReward(students.map(s => s.id), 1, "6교시 성실 참여");
                      }
                    }}
                    className="p-6 bg-white border border-gray-100 rounded-[2rem] hover:border-orange-200 hover:bg-orange-50/30 transition-all group text-center shadow-sm"
                  >
                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:bg-orange-500 group-hover:text-white transition-all">
                      <span className="text-xl font-black">6</span>
                    </div>
                    <p className="text-sm font-black text-gray-700">6교시 성실</p>
                    <p className="text-xs font-bold text-orange-500 mt-1">+1 {currencyName}</p>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">전체 활동 보상</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                      const reason = prompt("보상 사유를 입력하세요", "전체 등교 보상");
                      if (reason) handleReward(students.map(s => s.id), 100, reason);
                    }}
                    className="p-6 bg-white border border-gray-100 rounded-[2rem] hover:border-orange-200 hover:bg-orange-50/30 transition-all group text-center shadow-sm"
                  >
                    <Smile className="text-orange-500 mx-auto mb-3 group-hover:scale-110 transition-transform" size={28} />
                    <p className="text-sm font-black text-gray-700">전체 등교</p>
                    <p className="text-xs font-bold text-orange-500 mt-1">+100 {currencyName}</p>
                  </button>
                  <button 
                    onClick={() => {
                      const reason = prompt("보상 사유를 입력하세요", "전체 바른 자세");
                      if (reason) handleReward(students.map(s => s.id), 200, reason);
                    }}
                    className="p-6 bg-white border border-gray-100 rounded-[2rem] hover:border-yellow-200 hover:bg-yellow-50/30 transition-all group text-center shadow-sm"
                  >
                    <CheckCircle2 className="text-yellow-600 mx-auto mb-3 group-hover:scale-110 transition-transform" size={28} />
                    <p className="text-sm font-black text-gray-700">바른 자세</p>
                    <p className="text-xs font-bold text-yellow-600 mt-1">+200 {currencyName}</p>
                  </button>
                </div>
              </div>
            </div>
                    
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 flex items-center justify-center gap-3 p-5 bg-orange-50 border border-orange-100 rounded-2xl font-black text-orange-600 hover:bg-orange-100 transition-all"
                        >
                          <Upload size={20} />
                          엑셀(CSV) 명단 불러오기
                        </button>
                        <button 
                          onClick={handleDownloadSample}
                          className="flex-1 flex items-center justify-center gap-3 p-5 bg-gray-50 border border-gray-100 rounded-2xl font-black text-gray-400 hover:bg-gray-100 transition-all"
                        >
                          <Download size={20} />
                          샘플 양식 다운로드
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 font-bold text-center">
                        * CSV 파일은 '번호'와 '이름' 컬럼이 포함되어야 합니다.
                      </p>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImport} 
                        accept=".csv" 
                        className="hidden" 
                      />
                    </div>
                  </section>

                  {/* Student List for Teacher */}
                  <section className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50">
                    <div className="flex items-center justify-between mb-8 text-left">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center text-white">
                          <Users size={24} />
                        </div>
                        <div>
                          <h2 className="text-2xl font-black text-gray-800">학생 명단</h2>
                          <p className="text-sm font-bold text-gray-400">총 {students.length}명의 학생이 등록됨</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                      {students.map(student => (
                        <div key={student.id} className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-gray-100 hover:border-orange-200 hover:bg-white transition-all group">
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-black text-gray-300 w-6">{student.student_number}</span>
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-500 shadow-sm overflow-hidden border border-gray-100">
                              {student.avatar_url ? (
                                <img src={student.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <UserIcon size={20} />
                              )}
                            </div>
                            <div 
                              className="cursor-pointer hover:bg-orange-50 p-2 rounded-xl transition-colors"
                              onClick={() => {
                                setHistoryStudent(student);
                                fetchAllTransactions(student.id);
                                setShowStudentHistoryModal(true);
                              }}
                            >
                              <span className="text-lg font-black text-gray-800">{student.name}</span>
                              {student.nickname && (
                                <p className="text-[10px] font-bold text-orange-500">"{student.nickname}"</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Balance</p>
                              <p className="text-lg font-black text-orange-600">{student.balance.toLocaleString()} {currencyName}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => {
                                  const amount = prompt(`${student.name} 학생에게 줄 보상 금액`, "100");
                                  const reason = prompt("보상 사유", "칭찬 보상");
                                  if (amount && reason) handleReward([student.id], parseInt(amount), reason);
                                }}
                                title="보상 지급"
                                className="p-3 bg-white rounded-xl text-orange-500 shadow-sm hover:bg-orange-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Plus size={20} />
                              </button>
                              <button 
                                onClick={() => handlePinReset(student.id, student.name)}
                                title="PIN 초기화"
                                className="p-3 bg-white rounded-xl text-gray-400 shadow-sm hover:bg-gray-900 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Lock size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'settings' && (
                <section className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50 max-w-3xl mx-auto">
                  <h2 className="text-2xl font-black mb-10 flex items-center gap-3 text-gray-800">
                    <SettingsIcon size={32} className="text-orange-500" />
                    학급 관리 및 설정
                  </h2>
                  <div className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 block">학급 화폐 이름</label>
                        <input 
                          type="text" 
                          value={currencyName}
                          onChange={(e) => updateCurrencyName(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                          placeholder="예: 미소, 포인트"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 block">선생님 비밀번호</label>
                        <div className="flex gap-2">
                          <input 
                            type="password" 
                            id="new-teacher-password"
                            placeholder="새 비밀번호 입력"
                            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                          />
                          <button 
                            onClick={() => {
                              const input = document.getElementById('new-teacher-password') as HTMLInputElement;
                              if (input.value) {
                                updateTeacherPassword(input.value);
                                input.value = "";
                              }
                            }}
                            className="bg-gray-900 text-white px-6 py-5 rounded-2xl font-black shadow-lg shadow-gray-200 neo-button"
                          >
                            변경
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-10 border-t border-gray-100">
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-gray-800">
                        <Award size={28} className="text-orange-500" />
                        직업 및 월급 관리
                      </h3>
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input 
                            type="text" 
                            id="new-job-title"
                            placeholder="직업 이름 (예: 청소부)"
                            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                          />
                          <input 
                            type="number" 
                            id="new-job-salary"
                            placeholder="월급"
                            className="sm:w-32 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                          />
                          <button 
                            onClick={async () => {
                              const title = (document.getElementById('new-job-title') as HTMLInputElement).value;
                              const salary = parseInt((document.getElementById('new-job-salary') as HTMLInputElement).value);
                              if (title && salary) {
                                await fetch('/api/jobs', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ title, salary, description: "" })
                                });
                                (document.getElementById('new-job-title') as HTMLInputElement).value = "";
                                (document.getElementById('new-job-salary') as HTMLInputElement).value = "";
                                fetchData();
                              }
                            }}
                            className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
                          >
                            추가
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {jobs.map(job => (
                            <div key={job.id} className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                              <span className="text-lg font-black text-gray-700">{job.title}</span>
                              <span className="text-base font-black text-orange-600">{job.salary.toLocaleString()} {currencyName}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-10 border-t border-gray-100">
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-gray-800">
                        <Target size={28} className="text-orange-500" />
                        학급 목표 관리
                      </h3>
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input 
                            type="text" 
                            id="new-goal-title"
                            placeholder="목표 이름 (예: 피자 파티)"
                            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                          />
                          <input 
                            type="number" 
                            id="new-goal-target"
                            placeholder="목표 금액"
                            className="sm:w-32 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all"
                          />
                          <button 
                            onClick={async () => {
                              const title = (document.getElementById('new-goal-title') as HTMLInputElement).value;
                              const targetAmount = parseInt((document.getElementById('new-goal-target') as HTMLInputElement).value);
                              if (title && targetAmount) {
                                await fetch('/api/goals', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ title, targetAmount, description: "" })
                                });
                                (document.getElementById('new-goal-title') as HTMLInputElement).value = "";
                                (document.getElementById('new-goal-target') as HTMLInputElement).value = "";
                                fetchData();
                              }
                            }}
                            className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
                          >
                            추가
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {goals.map(goal => (
                            <div key={goal.id} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg font-black text-gray-700">{goal.title}</span>
                                  <button 
                                    onClick={() => {
                                      setEditingGoal(goal);
                                      setShowGoalEditModal(true);
                                    }}
                                    className="p-1.5 text-gray-400 hover:text-orange-500 transition-colors"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                </div>
                                <span className="text-base font-black text-orange-600">{goal.current_amount.toLocaleString()} / {goal.target_amount.toLocaleString()} {currencyName}</span>
                              </div>
                              <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-gray-100">
                                <div 
                                  className="h-full bg-orange-500" 
                                  style={{ width: `${(goal.current_amount / goal.target_amount) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-10 border-t border-gray-100">
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-gray-800">
                        <Award size={28} className="text-orange-500" />
                        학급 도장 및 투표 관리
                      </h3>
                      <div className="space-y-6">
                        <div className="p-8 bg-orange-50 rounded-[2rem] border border-orange-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                          <div>
                            <p className="text-lg font-black text-orange-900">도장 찍어주기 & 목표 설정</p>
                            <p className="text-sm font-bold text-orange-700">현재: {stamps?.count}/{stamps?.target_count}개</p>
                          </div>
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-24">
                              <label className="text-[10px] font-black text-orange-300 absolute -top-5 left-0">목표 개수</label>
                              <input 
                                type="number" 
                                defaultValue={stamps?.target_count}
                                onBlur={(e) => updateStampTarget(parseInt(e.target.value) || 10)}
                                className="w-full bg-white border border-orange-200 rounded-2xl px-4 py-4 text-base font-black text-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all text-center"
                              />
                            </div>
                            <div className="relative flex-1 sm:w-32">
                              <label className="text-[10px] font-black text-orange-300 absolute -top-5 left-0">보상 금액</label>
                              <input 
                                type="number" 
                                value={stampRewardAmount}
                                onChange={(e) => setStampRewardAmount(parseInt(e.target.value) || 0)}
                                className="w-full bg-white border border-orange-200 rounded-2xl px-4 py-4 text-base font-black text-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all text-center"
                              />
                            </div>
                            <button 
                              onClick={async () => {
                                await fetch('/api/stamps/add', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ amount: 1, rewardAmount: stampRewardAmount })
                                });
                                fetchData();
                              }}
                              className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button whitespace-nowrap"
                            >
                              도장 쾅!
                            </button>
                          </div>
                        </div>

                        <div className="p-8 bg-purple-50 rounded-[2rem] border border-purple-100 flex items-center justify-between gap-6">
                          <div>
                            <p className="text-lg font-black text-purple-900">학생 글쓰기 확인</p>
                            <p className="text-sm font-bold text-purple-700">학생들이 제출한 글과 AI 피드백을 확인하세요.</p>
                          </div>
                          <button 
                            onClick={() => {
                              fetchWritingSubmissions();
                              setShowWritingSubmissionsModal(true);
                            }}
                            className="bg-purple-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-purple-100 neo-button whitespace-nowrap flex items-center gap-2"
                          >
                            <FileText size={20} />
                            제출함 열기
                          </button>
                        </div>

                        <div className="p-8 bg-purple-50 rounded-[2rem] border border-purple-100">
                          <p className="text-lg font-black text-purple-900 mb-6">새 투표 시작하기</p>
                          <div className="space-y-4">
                            <input 
                              type="text" 
                              id="vote-title"
                              placeholder="투표 주제 (예: 학급 보상 정하기)"
                              className="w-full bg-white border border-purple-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all"
                            />
                            <input 
                              type="text" 
                              id="vote-options"
                              placeholder="선택지 (쉼표로 구분, 예: 피자, 영화, 자유시간)"
                              className="w-full bg-white border border-purple-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all"
                            />
                            <button 
                              onClick={async () => {
                                const title = (document.getElementById('vote-title') as HTMLInputElement).value;
                                const optionsStr = (document.getElementById('vote-options') as HTMLInputElement).value;
                                if (title && optionsStr) {
                                  const options = optionsStr.split(',').map(o => o.trim());
                                  await fetch('/api/voting', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ title, options })
                                  });
                                  (document.getElementById('vote-title') as HTMLInputElement).value = "";
                                  (document.getElementById('vote-options') as HTMLInputElement).value = "";
                                  fetchData();
                                }
                              }}
                              className="w-full bg-purple-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-purple-100 neo-button"
                            >
                              투표 시작
                            </button>
                          </div>
                        </div>

                        {votingSessions.map(session => (
                          <div key={session.id} className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                            <div className="flex items-center justify-between mb-6">
                              <span className="text-lg font-black text-gray-700">{session.title} (진행 중)</span>
                              <button 
                                onClick={async () => {
                                  await fetch('/api/voting/close', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ sessionId: session.id })
                                  });
                                  fetchData();
                                }}
                                className="text-sm font-black text-red-500 hover:underline"
                              >
                                투표 종료
                              </button>
                            </div>
                            <div className="space-y-3">
                              {session.options.map(opt => (
                                <div key={opt.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100">
                                  <span className="font-bold">{opt.text}</span>
                                  <span className="font-black text-purple-600">{opt.votes}표</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-10 border-t border-gray-100">
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-gray-800">
                        <Medal size={28} className="text-indigo-500" />
                        자격증 관리 및 발급
                      </h3>
                      <div className="space-y-6">
                        <div className="p-8 bg-indigo-50 rounded-[2rem] border border-indigo-100">
                          <p className="text-lg font-black text-indigo-900 mb-6">새 자격증 만들기</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <input 
                              type="text" 
                              id="cert-name"
                              placeholder="자격증 이름 (예: 수학 마스터)"
                              className="w-full bg-white border border-indigo-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            />
                            <input 
                              type="number" 
                              id="cert-reward"
                              placeholder="취득 보상금"
                              className="w-full bg-white border border-indigo-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            />
                          </div>
                          <textarea 
                            id="cert-desc"
                            placeholder="자격증 설명"
                            className="w-full bg-white border border-indigo-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all mb-4 h-24"
                          />
                          <button 
                            onClick={async () => {
                              const name = (document.getElementById('cert-name') as HTMLInputElement).value;
                              const reward = parseInt((document.getElementById('cert-reward') as HTMLInputElement).value);
                              const desc = (document.getElementById('cert-desc') as HTMLTextAreaElement).value;
                              if (name && !isNaN(reward)) {
                                await fetch('/api/certifications', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ name, reward_amount: reward, description: desc })
                                });
                                (document.getElementById('cert-name') as HTMLInputElement).value = "";
                                (document.getElementById('cert-reward') as HTMLInputElement).value = "";
                                (document.getElementById('cert-desc') as HTMLTextAreaElement).value = "";
                                fetchData();
                              }
                            }}
                            className="w-full bg-indigo-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-indigo-100 neo-button"
                          >
                            자격증 추가
                          </button>
                        </div>

                        <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                          <p className="text-lg font-black text-gray-800 mb-6">자격증 발급하기 (시험 결과 입력)</p>
                          <div className="space-y-6">
                            <div>
                              <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 block">1. 자격증 선택</label>
                              <select 
                                id="award-cert-id"
                                className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-4 text-base font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                              >
                                <option value="">자격증을 선택하세요</option>
                                {certifications.map(cert => (
                                  <option key={cert.id} value={cert.id}>{cert.name} (보상: {cert.reward_amount}{currencyName})</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 block">2. 학생 선택 (여러 명 가능)</label>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-2">
                                {students.map(student => (
                                  <label key={student.id} className="flex items-center gap-2 p-3 bg-white rounded-xl border border-gray-100 cursor-pointer hover:bg-indigo-50 transition-colors">
                                    <input type="checkbox" name="award-student-ids" value={student.id} className="w-4 h-4 accent-indigo-500" />
                                    <span className="text-sm font-bold">{student.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                            <button 
                              onClick={async () => {
                                const certId = (document.getElementById('award-cert-id') as HTMLSelectElement).value;
                                const checkboxes = document.querySelectorAll('input[name="award-student-ids"]:checked');
                                const studentIds = Array.from(checkboxes).map((cb: any) => parseInt(cb.value));
                                
                                if (certId && studentIds.length > 0) {
                                  if (confirm(`${studentIds.length}명의 학생에게 자격증을 발급하시겠습니까?`)) {
                                    const results = await Promise.all(studentIds.map(studentId => 
                                      fetch('/api/certifications/award', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ studentId, certificationId: parseInt(certId) })
                                      })
                                    ));
                                    
                                    const errors = [];
                                    for (const res of results) {
                                      if (!res.ok) {
                                        const data = await res.json();
                                        errors.push(data.error);
                                      }
                                    }

                                    if (errors.length > 0) {
                                      alert(`일부 발급 실패: ${[...new Set(errors)].join(', ')}`);
                                    } else {
                                      alert("자격증 발급이 완료되었습니다!");
                                    }
                                    
                                    fetchData();
                                    // Reset checkboxes
                                    checkboxes.forEach((cb: any) => cb.checked = false);
                                  }
                                } else {
                                  alert("자격증과 학생을 모두 선택해주세요.");
                                }
                              }}
                              className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-orange-100 neo-button"
                            >
                              자격증 발급 및 보상 지급
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-8 bg-blue-50 rounded-[2rem] border border-blue-100">
                      <h4 className="text-base font-black text-blue-800 mb-3">데이터 저장 안내</h4>
                      <p className="text-sm text-blue-700 leading-relaxed font-bold">
                        모든 데이터는 서버의 SQLite 데이터베이스에 안전하게 저장됩니다. 
                        브라우저를 닫아도 데이터는 사라지지 않으니 안심하세요!
                      </p>
                    </div>

                    <button 
                      onClick={handleLogout}
                      className="w-full bg-red-50 text-red-500 py-5 rounded-2xl font-black shadow-sm hover:bg-red-100 transition-all"
                    >
                      로그아웃
                    </button>
                    <div className="pt-10 border-t border-gray-100">
                      <h3 className="text-xl font-black mb-6 flex items-center gap-3 text-gray-800">
                        <Share2 size={28} className="text-orange-500" />
                        상용화 및 데이터 관리
                      </h3>
                      <div className="space-y-6">
                        <div className="p-8 bg-blue-50 rounded-[2rem] border border-blue-100">
                          <div className="flex items-center gap-3 mb-4">
                            <FileSpreadsheet size={24} className="text-blue-600" />
                            <p className="text-lg font-black text-blue-900">구글 시트 연동 및 데이터 내보내기</p>
                          </div>
                          <p className="text-sm font-bold text-blue-700 mb-6">
                            현재 학급 데이터를 CSV 파일로 내보낼 수 있습니다. 이 파일은 구글 시트나 엑셀에서 바로 열 수 있으며, 나중에 상용 서비스 전환 시 데이터 마이그레이션에 사용됩니다.
                          </p>
                          <button 
                            onClick={handleExportCSV}
                            className="w-full sm:w-auto bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-blue-100 neo-button flex items-center justify-center gap-2"
                          >
                            <Download size={20} />
                            CSV 데이터 내보내기
                          </button>
                        </div>

                        <div className="p-8 bg-purple-50 rounded-[2rem] border border-purple-100">
                          <div className="flex items-center gap-3 mb-4">
                            <Sparkles size={24} className="text-purple-600" />
                            <p className="text-lg font-black text-purple-900">AI 기능 및 데이터 연동 설정</p>
                          </div>
                          
                          <div className="space-y-6">
                            {/* Gemini API Key Section */}
                            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm">
                              <label className="text-xs font-black text-purple-400 uppercase tracking-widest mb-2 block">Gemini API Key</label>
                              <p className="text-xs text-purple-700 font-bold mb-4">AI 기능을 사용하기 위해 필수입니다.</p>
                              <div className="flex gap-2">
                                <input 
                                  type="password" 
                                  value={geminiApiKey}
                                  onChange={(e) => setGeminiApiKey(e.target.value)}
                                  className="flex-1 bg-gray-50 border border-purple-100 rounded-2xl px-6 py-4 text-sm font-mono focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all"
                                  placeholder="AI API 키를 입력하세요"
                                />
                                <button 
                                  onClick={() => {
                                    updateGeminiApiKey(geminiApiKey);
                                    showToast("API 키가 저장되었습니다.");
                                  }}
                                  className="bg-purple-600 text-white px-6 py-4 rounded-2xl font-black shadow-lg shadow-purple-100 neo-button"
                                >
                                  저장
                                </button>
                              </div>
                            </div>

                            {/* Data Backup Section */}
                            <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm">
                              <label className="text-xs font-black text-blue-400 uppercase tracking-widest mb-2 block">데이터 백업 및 복구</label>
                              <p className="text-xs text-blue-700 font-bold mb-4">현재 학급의 모든 데이터를 파일로 저장하거나 불러올 수 있습니다.</p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button 
                                  onClick={handleExportData}
                                  className="bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-100 neo-button flex items-center justify-center gap-2"
                                >
                                  <Download size={20} />
                                  데이터 백업 다운로드
                                </button>
                                
                                <div className="relative">
                                  <input 
                                    type="file" 
                                    accept=".json"
                                    onChange={handleImportData}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                  />
                                  <button className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black shadow-lg shadow-gray-200 neo-button flex items-center justify-center gap-2">
                                    <Upload size={20} />
                                    백업 파일 불러오기
                                  </button>
                                </div>
                              </div>
                              <p className="text-[10px] text-gray-400 font-bold mt-4 text-center">
                                * 백업 파일(.json)을 안전한 곳에 보관하세요. 언제든 이 파일을 통해 데이터를 복구할 수 있습니다.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}
              {activeTab === 'guide' && (
                <div className="space-y-8 max-w-4xl mx-auto">
                  <section className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50">
                    <div className="flex items-center gap-4 mb-10">
                      <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-100">
                        <HelpCircle size={32} />
                      </div>
                      <div>
                        <h2 className="text-3xl font-black text-gray-800">선생님 사용 가이드</h2>
                        <p className="text-sm font-bold text-gray-400">i-Scream ClassBank를 200% 활용하는 방법</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                      <div className="space-y-4">
                        <div className="p-6 bg-orange-50 rounded-3xl border border-orange-100">
                          <h3 className="text-lg font-black text-orange-900 mb-2 flex items-center gap-2">
                            <Users size={20} /> 학생 명단 및 비밀번호 관리
                          </h3>
                          <p className="text-sm text-orange-700 font-bold leading-relaxed">
                            학생들의 초기 PIN 번호는 <b>0000</b>입니다. 학생이 로그인 후 프로필에서 직접 변경할 수 있으며, 
                            분실 시 선생님이 학생 명단에서 자물쇠 아이콘을 클릭하여 0000으로 초기화해 줄 수 있습니다.
                          </p>
                        </div>
                        <div className="p-6 bg-yellow-50 rounded-3xl border border-yellow-100">
                          <h3 className="text-lg font-black text-yellow-900 mb-2 flex items-center gap-2">
                            <Award size={20} /> 보상 퀵 액션
                          </h3>
                          <p className="text-sm text-yellow-700 font-bold leading-relaxed">
                            '자산/통장' 탭 상단에서 전체 등교, 바른 자세, 5/6교시 성실 참여 보상을 클릭 한 번으로 모든 학생에게 지급할 수 있습니다.
                          </p>
                        </div>
                        <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                          <h3 className="text-lg font-black text-blue-900 mb-2 flex items-center gap-2">
                            <Target size={20} /> 학급 목표 설정
                          </h3>
                          <p className="text-sm text-blue-700 font-bold leading-relaxed">
                            학급 전체가 달성할 목표(예: 피자 파티)를 설정하세요. 학생들이 자신의 자산을 기부하여 목표를 함께 달성하며 공동체 의식을 기를 수 있습니다.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-6 bg-purple-50 rounded-3xl border border-purple-100">
                          <h3 className="text-lg font-black text-purple-900 mb-2 flex items-center gap-2">
                            <Vote size={20} /> 투표 및 도장
                          </h3>
                          <p className="text-sm text-purple-700 font-bold leading-relaxed">
                            학급의 중요한 결정을 투표로 정해보세요. 또한 '도장 쾅!' 기능을 통해 칭찬 도장을 찍어주며 긍정적인 학급 분위기를 만들 수 있습니다.
                          </p>
                        </div>
                        <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                          <h3 className="text-lg font-black text-indigo-900 mb-2 flex items-center gap-2">
                            <Medal size={20} /> 자격증 시스템
                          </h3>
                          <p className="text-sm text-indigo-700 font-bold leading-relaxed">
                            독서왕, 수학 박사 등 자격증을 생성하고 발급하세요. 자격증 발급 시 설정된 보너스가 학생의 통장으로 즉시 지급됩니다.
                          </p>
                        </div>
                        <div className="p-6 bg-purple-50 rounded-3xl border border-purple-100">
                          <h3 className="text-lg font-black text-purple-900 mb-2 flex items-center gap-2">
                            <Edit3 size={20} /> 오늘의 글쓰기 미션
                          </h3>
                          <p className="text-sm text-purple-700 font-bold leading-relaxed">
                            매일 새로운 글쓰기 주제가 제공됩니다. 학생이 글을 쓰면 AI 선생님이 내용을 분석하여 다정한 피드백과 함께 보상을 자동으로 지급합니다.
                          </p>
                        </div>
                        <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                          <h3 className="text-lg font-black text-gray-900 mb-2 flex items-center gap-2">
                            <ShoppingBag size={20} /> 보상 상점 운영
                          </h3>
                          <p className="text-sm text-gray-700 font-bold leading-relaxed">
                            학생들이 모은 화폐로 구매할 수 있는 상품을 등록하세요. 학생들이 직접 구매 신청을 하면 선생님이 승인하여 보상을 실현할 수 있습니다.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-10 p-8 bg-gray-900 rounded-[2.5rem] text-white text-left">
                      <h4 className="text-xl font-black mb-4 flex items-center gap-2">
                        <Sparkles className="text-orange-400" /> 꿀팁!
                      </h4>
                      <p className="text-sm text-gray-300 font-bold leading-relaxed mb-6">
                        매일 아침 학생들이 등교하여 '출석 체크'를 하도록 지도해 주세요. 연속 등교 일수에 따라 보너스가 지급되어 성실한 학교 생활을 유도할 수 있습니다.
                      </p>
                      <div className="pt-6 border-t border-gray-800">
                        <h4 className="text-lg font-black mb-3 flex items-center gap-2 text-blue-400">
                          <Lock size={20} /> 데이터 저장 및 상용화 안내
                        </h4>
                        <p className="text-xs text-gray-400 font-bold leading-relaxed">
                          현재 모든 기록은 서버의 안전한 데이터베이스에 저장됩니다. 상용화 버전에서는 선생님의 개인 구글 드라이브나 API 키와 연동되어, 선생님만의 독립적인 학급 관리 환경을 구축할 수 있도록 지원할 예정입니다.
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </motion.div>
        ) : (
            <motion.div 
              key="student-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {!selectedStudent ? (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-black text-gray-800">누구신가요?</h2>
                    <div className="text-sm font-bold text-gray-400 bg-white px-4 py-2 rounded-full border border-gray-100">학생 이름을 선택해주세요</div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {students.map(student => (
                      <motion.button
                        key={student.id}
                        whileHover={{ y: -5 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => selectStudent(student)}
                        className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-lg shadow-gray-200/50 text-center font-black text-gray-700 hover:border-orange-500 hover:text-orange-600 transition-all flex flex-col items-center gap-4 group"
                      >
                    <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-all">
                      <UserIcon size={24} />
                    </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold mb-1">{student.student_number}번</p>
                          <p className="text-xl">{student.name}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  {/* Left Column: Profile & Stats */}
                  <div className="lg:col-span-4 space-y-8">
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-16 -mt-16" />
                      
                      <div className="flex justify-between items-start mb-10 relative z-10">
                        <div className="flex items-center gap-5">
                          <div className="w-20 h-20 bg-orange-100 rounded-[2rem] flex items-center justify-center text-orange-600 border-4 border-white shadow-xl overflow-hidden">
                            {selectedStudent.avatar_url ? (
                              <img src={selectedStudent.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <UserIcon size={32} />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <BookOpen size={16} className="text-orange-500" />
                              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Passbook</p>
                            </div>
                            <h2 className="text-3xl font-black text-gray-800 tracking-tight leading-none mb-1">{selectedStudent.name}</h2>
                            {selectedStudent.nickname && (
                              <p className="text-sm font-bold text-orange-500">"{selectedStudent.nickname}"</p>
                            )}
                          </div>
                        </div>
                        <button 
                          onClick={handleLogout}
                          className="p-3 bg-gray-50 rounded-full text-gray-400 hover:bg-gray-100 transition-colors"
                        >
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="bg-gray-900 p-8 rounded-[2.5rem] mb-8 shadow-xl shadow-gray-200">
                        <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-3">Available Balance</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-white">{selectedStudent.balance.toLocaleString()}</span>
                            <span className="text-xl font-black text-orange-400">{currencyName}</span>
                          </div>
                          <button 
                            onClick={() => setShowTransferModal(true)}
                            className="p-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all border border-white/10 flex items-center gap-2"
                          >
                            <Send size={20} />
                            <span className="text-sm font-black">송금</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <button 
                          onClick={handleCheckin}
                          className="w-full py-5 bg-orange-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-orange-100 neo-button flex items-center justify-center gap-3"
                        >
                          <Smile size={24} />
                          오늘의 출석 체크! (+50)
                        </button>

                        {writingStatus && !writingStatus.completed && (
                          <button 
                            onClick={() => setShowWritingModal(true)}
                            className="w-full py-5 bg-purple-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-purple-100 neo-button flex items-center justify-center gap-3"
                          >
                            <Edit3 size={24} />
                            오늘의 글쓰기 미션! (+100)
                          </button>
                        )}

                        {writingStatus && writingStatus.completed && (
                          <div className="w-full py-5 bg-purple-50 text-purple-600 rounded-2xl font-black text-lg border border-purple-100 flex items-center justify-center gap-3">
                            <CheckCircle2 size={24} />
                            글쓰기 미션 완료 ✨
                          </div>
                        )}

                        <button 
                          onClick={() => {
                            setEditNickname(selectedStudent.nickname || "");
                            setEditAvatarUrl(selectedStudent.avatar_url || "");
                            setShowProfileEditModal(true);
                          }}
                          className="w-full py-4 bg-white border border-gray-100 text-gray-600 rounded-2xl font-black text-sm shadow-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                        >
                          <Smile size={18} />
                          프로필 수정 (별명/캐릭터)
                        </button>

                        <button 
                          onClick={() => setShowPinChangeModal(true)}
                          className="w-full py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-sm hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                        >
                          <Lock size={16} />
                          PIN 번호 변경하기
                        </button>
                      </div>

                      <div className="mt-8 pt-8 border-t border-gray-50">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600">
                            <TrendingUp size={24} />
                          </div>
                          <div>
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Attendance</p>
                            <p className="text-lg font-black text-gray-800">{selectedStudent.attendance_streak}일 연속 등교 중</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* AI Message Card */}
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50"
                    >
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600">
                          <Sparkles size={22} />
                        </div>
                        <span className="text-sm font-black text-gray-400 uppercase tracking-widest">AI Encouragement</span>
                      </div>
                      <p className="text-base font-bold text-gray-600 leading-relaxed italic">"{aiMessage}"</p>
                    </motion.div>

                    {/* Pet Card */}
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden relative"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                            <TrendingUp size={22} />
                          </div>
                          <span className="text-sm font-black text-gray-400 uppercase tracking-widest">My Character</span>
                        </div>
                        {pet && <span className="text-xs font-black bg-orange-500 text-white px-3 py-1 rounded-full">Lv.{pet.level}</span>}
                      </div>

                      {!pet ? (
                        <div className="text-center py-6">
                          <p className="text-sm text-gray-400 font-bold mb-4">아직 나만의 캐릭터가 없어요!</p>
                          <button 
                            onClick={() => setShowPetCreateModal(true)}
                            className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-black text-sm neo-button"
                          >
                            캐릭터 입양하기
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center text-5xl mb-4 shadow-inner">
                            {pet.type === 'slime' && '💧'}
                            {pet.type === 'robot' && '🤖'}
                            {pet.type === 'seed' && '🌱'}
                            {pet.type === 'warrior' && '⚔️'}
                          </div>
                          <h3 className="text-xl font-black text-gray-800 mb-1">{pet.name}</h3>
                          <p className="text-xs text-gray-400 font-bold mb-4">{pet.type.toUpperCase()} TYPE</p>
                          
                          <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-2">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(pet.xp / (pet.level * 100)) * 100}%` }}
                              className="h-full bg-orange-500"
                            />
                          </div>
                          <div className="flex justify-between w-full text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <span>XP {pet.xp}</span>
                            <span>Next: {pet.level * 100}</span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </div>

                  {/* Right Column: Content Tabs */}
                  <div className="lg:col-span-8 space-y-8">
                    {activeTab === 'wallet' && (
                      <div className="space-y-8">
                        {/* Voting Section */}
                        {votingSessions.map(session => (
                          <motion.section 
                            key={session.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gradient-to-br from-purple-500 to-indigo-600 p-10 rounded-[3rem] text-white shadow-xl shadow-purple-100"
                          >
                            <div className="flex items-center gap-3 mb-6">
                              <Vote size={28} className="text-purple-200" />
                              <h2 className="text-2xl font-black">학급 보상 투표 중!</h2>
                            </div>
                            <p className="text-purple-50 text-lg font-bold mb-8 opacity-90">{session.title}</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {session.options.map(option => (
                                <button
                                  key={option.id}
                                  onClick={async () => {
                                    const res = await fetch('/api/voting/vote', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ 
                                        studentId: selectedStudent.id, 
                                        sessionId: session.id, 
                                        optionId: option.id 
                                      })
                                    });
                                    if (res.ok) {
                                      alert("투표가 완료되었습니다!");
                                      fetchData();
                                    } else {
                                      const data = await res.json();
                                      alert(data.error);
                                    }
                                  }}
                                  className="p-6 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl flex items-center justify-between transition-all group"
                                >
                                  <span className="font-black text-lg">{option.text}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold opacity-60">{option.votes}표</span>
                                    <CheckCircle2 size={20} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                  </div>
                                </button>
                              ))}
                            </div>
                          </motion.section>
                        ))}

                        {/* Certifications Section */}
                        {studentCertifications.length > 0 && (
                          <motion.section 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50"
                          >
                            <h2 className="text-2xl font-black mb-8 flex items-center gap-3 text-gray-800">
                              <Medal size={28} className="text-indigo-500" />
                              나의 자격증
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                              {studentCertifications.map(cert => (
                                <div key={cert.id} className="p-8 bg-gradient-to-br from-indigo-50 to-white rounded-[2.5rem] border border-indigo-100 relative overflow-hidden group shadow-sm">
                                  <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-4">
                                      <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                                        <Award size={22} />
                                      </div>
                                      <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">Certificate</span>
                                    </div>
                                    <h3 className="text-xl font-black text-gray-800 mb-2">{cert.name}</h3>
                                    <p className="text-sm font-bold text-gray-400 mb-4">{cert.description}</p>
                                    <div className="flex items-center justify-between pt-4 border-t border-indigo-100/50">
                                      <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                                        {new Date(cert.awarded_at).toLocaleDateString()} 취득
                                      </span>
                                      <span className="text-sm font-black text-orange-600">+{cert.reward_amount.toLocaleString()} {currencyName}</span>
                                    </div>
                                  </div>
                                  <div className="absolute -right-4 -bottom-4 text-indigo-500/5 group-hover:scale-110 transition-transform">
                                    <Medal size={120} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </motion.section>
                        )}

                        <motion.section 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                            <h2 className="text-2xl font-black flex items-center gap-3 text-gray-800">
                              <History size={28} className="text-orange-500" />
                              거래 내역
                            </h2>
                            <div className="flex items-center gap-2">
                              <label className="text-xs font-black text-gray-400 uppercase tracking-widest">월별 보기</label>
                              <select 
                                value={transactionMonth}
                                onChange={(e) => setTransactionMonth(e.target.value)}
                                className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm font-bold focus:outline-none"
                              >
                                {Array.from({ length: 12 }, (_, i) => {
                                  const m = (i + 1).toString().padStart(2, '0');
                                  return <option key={m} value={`2025-${m}`}>2025년 {m}월</option>;
                                })}
                              </select>
                            </div>
                          </div>

                          <div className="divide-y divide-gray-50">
                            {transactions
                              .filter(tx => tx.timestamp.startsWith(transactionMonth))
                              .map(tx => (
                                <div key={tx.id} className="py-6 flex items-center justify-between group">
                                  <div className="flex items-center gap-6">
                                    <div className="text-xs font-black text-gray-300 w-16">
                                      {new Date(tx.timestamp).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                    </div>
                                    <div>
                                      <p className="text-lg font-black text-gray-800">{tx.description}</p>
                                      <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                                          tx.type === 'reward' || tx.type === 'transfer_in' ? 'bg-orange-50 text-orange-500' : 'bg-red-50 text-red-500'
                                        }`}>
                                          {tx.type}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`text-xl font-black ${tx.type === 'reward' || tx.type === 'transfer_in' ? 'text-orange-600' : 'text-red-600'}`}>
                                    {tx.type === 'reward' || tx.type === 'transfer_in' ? '+' : '-'}{tx.amount.toLocaleString()}
                                  </div>
                                </div>
                              ))}
                            {transactions.filter(tx => tx.timestamp.startsWith(transactionMonth)).length === 0 && (
                              <div className="py-20 text-center text-gray-300">
                                <Coins size={64} className="mx-auto mb-6 opacity-10" />
                                <p className="text-lg font-black">해당 월에는 거래 내역이 없어요!</p>
                              </div>
                            )}
                          </div>
                        </motion.section>
                    </div>
                  )}

                    {activeTab === 'shop' && (
                      <motion.section 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50"
                      >
                        <h2 className="text-2xl font-black mb-8 flex items-center gap-3 text-gray-800">
                          <ShoppingBag size={28} className="text-orange-500" />
                          보상 상점
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {shopItems.map(item => (
                            <div key={item.id} className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 flex flex-col justify-between group hover:border-orange-200 transition-all shadow-sm">
                              <div className="mb-6">
                                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-gray-400 mb-6 group-hover:text-yellow-500 transition-colors shadow-sm">
                                  <Award size={32} />
                                </div>
                                <h3 className="text-xl font-black text-gray-800">{item.name}</h3>
                                <p className="text-sm font-bold text-gray-400 mt-2 leading-relaxed">{item.description}</p>
                              </div>
                              <button 
                                onClick={() => handleSpend(selectedStudent.id, item.price, item.name)}
                                className="w-full py-4 bg-gray-900 text-white rounded-2xl text-sm font-black shadow-xl shadow-gray-200 neo-button"
                              >
                                {item.price.toLocaleString()} {currencyName} 결제하기
                              </button>
                            </div>
                          ))}
                        </div>
                      </motion.section>
                    )}

                    {activeTab === 'stats' && (
                      <motion.section 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/50"
                      >
                        <h2 className="text-2xl font-black mb-8 flex items-center gap-3 text-gray-800">
                          <Target size={28} className="text-orange-500" />
                          학급 목표 기부
                        </h2>
                        <div className="space-y-8">
                          {goals.map(goal => (
                            <div key={goal.id} className="p-8 bg-orange-50 rounded-[2.5rem] border border-orange-100">
                              <h3 className="text-xl font-black text-orange-900 mb-4">{goal.title}</h3>
                              <div className="w-full h-5 bg-white rounded-full overflow-hidden mb-6 border border-orange-200 shadow-inner">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(goal.current_amount / goal.target_amount) * 100}%` }}
                                  className="h-full bg-orange-500"
                                />
                              </div>
                              <div className="flex items-center justify-between mb-8">
                                <span className="text-sm font-black text-orange-700 bg-white px-4 py-1.5 rounded-full border border-orange-100">진행률: {Math.round((goal.current_amount / goal.target_amount) * 100)}%</span>
                                <span className="text-sm font-black text-orange-700">{goal.current_amount.toLocaleString()} / {goal.target_amount.toLocaleString()}</span>
                              </div>
                              <div className="grid grid-cols-3 gap-3">
                                {[100, 500, 1000].map(amount => (
                                  <button
                                    key={amount}
                                    onClick={() => contributeToGoal(goal.id, amount)}
                                    className="py-4 bg-white border border-orange-200 rounded-2xl text-sm font-black text-orange-600 hover:bg-orange-500 hover:text-white transition-all shadow-sm"
                                  >
                                    {amount} 기부
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.section>
                    )}
                  </div>
                </div>
              )}
              {activeTab === 'guide' && (
                <div className="space-y-8 text-left">
                  <section className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50">
                    <div className="flex items-center gap-3 mb-6">
                      <HelpCircle size={24} className="text-orange-500" />
                      <h2 className="text-xl font-black text-gray-800">도움말</h2>
                    </div>
                    <p className="text-sm font-bold text-gray-500 leading-relaxed">
                      선생님 모드에서 학급을 관리하고 보상을 지급할 수 있습니다. 자세한 사용법은 선생님 PC 화면의 '사용 가이드' 탭을 확인해 주세요!
                    </p>
                  </section>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 px-8 py-6 flex justify-between items-center z-20 shadow-[0_-15px_40px_rgba(0,0,0,0.05)] rounded-t-[3rem]">
        {[
          { id: 'wallet', icon: Wallet, label: '자산' },
          { id: 'shop', icon: ShoppingBag, label: '상점' },
          { id: 'stats', icon: TrendingUp, label: '통계' },
          { id: 'settings', icon: SettingsIcon, label: '설정' },
          { id: 'guide', icon: HelpCircle, label: '가이드' }
        ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex flex-col items-center gap-2 transition-all ${activeTab === item.id ? 'text-orange-600 scale-110' : 'text-gray-300'}`}
            >
              <div className={`p-2.5 rounded-2xl ${activeTab === item.id ? 'bg-orange-50' : ''}`}>
                <item.icon size={24} />
              </div>
              <span className="text-[11px] font-black">{item.label}</span>
            </button>
        ))}
      </nav>

      <footer className="hidden md:block fixed bottom-6 right-10 z-10">
        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
          Created by 정윤아 & i-Scream
        </p>
      </footer>
    </div>
  );
}
