import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Battery,
  Bell,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  Handshake,
  Heart,
  Home,
  LayoutGrid,
  Lightbulb,
  LogOut,
  MapPin,
  MessageCircle,
  MoreVertical,
  Phone,
  Plus,
  PlusCircle,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  Signal,
  Smile,
  Sparkles,
  Star,
  Upload,
  User,
  Wifi,
} from 'lucide-react';

// ============================================================================
// [Supabase 초기 설정 규칙] 별도 .env 없이 바로 테스트 가능한 최상단 상수
// ============================================================================
const SUPABASE_URL = 'https://ousbyzldlsgkyrmbkezq.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_GE4EzqtXRSup8v6Xvz7Z6g_pvUi9vWH';

const isMockSupabase =
  !SUPABASE_URL ||
  SUPABASE_URL.includes('YOUR_SUPABASE_URL') ||
  !SUPABASE_ANON_KEY ||
  SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

const normalizedSupabaseUrl = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '');

let supabase: SupabaseClient | null = null;
if (!isMockSupabase) {
  try {
    supabase = createClient(normalizedSupabaseUrl, SUPABASE_ANON_KEY);
  } catch (err) {
    console.warn('Supabase 클라이언트 초기화 실패 -> Mock 모드로 전환됩니다.', err);
    supabase = null;
  }
}

// ============================================================================
// 타입 정의
// ============================================================================
type ScreenType =
  | 'onboarding'
  | 'home'
  | 'category'
  | 'detail'
  | 'register'
  | 'chat'
  | 'profile';

interface ProductItem {
  id: string;
  title: string;
  price: number;
  category: string;
  department: string;
  studentYear: string;
  sellerName: string;
  sellerBadge: string;
  mannerScore: number;
  locationShort: string;
  safeZones: string[];
  badgeText?: string;
  badgeVariant?: 'coral' | 'indigo';
  timeAgo: string;
  likes: number;
  hashtags: string[];
  imageUrl: string;
  fallbackColor: string;
  description: string;
}

interface ChatMessage {
  id: string;
  sender: 'other' | 'me' | 'system';
  text: string;
  time?: string;
}

interface UserSession {
  email: string;
  studentId: string;
  department: string;
  year: string;
  name: string;
  isMockLogin: boolean;
}

// ============================================================================
// 인하공업전문대학 재학생 목업(Mock) 데이터
// ============================================================================
const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'item-1',
    title: '항공기계과 정밀 실습 공구세트 (상태 A급)',
    price: 45000,
    category: '실습 기자재/공구',
    department: '항공기계과',
    studentYear: '23학번',
    sellerName: '항공기계과 23학번 학우',
    sellerBadge: 'A+ 모범거래자',
    mannerScore: 4.48,
    locationShort: '학생회관 로비',
    safeZones: [
      '학생회관 1층 로비 학생라운지',
      '도서관 정문 앞 안심 벤치',
      '7호관 종합관 정문 앞',
    ],
    badgeText: '실시간 찜 8명',
    badgeVariant: 'coral',
    timeAgo: '8분 전 등록',
    likes: 8,
    hashtags: ['#A급상태', '#실습필수품', '#누락부품없음'],
    imageUrl: '/src/assets/images/precision_toolset_case_1796114080479.jpg',
    fallbackColor: 'from-slate-200 to-slate-300',
    description:
      '1학년 2학기 정밀가공 실습 때 3번 사용하고 깔끔하게 보관한 공구세트입니다. 디지털 캘리퍼스와 스패너 전 구성품 누락 없이 알루미늄 케이스 그대로 드립니다.',
  },
  {
    id: 'item-2',
    title: 'C언어 콘서트 개정판 (필기 없음)',
    price: 18000,
    category: '전공서적/교재',
    department: '컴퓨터정보과',
    studentYear: '23학번',
    sellerName: '컴퓨터정보과 23학번 김학우',
    sellerBadge: 'A+ 모범거래자',
    mannerScore: 4.5,
    locationShort: '도서관 앞',
    safeZones: [
      '도서관 정문 앞 안심 벤치',
      '학생회관 1층 로비 학생라운지',
      '7호관 종합관 정문 앞',
    ],
    badgeText: '수강정정 마감임박',
    badgeVariant: 'indigo',
    timeAgo: '12분 전 등록',
    likes: 11,
    hashtags: ['#필기전혀없음', '#개정판', '#즉시직거래'],
    imageUrl: '/src/assets/images/c_programming_textbook_1796114081997.jpg',
    fallbackColor: 'from-indigo-100 to-blue-200',
    description:
      '컴퓨터정보과 C프로그래밍 전공 필수 교재입니다. 겉표지 구김 없고 내부 밑줄이나 필기 전혀 없이 깨끗합니다.',
  },
  {
    id: 'item-3',
    title: '기계요소설계 3판 전공교재 (중간고사 요약본 포함)',
    price: 22000,
    category: '전공서적/교재',
    department: '기계공학과',
    studentYear: '22학번',
    sellerName: '기계공학과 22학번 학우',
    sellerBadge: 'A+ 모범거래자',
    mannerScore: 4.45,
    locationShort: '학생회관 1층 로비',
    safeZones: [
      '학생회관 1층 로비 학생라운지',
      '도서관 정문 앞 안심 벤치',
      '7호관 종합관 정문 앞',
    ],
    badgeText: '실시간 찜 12명',
    badgeVariant: 'coral',
    timeAgo: '15분 전 등록',
    likes: 12,
    hashtags: ['#밑줄거의없음', '#중간고사요약포함', '#실물상태양호'],
    imageUrl: '/src/assets/images/mechanical_design_textbook_1796114080665.jpg',
    fallbackColor: 'from-amber-100 to-orange-100',
    description:
      '기계요소설계 3판 전공교재입니다. 직접 정리한 중간고사 핵심 공식 요약 프린트 10장도 함께 끼워드립니다.',
  },
  {
    id: 'item-4',
    title: '공업수학 10판 Kreyszig (솔루션 PDF 포함)',
    price: 25000,
    category: '전공서적/교재',
    department: '전기공학과',
    studentYear: '22학번',
    sellerName: '전기공학과 22학번 이학우',
    sellerBadge: '우수 거래자',
    mannerScore: 4.38,
    locationShort: '7호관 로비',
    safeZones: [
      '7호관 종합관 정문 앞',
      '학생회관 1층 로비 학생라운지',
      '도서관 정문 앞 안심 벤치',
    ],
    badgeText: '시험기간 필독',
    badgeVariant: 'indigo',
    timeAgo: '32분 전 등록',
    likes: 6,
    hashtags: ['#공업수학', '#연습문제풀이', '#교내직거래'],
    imageUrl: '/src/assets/images/engineering_math_textbook_1796114082288.jpg',
    fallbackColor: 'from-purple-100 to-indigo-100',
    description:
      '인하공전 공학계열 공통 공업수학 교재입니다. 인덱스 탭 깔끔하게 정리되어 있고 제본 상태 아주 좋습니다.',
  },
  {
    id: 'item-5',
    title: '아이패드 에어 5세대 64GB + 애플펜슬 2세대',
    price: 580000,
    category: '전자기기',
    department: '컴퓨터정보과',
    studentYear: '21학번',
    sellerName: '컴퓨터정보과 21학번 박학우',
    sellerBadge: 'A+ 모범거래자',
    mannerScore: 4.49,
    locationShort: '학생회관 1층 로비',
    safeZones: [
      '학생회관 1층 로비 학생라운지',
      '도서관 정문 앞 안심 벤치',
      '7호관 종합관 정문 앞',
    ],
    badgeText: '실시간 찜 15명',
    badgeVariant: 'coral',
    timeAgo: '1시간 전 등록',
    likes: 15,
    hashtags: ['#강의필기용', '#배터리효율96%', '#풀박스'],
    imageUrl: '/src/assets/images/ipad_air_pencil_1796114082381.jpg',
    fallbackColor: 'from-sky-100 to-indigo-100',
    description:
      '전공 필기용으로만 1년 사용한 아이패드 에어 5세대 스페이스그레이 + 애플펜슬 2세대 일괄 판매합니다. 종이질감 필름 부착 상태입니다.',
  },
  {
    id: 'item-6',
    title: '인하공전 항공기계과 과잠바 (L사이즈, 실착 2회)',
    price: 42000,
    category: '학과 점퍼/의류',
    department: '항공기계과',
    studentYear: '24학번',
    sellerName: '항공기계과 24학번 최학우',
    sellerBadge: '인증 학우',
    mannerScore: 4.35,
    locationShort: '도서관 정문 앞',
    safeZones: [
      '도서관 정문 앞 안심 벤치',
      '학생회관 1층 로비 학생라운지',
      '7호관 종합관 정문 앞',
    ],
    badgeText: '새상품급',
    badgeVariant: 'indigo',
    timeAgo: '2시간 전 등록',
    likes: 9,
    hashtags: ['#인하공전과잠', '#L사이즈', '#오염없음'],
    imageUrl: '/src/assets/images/college_varsity_jacket_1796114082583.jpg',
    fallbackColor: 'from-indigo-100 to-slate-200',
    description:
      '사이즈가 약간 커서 실착 2회 후 드라이클리닝만 해서 보관했습니다. 소매 가죽 부분 스크래치 전혀 없습니다.',
  },
];

const CATEGORIES = [
  '전체',
  '전공서적/교재',
  '실습 기자재/공구',
  '자취/원룸/생활',
  '전자기기',
  '학과 점퍼/의류',
];

const DEPARTMENT_OPTIONS = [
  '항공전자공학과 > 실습 기자재/공구',
  '컴퓨터정보과 > 전공서적/교재',
  '기계공학과 > 전공서적/교재',
  '항공기계과 > 실습 기자재/공구',
  '전기공학과 > 전공서적/교재',
  '실내건축과 > 자취/원룸/생활',
  '공통 > 전자기기',
  '공통 > 학과 점퍼/의류',
];

const formatKRW = (price: number) => `${price.toLocaleString('ko-KR')}원`;

// ============================================================================
// 이미지 컴포넌트 (로드 실패 시 깔끔한 대체 그래픽 제공)
// ============================================================================
const ProductImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackColor?: string;
}> = ({
  src,
  alt,
  className = '',
  fallbackColor = 'from-indigo-100 to-purple-100',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`bg-gradient-to-br ${fallbackColor} flex flex-col items-center justify-center text-indigo-700/75 p-4 ${className}`}
      >
        <BookOpen className="w-8 h-8 mb-1.5 opacity-80" />
        <span className="text-[11px] font-semibold text-center line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

// ============================================================================
// 상단 iOS 스타일 상태 표시줄 (9:41)
// ============================================================================
const StatusBar: React.FC<{
  rightExtra?: React.ReactNode;
}> = ({ rightExtra }) => (
  <div className="flex items-center justify-between px-6 pt-3 pb-1.5 bg-transparent select-none shrink-0 z-20">
    <span className="text-[14px] font-bold tracking-tight text-slate-900 tabular-nums">
      9:41
    </span>
    <div className="flex items-center gap-2">
      {rightExtra}
      <div className="flex items-center gap-1.5 text-slate-900">
        <Signal className="w-3.5 h-3.5 stroke-[2.5]" />
        <Wifi className="w-3.5 h-3.5 stroke-[2.5]" />
        <Battery className="w-4 h-4 stroke-[2.2] fill-slate-900" />
      </div>
    </div>
  </div>
);

// ============================================================================
// 하단 5탭 내비게이션 바
// ============================================================================
const BottomTabBar: React.FC<{
  activeTab: ScreenType;
  onNavigate: (tab: ScreenType) => void;
  unreadChatCount?: number;
}> = ({ activeTab, onNavigate, unreadChatCount = 1 }) => {
  const tabs: { id: ScreenType; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: '홈', icon: <Home className="w-5 h-5" /> },
    { id: 'category', label: '카테고리', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'register', label: '등록하기', icon: <PlusCircle className="w-5 h-5" /> },
    { id: 'chat', label: '채팅', icon: <MessageCircle className="w-5 h-5" /> },
    { id: 'profile', label: '내 정보', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <nav className="shrink-0 bg-white border-t border-slate-100 px-2 pt-2 pb-4 flex items-center justify-around z-30">
      {tabs.map((tab) => {
        const isActive =
          activeTab === tab.id || (activeTab === 'detail' && tab.id === 'home');
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            className={`relative flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] py-0.5 transition-colors cursor-pointer ${
              isActive ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <div className={isActive ? 'scale-105 transition-transform' : ''}>
              {tab.icon}
            </div>
            {tab.id === 'chat' && unreadChatCount > 0 && (
              <span className="absolute top-0.5 right-3 w-2 h-2 rounded-full bg-[#F9532D]" />
            )}
            <span
              className={`text-[10.5px] whitespace-nowrap ${
                isActive ? 'font-bold text-[#4F46E5]' : 'font-medium'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

// ============================================================================
// 메인 애플리케이션
// ============================================================================
export default function App() {
  const [screen, setScreen] = useState<ScreenType>('onboarding');
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    INITIAL_PRODUCTS[2].id
  );
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 로그인 세션 상태
  const [user, setUser] = useState<UserSession | null>(null);

  // 온보딩 OTP 상태
  const [authTab, setAuthTab] = useState<'email' | 'studentCard'>('email');
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(179); // 02:59
  const [authLoading, setAuthLoading] = useState(false);
  const [studentCardFileName, setStudentCardFileName] = useState<string | null>(null);
  const [authFeedback, setAuthFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // 상품 상세 안전거래 구역 선택
  const [selectedSafeZone, setSelectedSafeZone] = useState<string>(
    '학생회관 1층 로비 학생라운지'
  );
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});

  // 물품 등록 폼 상태 (4번 화면 기본값 반영)
  const [regTitle, setRegTitle] = useState(
    '2024 항공전자실습 교재 및 오실로스코프 리드선'
  );
  const [regCategory, setRegCategory] = useState(
    '항공전자공학과 > 실습 기자재/공구'
  );
  const [regPrice, setRegPrice] = useState('35,000');
  const [regZones, setRegZones] = useState<string[]>(['학생회관 1층 로비']);
  const [regShareTimetable, setRegShareTimetable] = useState(true);
  const [regAgreeNoShow, setRegAgreeNoShow] = useState(true);
  const [regPhotoCount, setRegPhotoCount] = useState(1);

  // 채팅 상태 (5번 화면)
  const [chatProduct, setChatProduct] = useState<ProductItem>(INITIAL_PRODUCTS[1]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<number>(0);
  const [chatInput, setChatInput] = useState('');
  const [unreadChatCount, setUnreadChatCount] = useState(1);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'other',
      text: '학우님 안녕하세요! 화요일 3교시 도서관 앞에서 뵐 수 있을까요?',
      time: '14:12',
    },
    {
      id: 'm2',
      sender: 'me',
      text: '네 좋습니다! 그때 뵙겠습니다.',
      time: '14:13',
    },
    {
      id: 'm3',
      sender: 'system',
      text: '직거래 약속이 확정되었습니다. 노쇼 방지를 위해 10분 전 캠퍼스 알림이 전송됩니다.',
    },
  ]);

  // 토스트 알림
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // OTP 카운트다운 타이머
  useEffect(() => {
    if (!otpSent || otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSent, otpCountdown]);

  const formatCountdown = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // 이메일 정규화 (@itc.ac.kr 중복 방지)
  const normalizeInhaEmail = (raw: string): { email: string; error?: string } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { email: '', error: '학번 또는 인하공전 웹메일 아이디를 입력해 주세요.' };
    }
    if (trimmed.includes('@')) {
      if (!trimmed.toLowerCase().endsWith('@itc.ac.kr')) {
        return {
          email: '',
          error: '인하공업전문대학 웹메일(@itc.ac.kr) 계정만 인증할 수 있습니다.',
        };
      }
      return { email: trimmed.toLowerCase() };
    }
    return { email: `${trimmed.toLowerCase()}@itc.ac.kr` };
  };

  // Skip (건너뛰기) -> 테스트 재학생 계정 로그인 (202312045@itc.ac.kr)
  const handleSkipOnboarding = () => {
    setUser({
      email: '202312045@itc.ac.kr',
      studentId: '202312045',
      department: '컴퓨터정보과',
      year: '23학번',
      name: '박인하',
      isMockLogin: true,
    });
    setScreen('home');
    showToast('202312045@itc.ac.kr 계정으로 체험 로그인되었습니다.');
  };

  // OTP 발송 (Supabase signInWithOtp)
  const handleSendOtp = async () => {
    const { email, error } = normalizeInhaEmail(emailInput);
    if (error) {
      setAuthFeedback({ type: 'error', message: error });
      return;
    }

    setAuthLoading(true);
    setAuthFeedback(null);

    if (isMockSupabase || !supabase) {
      setTimeout(() => {
        setAuthLoading(false);
        setOtpSent(true);
        setOtpCountdown(179);
        setAuthFeedback({
          type: 'info',
          message: `[Mock 모드] ${email}로 인증번호가 발송되었습니다. (아무 숫자 6자리를 입력하면 인증됩니다)`,
        });
      }, 350);
      return;
    }

    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
        },
      });

      if (otpError) {
        const lower = otpError.message.toLowerCase();
        if (
          lower.includes('rate') ||
          lower.includes('too many') ||
          lower.includes('limit') ||
          otpError.status === 429
        ) {
          setAuthFeedback({
            type: 'error',
            message:
              '이메일 발송 한도(rate limit)를 초과했습니다. 약 1분 뒤 다시 시도하시거나 우측 상단 "건너뛰기(Skip)"를 눌러 체험해 주세요.',
          });
        } else {
          setAuthFeedback({
            type: 'error',
            message: `인증번호 발송 중 오류가 발생했습니다. (${otpError.message})`,
          });
        }
        return;
      }

      setOtpSent(true);
      setOtpCountdown(179);
      setAuthFeedback({
        type: 'success',
        message: `${email}로 6자리 인증번호를 발송했습니다. 인하 웹메일함을 확인해 주세요.`,
      });
    } catch {
      setAuthFeedback({
        type: 'error',
        message:
          '네트워크 연결 오류로 인증 메일을 발송하지 못했습니다. 잠시 후 다시 시도하거나 "건너뛰기(Skip)"를 이용해 주세요.',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  // OTP 6자리 검증 (Supabase verifyOtp)
  const handleVerifyOtp = async (tokenValue: string) => {
    const cleanToken = tokenValue.replace(/\D/g, '').slice(0, 6);
    if (cleanToken.length !== 6) {
      setAuthFeedback({
        type: 'error',
        message: '6자리 인증번호를 모두 입력해 주세요.',
      });
      return;
    }

    const { email, error } = normalizeInhaEmail(emailInput);
    if (error) {
      setAuthFeedback({ type: 'error', message: error });
      return;
    }

    setAuthLoading(true);
    setAuthFeedback(null);

    if (isMockSupabase || !supabase) {
      setTimeout(() => {
        setAuthLoading(false);
        const studentId = email.split('@')[0];
        setUser({
          email,
          studentId,
          department: '컴퓨터정보과',
          year: studentId.startsWith('20') ? `${studentId.slice(2, 4)}학번` : '21학번',
          name: '박인하',
          isMockLogin: true,
        });
        setScreen('home');
        showToast(`${email} 인하인 인증이 완료되었습니다!`);
      }, 350);
      return;
    }

    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: cleanToken,
        type: 'email',
      });

      if (verifyError) {
        const lower = verifyError.message.toLowerCase();
        if (
          lower.includes('rate') ||
          lower.includes('too many') ||
          verifyError.status === 429
        ) {
          setAuthFeedback({
            type: 'error',
            message:
              '인증 시도 횟수가 초과되었습니다. 잠시 후 다시 시도하거나 "건너뛰기(Skip)"를 이용해 주세요.',
          });
        } else if (lower.includes('expired') || lower.includes('invalid') || lower.includes('token')) {
          setAuthFeedback({
            type: 'error',
            message: '인증번호가 올바르지 않거나 만료되었습니다. 메일의 6자리 번호를 다시 확인해 주세요.',
          });
        } else {
          setAuthFeedback({
            type: 'error',
            message: `인증 확인에 실패했습니다. (${verifyError.message})`,
          });
        }
        return;
      }

      const verifiedEmail = data.user?.email || email;
      const studentId = verifiedEmail.split('@')[0];
      setUser({
        email: verifiedEmail,
        studentId,
        department: '컴퓨터정보과',
        year: studentId.startsWith('20') ? `${studentId.slice(2, 4)}학번` : '21학번',
        name: '박인하',
        isMockLogin: false,
      });
      setScreen('home');
      showToast(`${verifiedEmail} 인하인 인증이 완료되었습니다!`);
    } catch {
      setAuthFeedback({
        type: 'error',
        message:
          '네트워크 오류로 인증을 완료하지 못했습니다. 연결 상태를 확인하거나 "건너뛰기(Skip)"를 눌러 주세요.',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  // OTP 6자리 입력 시 자동 검증 트리거
  const handleOtpInputChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 6);
    setOtpInput(digits);
    if (digits.length === 6 && emailInput.trim().length > 0 && !authLoading) {
      handleVerifyOtp(digits);
    }
  };

  // 현재 선택된 상품 객체
  const currentProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  // 홈 피드 필터링
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchCategory =
        selectedCategory === '전체' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  // 상품 클릭 -> 3번 상세 화면
  const openProductDetail = (item: ProductItem) => {
    setSelectedProductId(item.id);
    setSelectedSafeZone(item.safeZones[0]);
    setScreen('detail');
  };

  // 찜 토글
  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // 물품 등록 완료 -> 새 상품 피드 최상단 추가
  const handleRegisterSubmit = () => {
    if (!regTitle.trim()) {
      showToast('글 제목을 입력해 주세요.');
      return;
    }
    const numericPrice = Number(regPrice.replace(/[^0-9]/g, ''));
    if (!numericPrice || numericPrice <= 0) {
      showToast('올바른 판매 가격을 입력해 주세요.');
      return;
    }
    if (!regAgreeNoShow) {
      showToast('약속 노쇼 시 매너학점 차감 안내에 동의해 주세요.');
      return;
    }

    const [deptPart, catPart] = regCategory.split('>').map((s) => s.trim());
    const newItem: ProductItem = {
      id: `item-${Date.now()}`,
      title: regTitle.trim(),
      price: numericPrice,
      category: catPart || '실습 기자재/공구',
      department: deptPart || '항공전자공학과',
      studentYear: user?.year || '21학번',
      sellerName: `${user?.department || '컴퓨터정보과'} ${user?.year || '21학번'} ${
        user?.name || '박인하'
      }`,
      sellerBadge: 'A+ 모범거래자',
      mannerScore: 4.42,
      locationShort: regZones[0] || '학생회관 1층 로비',
      safeZones: [
        '학생회관 1층 로비 학생라운지',
        '도서관 정문 앞 안심 벤치',
        '7호관 종합관 정문 앞',
      ],
      badgeText: regShareTimetable ? '공강 매칭 ON' : '방금 등록됨',
      badgeVariant: 'indigo',
      timeAgo: '방금 전 등록',
      likes: 0,
      hashtags: ['#공강직거래가능', '#인하공전인증', '#실물상태양호'],
      imageUrl: '/src/assets/images/precision_toolset_case_1796114080479.jpg',
      fallbackColor: 'from-indigo-100 to-violet-100',
      description:
        '이번 학기 실습용으로 깨끗하게 사용한 물품입니다. 공강 시간에 교내 안전거래 구역에서 바로 직거래 가능합니다!',
    };

    setProducts((prev) => [newItem, ...prev]);
    setSelectedCategory('전체');
    setScreen('home');
    showToast('물품이 등록되어 인하공전 학우들에게 알림을 보냈습니다!');
  };

  // 채팅 메시지 전송
  const handleSendChat = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'me',
        text: trimmed,
        time: `${hh}:${mm}`,
      },
    ]);
    setChatInput('');
  };

  // 하단 5탭 전환 처리
  const handleTabNavigate = (tab: ScreenType) => {
    if (tab === 'chat') {
      setUnreadChatCount(0);
    }
    setScreen(tab);
  };

  // ==========================================================================
  // 화면 1: 온보딩 / 웹메일 인증
  // ==========================================================================
  const renderOnboarding = () => (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-[#F2F3FC] via-[#F7F8FE] to-white overflow-y-auto">
      <StatusBar
        rightExtra={
          <button
            type="button"
            onClick={handleSkipOnboarding}
            className="text-[11px] font-bold text-[#4F46E5] bg-[#E8EAFF] hover:bg-[#DCE0FF] px-2.5 py-1 rounded-full transition-colors cursor-pointer mr-1"
          >
            건너뛰기(Skip)
          </button>
        }
      />

      <div className="px-6 pt-3 pb-6 flex-1 flex flex-col">
        {/* 브랜드 로고 헤더 */}
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[#4F46E5] flex items-center justify-center shadow-md shadow-indigo-500/25">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[20px] font-extrabold tracking-tight text-slate-900">
              인하공전 마켓
            </span>
            <Handshake className="w-5 h-5 text-[#4F46E5]" />
          </div>
        </div>

        {/* 메인 카피 */}
        <h1 className="text-[26px] leading-[1.28] font-extrabold tracking-tight text-slate-900 mb-4">
          인하인만을 위한
          <br />
          안심 캠퍼스 중고거래
        </h1>

        {/* 행동심리학 신뢰 배지 */}
        <div className="flex items-center gap-2 bg-[#F4F5FF] border border-[#E2E4FA] rounded-xl px-3.5 py-2.5 mb-5">
          <ShieldCheck className="w-4 h-4 text-[#4F46E5] shrink-0 fill-indigo-600/15" />
          <span className="text-[12.5px] font-semibold text-slate-700">
            학우 인증 100% 완료된 안전 거래망 · 사기 피해 0건
          </span>
        </div>

        {/* 인증 카드 */}
        <div className="bg-white rounded-[22px] border border-slate-100 shadow-[0_8px_30px_rgba(79,70,229,0.06)] p-4 mb-4">
          {/* 세그먼트 탭 */}
          <div className="grid grid-cols-2 bg-[#F1F3F8] p-1 rounded-2xl mb-4">
            <button
              type="button"
              onClick={() => setAuthTab('email')}
              className={`py-2 px-2 rounded-xl text-[12px] font-bold leading-tight transition-all cursor-pointer ${
                authTab === 'email'
                  ? 'bg-white text-[#D94826] border-[1.5px] border-[#F9532D] shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              인하 웹메일 인증
              <br />
              (@itc.ac.kr)
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('studentCard')}
              className={`py-2 px-2 rounded-xl text-[12px] font-semibold leading-tight transition-all cursor-pointer ${
                authTab === 'studentCard'
                  ? 'bg-white text-[#4F46E5] border-[1.5px] border-[#4F46E5] shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              모바일 학생증 인증
            </button>
          </div>

          {authTab === 'email' ? (
            <div className="space-y-3.5">
              {/* 학교 웹메일 입력 */}
              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  학교 웹메일
                </label>
                <div className="flex items-center border border-slate-200 focus-within:border-[#4F46E5] rounded-xl px-3 py-1.5 bg-white transition-colors">
                  <input
                    type="text"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="학번 또는 아이디"
                    className="flex-1 min-w-0 text-[13.5px] text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                  />
                  {!emailInput.includes('@') && (
                    <span className="text-[13px] text-slate-500 font-medium mr-2 shrink-0">
                      @itc.ac.kr
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={handleSendOtp}
                    className="shrink-0 bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[12px] font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {authLoading ? '전송중...' : otpSent ? '재전송' : '인증번호 받기'}
                  </button>
                </div>
              </div>

              {/* 6자리 인증번호 확인 */}
              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  인증번호 확인
                </label>
                <div className="flex items-center border border-slate-200 focus-within:border-[#4F46E5] rounded-xl px-3.5 py-2.5 bg-white transition-colors">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => handleOtpInputChange(e.target.value)}
                    placeholder="6자리 인증번호 입력"
                    className="flex-1 text-[13.5px] tracking-widest text-slate-900 placeholder:tracking-normal placeholder:text-slate-400 outline-none bg-transparent"
                  />
                  <span className="text-[12px] font-bold text-[#E14A29] bg-[#FFF0EC] px-2.5 py-1 rounded-md tabular-nums shrink-0">
                    {formatCountdown(otpCountdown)}
                  </span>
                </div>
              </div>

              {authFeedback && (
                <div
                  className={`text-[11.5px] leading-relaxed rounded-xl px-3 py-2.5 font-medium ${
                    authFeedback.type === 'error'
                      ? 'bg-red-50 text-red-600 border border-red-100'
                      : authFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  }`}
                >
                  {authFeedback.message}
                </div>
              )}
            </div>
          ) : (
            <div className="py-3 flex flex-col items-center text-center">
              <label className="w-full border-2 border-dashed border-indigo-200 bg-[#F8F9FF] hover:bg-indigo-50/60 rounded-2xl p-5 mb-3 flex flex-col items-center cursor-pointer transition-colors">
                <Upload className="w-7 h-7 text-[#4F46E5] mb-2" />
                <p className="text-[13px] font-bold text-slate-800 mb-1">
                  {studentCardFileName
                    ? `선택됨: ${studentCardFileName}`
                    : '인하공전 모바일 학생증 캡처 업로드'}
                </p>
                <p className="text-[11.5px] text-slate-500">
                  학번과 재학 상태가 보이도록 업로드해 주세요
                </p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setStudentCardFileName(file.name);
                      showToast('학생증 이미지가 확인되었습니다. 시작하기를 눌러주세요.');
                    }
                  }}
                />
              </label>
              <button
                type="button"
                onClick={handleSkipOnboarding}
                className="text-[12px] font-bold text-[#4F46E5] hover:underline cursor-pointer"
              >
                샘플 학생증으로 즉시 체험하기 →
              </button>
            </div>
          )}
        </div>

        {/* 학생증 간편 승인 링크 */}
        <button
          type="button"
          onClick={() => setAuthTab('studentCard')}
          className="flex items-center justify-center gap-1 text-[12px] font-medium text-slate-500 hover:text-slate-700 py-2 mb-auto cursor-pointer"
        >
          <span>학생증 캡처본으로 간편 승인 받기</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {/* 하단 CTA 버튼 */}
        <div className="pt-3">
          <button
            type="button"
            disabled={authLoading}
            onClick={() => {
              if (authTab === 'studentCard' && studentCardFileName) {
                handleSkipOnboarding();
                return;
              }
              if (otpInput.length === 6) {
                handleVerifyOtp(otpInput);
              } else {
                handleSendOtp();
              }
            }}
            className="w-full bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-bold text-[15px] py-3.5 rounded-2xl shadow-lg shadow-indigo-500/25 transition-all cursor-pointer"
          >
            {authLoading ? '인증 확인 중...' : '인하인 인증하고 시작하기'}
          </button>
          <p className="text-[10.5px] text-center text-slate-400 leading-relaxed mt-3 px-2">
            인하공업전문대학 포털 및 학생 데이터는 암호화되어 안전하게 보호됩니다.
          </p>
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // 화면 2: 홈 피드
  // ==========================================================================
  const renderHome = () => (
    <div className="flex-1 flex flex-col bg-[#F8F9FD] overflow-hidden">
      <StatusBar />

      {/* 캠퍼스 위치 헤더 */}
      <header className="px-5 pt-2 pb-3 bg-white flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() =>
            showToast('현재 인하공전 용현동 캠퍼스 반경 500m 직거래 피드입니다.')
          }
          className="flex items-center gap-1.5 text-left cursor-pointer min-w-0"
        >
          <MapPin className="w-5 h-5 text-[#4F46E5] fill-indigo-600/15 shrink-0" />
          <span className="text-[17px] font-extrabold text-slate-900 tracking-tight leading-tight truncate">
            인하공전 캠퍼스 · 용현동
          </span>
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => searchInputRef.current?.focus()}
            aria-label="검색"
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => showToast('새로운 공강 직거래 알림 2건이 있습니다.')}
            aria-label="알림"
            className="relative w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#F9532D] ring-2 ring-white" />
          </button>
        </div>
      </header>

      {/* 스크롤 가능한 본문 */}
      <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-3.5">
        {/* 검색창 */}
        <div className="pt-2">
          <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-full px-4 py-2.5 shadow-sm focus-within:border-[#4F46E5]">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공 교재, 공구, 학과 점퍼 검색..."
              className="flex-1 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[11px] text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                지우기
              </button>
            )}
          </div>
        </div>

        {/* 실시간 사회적 증거(Social Proof) 배너 */}
        <div className="flex items-center gap-2.5 bg-[#EEEEFC] border border-[#E0E1FA] rounded-2xl px-3.5 py-2.5">
          <div className="w-6 h-6 rounded-full bg-[#FFF0EC] flex items-center justify-center shrink-0">
            <Flame className="w-3.5 h-3.5 text-[#F9532D] fill-[#F9532D]" />
          </div>
          <p className="text-[12px] font-bold text-[#3B33B8] leading-snug">
            오늘 컴퓨터정보과·항공기계과에서 전공서적 58건 거래 완료!
          </p>
        </div>

        {/* 카테고리 칩 */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 2열 상품 그리드 */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[14px] font-bold text-slate-700 mb-1">
              검색 결과가 없습니다
            </p>
            <p className="text-[12px] text-slate-400">
              다른 전공명이나 키워드로 검색해 보세요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openProductDetail(item)}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden text-left flex flex-col group cursor-pointer"
              >
                <div className="relative w-full aspect-[4/3.6] bg-slate-100 overflow-hidden">
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackColor={item.fallbackColor}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.badgeText && (
                    <span
                      className={`absolute top-2.5 left-2.5 text-[10.5px] font-bold text-white px-2.5 py-1 rounded-full shadow-sm ${
                        item.badgeVariant === 'coral'
                          ? 'bg-[#F9532D]'
                          : 'bg-[#4F46E5]'
                      }`}
                    >
                      {item.badgeText}
                    </span>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between w-full">
                  <div>
                    <h3 className="text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-500 mb-2">
                      {item.department} {item.studentYear}
                    </p>
                  </div>

                  <div>
                    <div className="inline-flex items-center gap-1 bg-[#F2F3FF] text-[#4F46E5] px-2 py-0.5 rounded-full mb-2 max-w-full">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="text-[10.5px] font-semibold truncate">
                        {item.locationShort}
                      </span>
                    </div>
                    <p className="text-[15px] font-extrabold text-slate-900 tabular-nums">
                      {formatKRW(item.price)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <BottomTabBar
        activeTab="home"
        onNavigate={handleTabNavigate}
        unreadChatCount={unreadChatCount}
      />
    </div>
  );

  // ==========================================================================
  // 보조 화면: 카테고리 탐색 (하단 5탭 중 2번째 탭 대응)
  // ==========================================================================
  const renderCategory = () => (
    <div className="flex-1 flex flex-col bg-[#F8F9FD] overflow-hidden">
      <StatusBar />
      <header className="px-5 pt-2 pb-3 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
        <h1 className="text-[18px] font-extrabold text-slate-900">학과별 카테고리</h1>
        <span className="text-[11.5px] font-semibold text-[#4F46E5] bg-[#EEF0FF] px-2.5 py-1 rounded-full">
          인하공전 24개 학과 연동
        </span>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h2 className="text-[13.5px] font-bold text-slate-800 mb-3">
            물품 카테고리 바로가기
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORIES.filter((c) => c !== '전체').map((cat) => {
              const count = products.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setScreen('home');
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#4F46E5] hover:bg-[#F7F8FF] transition-all text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-slate-800 truncate">
                      {cat}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                      {count}개 등록됨
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h2 className="text-[13.5px] font-bold text-slate-800 mb-3">
            인기 학과 전공관
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              '컴퓨터정보과',
              '항공기계과',
              '기계공학과',
              '항공전자공학과',
              '전기공학과',
              '실내건축과',
              '항공운항과',
            ].map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => {
                  setSearchQuery(dept);
                  setSelectedCategory('전체');
                  setScreen('home');
                }}
                className="px-3 py-1.5 rounded-full bg-[#F4F5FF] text-[#4F46E5] text-[12px] font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
              >
                #{dept}
              </button>
            ))}
          </div>
        </div>
      </div>

      <BottomTabBar
        activeTab="category"
        onNavigate={handleTabNavigate}
        unreadChatCount={unreadChatCount}
      />
    </div>
  );

  // ==========================================================================
  // 화면 3: 상품 상세
  // ==========================================================================
  const renderDetail = () => {
    const isLiked = !!likedIds[currentProduct.id];
    const displayLikes = currentProduct.likes + (isLiked ? 1 : 0);
    const isReserved = !!reservedIds[currentProduct.id];

    return (
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {/* 상단 상품 이미지 + 플로팅 버튼 */}
          <div className="relative h-[288px] w-full bg-slate-100">
            <StatusBar />
            <ProductImage
              src={currentProduct.imageUrl}
              alt={currentProduct.title}
              fallbackColor={currentProduct.fallbackColor}
              className="absolute inset-0 w-full h-full"
            />
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/25 to-transparent pointer-events-none" />

            <div className="relative z-20 flex items-center justify-between px-4 pt-2">
              <button
                type="button"
                onClick={() => setScreen('home')}
                aria-label="뒤로가기"
                className="w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm shadow flex items-center justify-center text-slate-800 hover:bg-white cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => showToast('상품 링크가 클립보드에 복사되었습니다.')}
                  aria-label="공유"
                  className="w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm shadow flex items-center justify-center text-slate-800 hover:bg-white cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => showToast('게시글 신고 및 관심 숨기기 메뉴')}
                  aria-label="더보기"
                  className="w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm shadow flex items-center justify-center text-slate-800 hover:bg-white cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            <span className="absolute bottom-3 right-3 bg-slate-900/75 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums">
              1/4
            </span>
          </div>

          {/* 본문 상세 정보 */}
          <div className="px-4 py-4 space-y-4">
            {/* 판매자 신뢰 카드 */}
            <div className="flex items-center justify-between bg-white border border-slate-100 rounded-2xl p-3.5 shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200 shrink-0">
                  <User className="w-6 h-6 text-[#4F46E5]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-[13.5px] font-extrabold text-slate-900 truncate">
                      {currentProduct.sellerName}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#4F46E5] fill-[#4F46E5] stroke-white shrink-0" />
                  </div>
                  <span className="inline-block mt-1 text-[10.5px] font-bold text-[#4F46E5] bg-[#EEF0FF] px-2 py-0.5 rounded-full">
                    {currentProduct.sellerBadge}
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0 ml-2">
                <p className="text-[10.5px] text-slate-400 font-medium">매너학점</p>
                <div className="flex items-center gap-1 justify-end mt-0.5 tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#F9532D] fill-[#F9532D]" />
                  <span className="text-[13.5px] font-extrabold text-slate-900">
                    {currentProduct.mannerScore.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-slate-400">/ 4.5</span>
                </div>
              </div>
            </div>

            {/* 제목 / 가격 / 해시태그 */}
            <div>
              <p className="text-[11.5px] font-medium text-slate-400 mb-1">
                {currentProduct.category} · {currentProduct.timeAgo}
              </p>
              <h1 className="text-[19px] font-extrabold text-slate-900 leading-snug mb-2">
                {currentProduct.title}
              </h1>
              <p className="text-[22px] font-extrabold text-slate-900 mb-3 tabular-nums">
                {formatKRW(currentProduct.price)}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {currentProduct.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-[13px] text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3">
                {currentProduct.description}
              </p>
            </div>

            {/* 인하공전 캠퍼스 안심거래 구역 선택 (디폴트 효과 넛지) */}
            <div className="pt-1">
              <h2 className="text-[14px] font-extrabold text-slate-900 mb-1.5">
                인하공전 캠퍼스 안심거래 구역 선택
              </h2>
              <div className="flex items-center gap-1.5 mb-2.5">
                <Lightbulb className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                <p className="text-[11.5px] font-medium text-slate-600">
                  인하인의 94%가 학생회관과 도서관 안심존에서 직거래합니다
                </p>
              </div>

              <div className="space-y-2">
                {currentProduct.safeZones.map((zone) => {
                  const selected = selectedSafeZone === zone;
                  return (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setSelectedSafeZone(zone)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border transition-all text-left cursor-pointer ${
                        selected
                          ? 'border-[#4F46E5] bg-[#F7F8FF]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            selected ? 'border-[#4F46E5]' : 'border-slate-300'
                          }`}
                        >
                          {selected && (
                            <div className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                          )}
                        </div>
                        <span
                          className={`text-[13px] ${
                            selected
                              ? 'font-bold text-slate-900'
                              : 'font-medium text-slate-700'
                          }`}
                        >
                          {zone}
                        </span>
                      </div>
                      {selected && (
                        <span className="text-[11px] font-bold text-[#4F46E5] shrink-0">
                          선택됨
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 액션 바 */}
        <div className="shrink-0 bg-white border-t border-slate-100 px-3.5 py-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleLike(currentProduct.id)}
            className="flex flex-col items-center justify-center px-2 py-1 text-slate-600 cursor-pointer shrink-0"
          >
            <Heart
              className={`w-5 h-5 transition-colors ${
                isLiked ? 'text-[#F9532D] fill-[#F9532D]' : 'text-slate-400'
              }`}
            />
            <span className="text-[10.5px] font-semibold mt-0.5 tabular-nums">
              찜 {displayLikes}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setChatProduct(currentProduct);
              setUnreadChatCount(0);
              setScreen('chat');
            }}
            className="px-3.5 py-3 rounded-xl border border-slate-200 text-[12.5px] font-bold text-slate-800 hover:bg-slate-50 shrink-0 cursor-pointer whitespace-nowrap"
          >
            1:1 채팅하기
          </button>

          <button
            type="button"
            onClick={() => {
              setReservedIds((prev) => ({ ...prev, [currentProduct.id]: true }));
              showToast(`${selectedSafeZone} 직거래 안심 예약이 완료되었습니다!`);
            }}
            className={`flex-1 py-3 px-2.5 rounded-xl text-white text-[12.5px] font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap truncate ${
              isReserved
                ? 'bg-emerald-600 shadow-emerald-500/20'
                : 'bg-[#F9532D] hover:bg-[#E04320] shadow-orange-500/20'
            }`}
          >
            {isReserved
              ? '안심 예약 완료됨'
              : `안심 예약 및 결제 (${formatKRW(currentProduct.price)})`}
          </button>
        </div>

        <BottomTabBar
          activeTab="detail"
          onNavigate={handleTabNavigate}
          unreadChatCount={unreadChatCount}
        />
      </div>
    );
  };

  // ==========================================================================
  // 화면 4: 물품 등록
  // ==========================================================================
  const renderRegister = () => {
    const toggleRegZone = (zone: string) => {
      setRegZones((prev) =>
        prev.includes(zone)
          ? prev.length > 1
            ? prev.filter((z) => z !== zone)
            : prev
          : [...prev, zone]
      );
    };

    return (
      <div className="flex-1 flex flex-col bg-[#F8F9FD] overflow-hidden">
        <StatusBar />
        <header className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => setScreen('home')}
            aria-label="뒤로가기"
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-[16px] font-extrabold text-slate-900">물품 등록하기</h1>
          <button
            type="button"
            onClick={() => showToast('작성 중인 물품 정보가 임시저장되었습니다.')}
            className="text-[12.5px] font-semibold text-slate-500 hover:text-slate-700 px-1 cursor-pointer"
          >
            임시저장
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* 사진 업로드 영역 */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRegPhotoCount((c) => (c < 10 ? c + 1 : 1))}
              className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-slate-500 hover:border-[#4F46E5] transition-colors cursor-pointer"
            >
              <Camera className="w-5 h-5 mb-1" />
              <span className="text-[11px] font-bold tabular-nums">
                {regPhotoCount}/10
              </span>
            </button>

            <div className="relative w-20 h-20 rounded-2xl border-2 border-[#4F46E5] bg-white overflow-hidden flex flex-col justify-end">
              <div className="flex-1 flex items-center justify-center bg-indigo-50/40">
                <Sparkles className="w-5 h-5 text-[#4F46E5]/55" />
              </div>
              <div className="bg-[#4F46E5] text-white text-[10px] font-bold text-center py-0.5">
                대표 사진
              </div>
            </div>
          </div>

          {/* 제목 / 카테고리 / 가격 카드 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-3.5 shadow-sm">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                글 제목
              </label>
              <input
                type="text"
                value={regTitle}
                onChange={(e) => setRegTitle(e.target.value)}
                placeholder="전공 교재명, 모델명, 상태를 입력해 주세요"
                className="w-full border border-slate-200 focus:border-[#4F46E5] rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                학과 및 카테고리
              </label>
              <div className="relative">
                <select
                  value={regCategory}
                  onChange={(e) => setRegCategory(e.target.value)}
                  className="w-full appearance-none border border-slate-200 focus:border-[#4F46E5] rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-slate-900 bg-white outline-none pr-9 cursor-pointer"
                >
                  {DEPARTMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                판매 가격
              </label>
              <div className="flex items-center border border-slate-200 focus-within:border-[#4F46E5] rounded-xl px-3.5 py-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  value={regPrice}
                  onChange={(e) => {
                    const num = e.target.value.replace(/[^0-9]/g, '');
                    setRegPrice(num ? Number(num).toLocaleString('ko-KR') : '');
                  }}
                  className="flex-1 text-[16px] font-extrabold text-slate-900 outline-none bg-transparent tabular-nums"
                />
                <span className="text-[12.5px] font-medium text-slate-400">
                  원 (KRW)
                </span>
              </div>
            </div>

            {/* 행동심리학 가격 앵커링 배지 */}
            <div className="flex items-start gap-2 bg-[#EEF0FF] rounded-xl px-3.5 py-2.5">
              <Lightbulb className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
              <p className="text-[11.5px] font-bold text-[#3B33B8] leading-snug">
                지난 학기 동일 학과 평균 거래가: 34,000원 ~ 38,000원
              </p>
            </div>
          </div>

          {/* 직거래 장소 + 공강 노출 + 노쇼 동의 카드 */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-4 shadow-sm">
            <div>
              <h2 className="text-[13.5px] font-extrabold text-slate-900 mb-2.5">
                희망 캠퍼스 직거래 장소
              </h2>
              <div className="flex flex-wrap gap-2">
                {['학생회관 1층 로비', '도서관 정문 앞', '7호관 종합관 앞'].map(
                  (zone) => {
                    const active = regZones.includes(zone);
                    return (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => toggleRegZone(zone)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#4F46E5] text-white'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {active && <MapPin className="w-3 h-3" />}
                        <span>{zone}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-bold text-slate-900">
                  내 이번 주 공강 시간 구매자에게 노출하기
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  인하공전 시간표 연동으로 공강 매칭률 UP
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegShareTimetable((v) => !v)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-colors shrink-0 cursor-pointer ${
                  regShareTimetable
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {regShareTimetable ? 'ON' : 'OFF'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRegAgreeNoShow((v) => !v)}
              className="flex items-start gap-2.5 text-left w-full cursor-pointer"
            >
              <div
                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  regAgreeNoShow
                    ? 'bg-[#4F46E5] text-white'
                    : 'border border-slate-300 bg-white'
                }`}
              >
                {regAgreeNoShow && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
              <span className="text-[11.5px] font-medium text-slate-600 leading-snug">
                약속 노쇼 시 캠퍼스 매너학점이 차감됨에 동의합니다 (필수)
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleRegisterSubmit}
            className="w-full py-3.5 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[14.5px] font-bold shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
          >
            등록 완료하고 학우들에게 알리기
          </button>
        </div>

        <BottomTabBar
          activeTab="register"
          onNavigate={handleTabNavigate}
          unreadChatCount={unreadChatCount}
        />
      </div>
    );
  };

  // ==========================================================================
  // 화면 5: 1:1 채팅 / 공강 시간표 약속 매칭
  // ==========================================================================
  const renderChat = () => {
    const slots = [
      '화요일 3교시 (12:00~13:15, 점심 공강)',
      '목요일 5교시 (15:00~16:00)',
    ];

    return (
      <div className="flex-1 flex flex-col bg-[#F8F9FD] overflow-hidden">
        <StatusBar />

        {/* 채팅 상단 헤더 */}
        <header className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setScreen('home')}
              aria-label="뒤로가기"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[15px] font-extrabold text-slate-900 truncate">
                {chatProduct.sellerName}
              </h1>
              <p className="text-[11px] font-bold text-[#4F46E5] tabular-nums">
                매너학점 {chatProduct.mannerScore.toFixed(1)} A+
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => showToast('안심번호 캠퍼스 보이스톡 연결 중...')}
              aria-label="통화"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => showToast('채팅방 알림 및 거래 옵션')}
              aria-label="더보기"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* 고정 상품 요약 바 */}
        <button
          type="button"
          onClick={() => openProductDetail(chatProduct)}
          className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden shrink-0">
              <ProductImage
                src={chatProduct.imageUrl}
                alt={chatProduct.title}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold text-slate-800 truncate">
                {chatProduct.title}
              </p>
              <p className="text-[14px] font-extrabold text-slate-900 tabular-nums">
                {formatKRW(chatProduct.price)}
              </p>
            </div>
          </div>

          <span className="shrink-0 bg-[#F9532D] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
            직거래 약속 진행중
          </span>
        </button>

        {/* 채팅 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* 인하공전 시간표 기반 공강 매칭 카드 */}
          <div className="bg-white rounded-2xl border border-[#E2E4FA] shadow-sm overflow-hidden">
            <div className="bg-[#EEF0FF] px-4 py-2.5 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-[#4F46E5] flex items-center justify-center">
                <Clock className="w-3 h-3 text-white" />
              </div>
              <span className="text-[13px] font-extrabold text-slate-900">
                인하공전 시간표 기반 공강 매칭
              </span>
            </div>

            <div className="p-3.5 space-y-2.5">
              <p className="text-[12px] font-medium text-slate-600 leading-snug">
                판매자와 구매자 모두 가능한 공강 시간대를 찾았습니다!
              </p>

              <div className="space-y-2">
                {slots.map((slot, idx) => {
                  const active = selectedTimeSlot === idx;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setSelectedTimeSlot(idx);
                        setMessages((prev) => [
                          ...prev,
                          {
                            id: `sys-${Date.now()}`,
                            sender: 'system',
                            text: `[${slot}] 시간대로 직거래 약속이 업데이트되었습니다.`,
                          },
                        ]);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-[12px] font-bold transition-all text-left cursor-pointer ${
                        active
                          ? 'bg-[#4F46E5] text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      {active ? (
                        <Star className="w-3.5 h-3.5 fill-white shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span>{slot}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1.5 border-t border-slate-100 flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                <span>만날 장소: 도서관 정문 앞 벤치 2번 구역</span>
              </div>
            </div>
          </div>

          {/* 메시지 버블 */}
          <div className="space-y-2.5">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-center mx-2"
                  >
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {msg.text}
                    </p>
                  </div>
                );
              }

              if (msg.sender === 'other') {
                return (
                  <div key={msg.id} className="flex items-end gap-1.5">
                    <div className="max-w-[76%] bg-white border border-slate-100 shadow-sm rounded-2xl rounded-tl-md px-3.5 py-2.5 text-[13px] text-slate-800 leading-snug">
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-slate-400 pb-0.5 tabular-nums">
                      {msg.time}
                    </span>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-end justify-end gap-1.5">
                  <span className="text-[10px] text-slate-400 pb-0.5 tabular-nums">
                    {msg.time}
                  </span>
                  <div className="max-w-[76%] bg-[#4F46E5] text-white shadow-sm rounded-2xl rounded-tr-md px-3.5 py-2.5 text-[13px] leading-snug">
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 채팅 입력바 */}
        <form
          onSubmit={handleSendChat}
          className="shrink-0 bg-white border-t border-slate-100 px-3 py-2.5 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => showToast('공강 시간표 재매칭 / 안전송금 메뉴')}
            aria-label="추가 기능"
            className="p-1.5 text-slate-500 hover:text-slate-700 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => showToast('실물 사진 첨부')}
            aria-label="사진 첨부"
            className="p-1.5 text-slate-500 hover:text-slate-700 cursor-pointer"
          >
            <Camera className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="메시지를 입력하세요..."
            className="flex-1 bg-slate-100 rounded-full px-4 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none"
          />
          <button
            type="submit"
            aria-label="전송"
            className="w-9 h-9 rounded-full bg-[#F9532D] hover:bg-[#E04320] flex items-center justify-center text-white shrink-0 shadow-sm cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <BottomTabBar
          activeTab="chat"
          onNavigate={handleTabNavigate}
          unreadChatCount={0}
        />
      </div>
    );
  };

  // ==========================================================================
  // 화면 6: 학생 프로필 (내 정보)
  // ==========================================================================
  const renderProfile = () => (
    <div className="flex-1 flex flex-col bg-[#F8F9FD] overflow-hidden">
      <StatusBar />

      <header className="px-5 pt-2 pb-3 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
        <h1 className="text-[19px] font-extrabold text-slate-900">내 정보</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUser(null);
              setScreen('onboarding');
              showToast('로그아웃되어 인증 화면으로 이동합니다.');
            }}
            title="인증 화면으로 돌아가기"
            aria-label="로그아웃"
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => showToast('캠퍼스 알림 및 계정 설정')}
            aria-label="설정"
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {/* 프로필 인증 카드 */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-3.5 mb-3">
            <div className="relative w-14 h-14 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <User className="w-7 h-7 text-[#4F46E5]" />
              <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
            </div>

            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#4F46E5] bg-[#EEF0FF] px-2.5 py-0.5 rounded-full mb-1">
                <CheckCircle2 className="w-3 h-3 fill-[#4F46E5] stroke-white" />
                인하공업전문대학 공식 인증 완료
              </span>
              <h2 className="text-[17px] font-extrabold text-slate-900 truncate">
                {user?.department || '컴퓨터정보과'} {user?.year || '21학번'}{' '}
                {user?.name || '박인하'}
              </h2>
              {user?.email && (
                <p className="text-[11px] text-slate-400 font-medium truncate">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['#컴퓨터정보과', '#3학년', '#알고리즘수강중'].map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* 캠퍼스 매너학점 카드 */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13.5px] font-extrabold text-slate-900">
              캠퍼스 매너학점
            </span>
            <span className="text-[11px] font-bold text-[#4F46E5] bg-[#EEF0FF] px-2.5 py-0.5 rounded-full">
              A+ 등급 (신뢰도 최우수 학우)
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 mb-2.5 tabular-nums">
            <span className="text-[28px] font-black text-[#4F46E5] tracking-tight">
              4.42
            </span>
            <span className="text-[17px] font-extrabold text-[#4F46E5]">
              / 4.5 만점
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#A855F7] to-[#F9532D]"
              style={{ width: '94%' }}
            />
          </div>

          <p className="text-[11.5px] font-medium text-slate-500">
            거래 성공 24회 · 시간 약속 준수 100% · 평균 응답 5분 이내
          </p>
        </div>

        {/* 받은 매너 칭찬 */}
        <div>
          <h3 className="text-[14px] font-extrabold text-slate-900 mb-2 px-0.5">
            받은 매너 칭찬
          </h3>
          <div className="space-y-2">
            {[
              {
                icon: <BookOpen className="w-4 h-4 text-[#4F46E5]" />,
                label: '책 상태가 설명과 같아요',
                count: 18,
              },
              {
                icon: <Clock className="w-4 h-4 text-[#4F46E5]" />,
                label: '공강 약속 시간 정확해요',
                count: 15,
              },
              {
                icon: <Smile className="w-4 h-4 text-[#4F46E5]" />,
                label: '친절하고 매너가 좋아요',
                count: 12,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  {row.icon}
                  <span className="text-[13px] font-semibold text-slate-800">
                    {row.label}
                  </span>
                </div>
                <span className="text-[13px] font-extrabold text-[#4F46E5] tabular-nums">
                  x{row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 학우 거래 후기 */}
        <div>
          <h3 className="text-[14px] font-extrabold text-slate-900 mb-2 px-0.5">
            학우 거래 후기
          </h3>
          <div className="space-y-2.5">
            {[
              {
                author: '항공기계과 24학번',
                text: '시험 전날 도서관 앞에서 빠르게 직거래해주셔서 덕분에 A 맞았습니다 감사합니다!',
              },
              {
                author: '실내건축과 22학번',
                text: '실습 도구 거의 새것처럼 포장해서 넘겨주셨어요. 매너 최고입니다.',
              },
            ].map((review) => (
              <div
                key={review.author}
                className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-sm"
              >
                <p className="text-[12px] font-bold text-[#4F46E5] mb-1">
                  {review.author}
                </p>
                <p className="text-[12.5px] text-slate-700 leading-relaxed">
                  {review.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomTabBar
        activeTab="profile"
        onNavigate={handleTabNavigate}
        unreadChatCount={unreadChatCount}
      />
    </div>
  );

  // ==========================================================================
  // 390px 중앙 모바일 스마트폰 프레임 렌더링
  // ==========================================================================
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200 flex items-center justify-center sm:py-6 sm:px-4">
      <div className="relative w-full max-w-[390px] h-screen sm:h-[844px] bg-white sm:rounded-[44px] sm:border-[8px] sm:border-[#1E1E2E] shadow-[0_28px_70px_-15px_rgba(30,27,75,0.28)] overflow-hidden flex flex-col">
        {screen === 'onboarding' && renderOnboarding()}
        {screen === 'home' && renderHome()}
        {screen === 'category' && renderCategory()}
        {screen === 'detail' && renderDetail()}
        {screen === 'register' && renderRegister()}
        {screen === 'chat' && renderChat()}
        {screen === 'profile' && renderProfile()}

        {/* 상단 토스트 알림 */}
        {toastMessage && (
          <div className="absolute top-14 left-4 right-4 z-50 pointer-events-none flex justify-center">
            <div className="bg-slate-900/92 backdrop-blur-md text-white text-[12px] font-semibold px-4 py-2.5 rounded-2xl shadow-lg text-center">
              {toastMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
