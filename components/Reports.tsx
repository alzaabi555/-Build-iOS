import React, { useState, useMemo, useEffect } from 'react';
import { ArrowRight, Check, Loader2, Award, TrendingUp, Users, FileText, Upload, Trash2, ChevronDown, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Student } from '../types';
import StudentReport from './StudentReport';
import { Drawer as DrawerSheet } from './ui/Drawer'; 
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import html2pdf from 'html2pdf.js';
import PageLayout from '../components/PageLayout'; 
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.js';

// @ts-ignore - Vite يحول الملف إلى رابط صالح داخل حزمة التطبيق
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.js?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
// =================================================================================
// ✅ الثوابت (تصنيفات الدرجات)
// =================================================================================
const GRADE_CATEGORIES = [
    { key: 'A', label: 'أ (ممتاز)', color: 'bg-emerald-100', bar: 'bg-emerald-500', text: 'text-emerald-700' },
    { key: 'B', label: 'ب (جيد جداً)', color: 'bg-blue-100', bar: 'bg-blue-500', text: 'text-blue-700' },
    { key: 'C', label: 'ج (جيد)', color: 'bg-yellow-100', bar: 'bg-yellow-400', text: 'text-yellow-700' },
    { key: 'D', label: 'د (مقبول)', color: 'bg-orange-100', bar: 'bg-orange-400', text: 'text-orange-700' },
    { key: 'F', label: 'هـ (ضعيف)', color: 'bg-rose-100', bar: 'bg-rose-500', text: 'text-rose-700' },
];

// =================================================================================
// ✅ أيقونات 3D 
// =================================================================================

const Icon3DParentCard = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradCard" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <rect x="15" y="30" width="70" height="40" rx="6" fill="url(#gradCard)" />
    <circle cx="30" cy="50" r="8" fill="white" opacity="0.9" />
    <rect x="45" y="45" width="30" height="4" rx="2" fill="white" opacity="0.9" />
    <rect x="45" y="55" width="20" height="4" rx="2" fill="white" opacity="0.9" />
    <path d="M15 50 L20 50 M80 50 L85 50" stroke="white" strokeWidth="2" strokeDasharray="2 2" />
  </svg>
);

const Icon3DReportCenter = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradRep" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <rect x="20" y="15" width="60" height="70" rx="8" fill="url(#gradRep)" />
    <rect x="30" y="30" width="40" height="5" rx="2" fill="white" opacity="0.8" />
    <rect x="30" y="45" width="40" height="5" rx="2" fill="white" opacity="0.8" />
    <rect x="30" y="60" width="25" height="5" rx="2" fill="white" opacity="0.8" />
    <circle cx="70" cy="70" r="8" fill="#fbbf24" />
  </svg>
);

const Icon3DStudent = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradUser" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#818cf8" />
        <stop offset="100%" stopColor="#4f46e5" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="35" r="18" fill="url(#gradUser)" />
    <path d="M20 85 Q50 55 80 85" fill="url(#gradUser)" />
  </svg>
);

const Icon3DGrades = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradChart" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <rect x="20" y="50" width="15" height="30" rx="3" fill="url(#gradChart)" />
    <rect x="42" y="30" width="15" height="50" rx="3" fill="url(#gradChart)" />
    <rect x="64" y="15" width="15" height="65" rx="3" fill="url(#gradChart)" />
    <path d="M10 85 H90" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

const Icon3DCertificate = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradCert" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="40" r="25" fill="url(#gradCert)" />
    <circle cx="50" cy="40" r="18" fill="none" stroke="white" strokeWidth="3" strokeDasharray="4 2" />
    <path d="M35 60 L25 85 L40 75 L55 85 L45 60" fill="#f59e0b" stroke="white" strokeWidth="1" />
    <path d="M65 60 L75 85 L60 75 L45 85 L55 60" fill="#f59e0b" stroke="white" strokeWidth="1" />
  </svg>
);

const Icon3DSummon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradWarn" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f87171" />
        <stop offset="100%" stopColor="#dc2626" />
      </linearGradient>
    </defs>
    <path d="M50 15 L85 80 H15 Z" fill="url(#gradWarn)" stroke="white" strokeWidth="3" strokeLinejoin="round" />
    <path d="M50 35 V60" stroke="white" strokeWidth="6" strokeLinecap="round" />
    <circle cx="50" cy="70" r="4" fill="white" />
  </svg>
);

const Icon3DPrint = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradPrint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    <rect x="25" y="40" width="50" height="30" rx="4" fill="url(#gradPrint)" />
    <path d="M35 40 V25 H65 V40" fill="white" opacity="0.9" />
    <path d="M35 60 V75 H65 V60" fill="white" />
    <rect x="60" y="48" width="5" height="5" rx="1" fill="#4ade80" />
  </svg>
);

const Icon3DSettings = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradSet" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="25" fill="none" stroke="url(#gradSet)" strokeWidth="15" strokeDasharray="12 8" />
    <circle cx="50" cy="50" r="12" fill="#64748b" />
  </svg>
);

const Icon3DLayers = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradLay" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#a78bfa" />
        <stop offset="100%" stopColor="#7c3aed" />
      </linearGradient>
    </defs>
    <path d="M15 40 L50 20 L85 40 L50 60 Z" fill="url(#gradLay)" />
    <path d="M15 55 L50 75 L85 55" fill="none" stroke="url(#gradLay)" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const Icon3DDocument = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradDoc" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#db2777" />
      </linearGradient>
    </defs>
    <rect x="25" y="20" width="50" height="60" rx="5" fill="url(#gradDoc)" />
    <path d="M35 35 H65 M35 45 H65 M35 55 H50" stroke="white" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

const Icon3DEye = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradEye" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <path d="M15 50 Q50 15 85 50 Q50 85 15 50" fill="white" />
    <circle cx="50" cy="50" r="18" fill="url(#gradEye)" />
    <circle cx="55" cy="45" r="5" fill="white" opacity="0.6" />
  </svg>
);

const Icon3DAnalytics = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className || "w-6 h-6"} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gradBar1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="gradBar2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
      <linearGradient id="gradBar3" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#db2777" />
      </linearGradient>
    </defs>
    <rect x="15" y="50" width="15" height="35" rx="4" fill="url(#gradBar1)" />
    <rect x="42" y="25" width="15" height="60" rx="4" fill="url(#gradBar2)" />
    <rect x="69" y="40" width="15" height="45" rx="4" fill="url(#gradBar3)" />
    <path d="M10 90 H90" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
    <path d="M22 40 L49 15 L76 30" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="49" cy="15" r="4" fill="#fbbf24" />
    <circle cx="76" cy="30" r="4" fill="#fbbf24" />
  </svg>
);

// =================================================================================

interface ReportsProps {
  initialTab?: 'student_report' | 'grades_record' | 'certificates' | 'parent_cards' | 'summon' | 'analytics';
}

type AcademicReportScope = 'sem1' | 'sem2' | 'final';

const DEFAULT_REPORT_GRADING_SETTINGS = {
  totalScore: 100,
  finalExamWeight: 40,
  finalExamName: 'الامتحان النهائي'
};

const getGradingSettings = () => {
  try {
    const saved = localStorage.getItem('rased_grading_settings');
    const parsed = saved ? JSON.parse(saved) : null;

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_REPORT_GRADING_SETTINGS };
    }

    const totalScore = Number(parsed.totalScore);
    const finalExamWeight = Number(
      parsed.finalExamWeight ?? parsed.finalExamScore
    );
    const safeTotalScore =
      Number.isFinite(totalScore) && totalScore > 0
        ? totalScore
        : DEFAULT_REPORT_GRADING_SETTINGS.totalScore;
    const safeFinalExamWeight =
      Number.isFinite(finalExamWeight) &&
      finalExamWeight >= 0 &&
      finalExamWeight <= safeTotalScore
        ? finalExamWeight
        : DEFAULT_REPORT_GRADING_SETTINGS.finalExamWeight;

    return {
      ...DEFAULT_REPORT_GRADING_SETTINGS,
      ...parsed,
      totalScore: safeTotalScore,
      finalExamWeight: safeFinalExamWeight,
      finalExamName:
        String(parsed.finalExamName || '').trim() ||
        DEFAULT_REPORT_GRADING_SETTINGS.finalExamName
    };
  } catch (error) {
    console.error('Unable to read report grading settings:', error);
    return { ...DEFAULT_REPORT_GRADING_SETTINGS };
  }
};

const getGradeCategoryLabel = (
  categoryKey: string,
  t: (key: string) => string
) => {
  const translationKeys: Record<string, string> = {
    A: 'analyticsGradeA',
    B: 'analyticsGradeB',
    C: 'analyticsGradeC',
    D: 'analyticsGradeD',
    F: 'analyticsGradeF'
  };

  const translationKey = translationKeys[categoryKey];
  return translationKey ? t(translationKey) : categoryKey;
};

// =================================================================================
// ✅ ثوابت ودوال حساب نسبة انتشار الإتقان في الامتحان النهائي (الجدول 8)
// =================================================================================
const FINAL_EXAM_MASTERY_THRESHOLD = 30;

const MASTERY_JUDGMENT_SCALE = [
  {
    code: 1,
    label: 'متميّز',
    rangeLabel: '70% فأكثر',
    min: 70,
    bgHex: '#15803d',
    softBgHex: '#dcfce7',
    textHex: '#ffffff',
    softTextHex: '#14532d',
    borderHex: '#15803d',
    recommendation:
      'تحقق مستوى متميّز في انتشار الإتقان (70% فأكثر)؛ يوصى باستدامة الأداء وتفعيل البرامج الإثرائية ونقل أثر الممارسات التدريسية الناجحة بين الشعب.'
  },
  {
    code: 2,
    label: 'جيّد',
    rangeLabel: '60% إلى ما دون 70%',
    min: 60,
    bgHex: '#84cc16',
    softBgHex: '#ecfccb',
    textHex: '#ffffff',
    softTextHex: '#365314',
    borderHex: '#65a30d',
    recommendation:
      'مستوى انتشار الإتقان جيّد؛ يوصى بتقديم أنشطة تعزيزية مركّزة للطلبة القريبين من درجة الإتقان (25–29) للارتقاء إلى فئة التميّز (70% فأكثر).'
  },
  {
    code: 3,
    label: 'ملائم',
    rangeLabel: '50% إلى ما دون 60%',
    min: 50,
    bgHex: '#facc15',
    softBgHex: '#fef9c3',
    textHex: '#111827',
    softTextHex: '#713f12',
    borderHex: '#ca8a04',
    recommendation:
      'مستوى انتشار الإتقان ملائم؛ يوصى بتحليل فقرات الامتحان النهائي الأقل إتقاناً وتكثيف التدريبات الصفية الموجهة لرفع النسبة.'
  },
  {
    code: 4,
    label: 'غير ملائم',
    rangeLabel: '40% إلى ما دون 50%',
    min: 40,
    bgHex: '#fb923c',
    softBgHex: '#ffedd5',
    textHex: '#ffffff',
    softTextHex: '#7c2d12',
    borderHex: '#ea580c',
    recommendation:
      'مستوى انتشار الإتقان غير ملائم؛ يتطلب إعداد خطة علاجية محددة الأهداف والزمن ومراجعة أساليب التقويم التكويني والتواصل الدوري مع أولياء الأمور.'
  },
  {
    code: 5,
    label: 'تحتاج إلى تدخل سريع',
    rangeLabel: 'أقل من 40%',
    min: 0,
    bgHex: '#dc2626',
    softBgHex: '#fee2e2',
    textHex: '#ffffff',
    softTextHex: '#7f1d1d',
    borderHex: '#dc2626',
    recommendation:
      'النتيجة تحتاج إلى تدخل سريع (أقل من 40%)؛ يوصى ببناء خطة معالجة عاجلة بالتنسيق مع إدارة المدرسة والمشرف التربوي، وتشخيص فجوات التعلم الأساسية فوراً.'
  }
] as const;

const getMasteryJudgment = (rawRate: number) => {
  if (rawRate >= 70) return MASTERY_JUDGMENT_SCALE[0];
  if (rawRate >= 60) return MASTERY_JUDGMENT_SCALE[1];
  if (rawRate >= 50) return MASTERY_JUDGMENT_SCALE[2];
  if (rawRate >= 40) return MASTERY_JUDGMENT_SCALE[3];
  return MASTERY_JUDGMENT_SCALE[4];
};

const toSafeNumericGrade = (value: any): number => {
  if (value === null || value === undefined || value === '') return 0;
  const num = Number(String(value).replace(',', '.'));
  return Number.isNaN(num) ? 0 : num;
};

// استخراج درجة الامتحان النهائي للطالب في فصل دراسي محدد (1 أو 2)
const extractFinalExamScore = (
  student: any,
  semester: 1 | 2,
  assessmentTools: any[]
): number | null => {
  const settings = getGradingSettings();
  const configuredExamName = String(settings?.finalExamName || '').trim();
  const finalToolPattern = /نهائي|نهائى|امتحان|الاختبار النهائي|final/i;

  const matchingToolNames = new Set<string>();
  if (configuredExamName) matchingToolNames.add(configuredExamName);
  matchingToolNames.add('الامتحان النهائي');
  matchingToolNames.add('Final Exam');

  (Array.isArray(assessmentTools) ? assessmentTools : []).forEach((tool: any) => {
    const name = String(tool?.name || tool?.title || '').trim();
    if (!name) return;
    const toolSem = tool?.semester ? String(tool.semester) : '';
    const matchesSem = !toolSem || toolSem === String(semester);
    if (matchesSem && (name === configuredExamName || finalToolPattern.test(name))) {
      matchingToolNames.add(name);
    }
  });

  const grades = Array.isArray(student?.grades) ? student.grades : [];
  const matchingGrades = grades.filter((g: any) => {
    const gSem = String(g?.semester || '1');
    if (gSem !== String(semester)) return false;
    const cat = String(g?.category || g?.toolName || g?.title || '').trim();
    if (!cat) return false;
    return matchingToolNames.has(cat) || finalToolPattern.test(cat);
  });

  if (matchingGrades.length === 0) return null;

  return matchingGrades.reduce(
    (sum: number, g: any) => sum + toSafeNumericGrade(g?.score),
    0
  );
};

// حساب كتلة الإتقان لمجموعة طلاب (شعبة واحدة أو جميع شعب المعلم)
const computeMasteryBucket = (
  studentsList: any[],
  semester: 1 | 2 | 'final',
  assessmentTools: any[]
) => {
  const safeList = Array.isArray(studentsList) ? studentsList : [];
  const totalStudents = safeList.length;
  let masteredCount = 0;

  safeList.forEach(student => {
    if (semester === 1 || semester === 2) {
      const score = extractFinalExamScore(student, semester, assessmentTools);
      if (score !== null && score >= FINAL_EXAM_MASTERY_THRESHOLD) {
        masteredCount += 1;
      }
    } else {
      const s1 = extractFinalExamScore(student, 1, assessmentTools);
      const s2 = extractFinalExamScore(student, 2, assessmentTools);
      if (s1 !== null && s2 !== null) {
        if ((s1 + s2) / 2 >= FINAL_EXAM_MASTERY_THRESHOLD) masteredCount += 1;
      } else if (s1 !== null && s1 >= FINAL_EXAM_MASTERY_THRESHOLD) {
        masteredCount += 1;
      } else if (s2 !== null && s2 >= FINAL_EXAM_MASTERY_THRESHOLD) {
        masteredCount += 1;
      }
    }
  });

  const rawRate = totalStudents > 0 ? (masteredCount / totalStudents) * 100 : 0;
  const rate = Number(rawRate.toFixed(1));

  return {
    totalStudents,
    masteredCount,
    notMasteredCount: Math.max(0, totalStudents - masteredCount),
    rawRate,
    rate,
    judgment: getMasteryJudgment(rawRate)
  };
};

// --- نافذة المعاينة (Print Preview Modal) ---
const PrintPreviewModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: React.ReactNode;
  landscape?: boolean;
}> = ({ isOpen, onClose, title, content, landscape }) => {
  const { t, dir } = useApp(); 
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = async () => {
    const element = document.getElementById('preview-content-area');
    if (!element) return;

    setIsPrinting(true);

    const scrollContainer = document.getElementById('preview-scroll-container');
    if (scrollContainer) scrollContainer.scrollTop = 0;

    const opt = {
      margin: [0, 0, 0, 0],
      filename: `${title.replace(/\s/g, '_')}_${new Date().getTime()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', windowWidth: landscape ? 1123 : 794 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: landscape ? 'landscape' : 'portrait' },
     pagebreak: {
  mode: ['css', 'legacy'],
  avoid: ['.avoid-break']
}
    };

    try {
      // Render multi-page documents sheet by sheet so canvas height never exceeds browser limits.
      const pagedDocument = element.querySelector('[data-pdf-paged-document="true"], [data-parent-cards-document="true"]');
      if (pagedDocument) {
        const pages = Array.from(pagedDocument.querySelectorAll<HTMLElement>('[data-pdf-page="true"], [data-parent-cards-page="true"]'));
        if (pages.length === 0) return;
        await document.fonts.ready;

        const orientation = landscape ? 'landscape' : 'portrait';
        const pageWindowWidth = landscape ? 1123 : 794;
        const pageCssWidth = landscape ? '297mm' : '210mm';
        const isParentCards = pagedDocument.hasAttribute('data-parent-cards-document');

        const exportHost = document.createElement('div');
        exportHost.style.cssText = `position:absolute;left:-100000px;top:0;width:${pageCssWidth};margin:0;padding:0;background:#fff;color:#000;pointer-events:none;`;
        exportHost.dir = dir;
        exportHost.style.fontFamily = 'Tajawal, sans-serif';
        document.body.appendChild(exportHost);

        try {
          let pdf: any = null;
          for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
            const sheet = pages[pageIndex].cloneNode(true) as HTMLElement;
            sheet.style.margin = '0';
            sheet.style.breakAfter = 'auto';
            sheet.style.pageBreakAfter = 'auto';
            exportHost.replaceChildren(sheet);

            await Promise.all(Array.from(sheet.querySelectorAll('img')).map(async (image) => {
              if (!image.complete) {
                await new Promise<void>((resolve) => {
                  image.addEventListener('load', () => resolve(), { once: true });
                  image.addEventListener('error', () => resolve(), { once: true });
                });
              }
              if (image.decode) await image.decode().catch(() => undefined);
            }));

            const pageOptions = {
              ...opt,
              html2canvas: { ...opt.html2canvas, windowWidth: pageWindowWidth, scrollX: 0, scrollY: 0 },
              jsPDF: { unit: 'mm', format: 'a4', orientation },
              pagebreak: { mode: [] }
            };
            const pageWorker = html2pdf().set(pageOptions).from(sheet).toCanvas();
            const canvas = await pageWorker.get('canvas');
            if (!pdf) {
              // Use the actual jsPDF instance; its .constructor is not the jsPDF factory.
              pdf = await pageWorker.toPdf().get('pdf');
              // Replace html2pdf's automatically sliced pages with one blank A4 page.
              const generatedPages = pdf.internal.getNumberOfPages();
              pdf.addPage('a4', orientation);
              for (let page = generatedPages; page >= 1; page -= 1) {
                pdf.deletePage(page);
              }
              pdf.setPage(1);
            } else {
              pdf.addPage('a4', orientation);
            }
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
            const yOffset = isParentCards ? (pageHeight - canvas.height * ratio) / 2 : 0;
            pdf.addImage(
              canvas.toDataURL('image/jpeg', 0.98), 'JPEG',
              (pageWidth - canvas.width * ratio) / 2,
              yOffset,
              canvas.width * ratio, canvas.height * ratio
            );
            canvas.width = 0;
            canvas.height = 0;
          }
          if (Capacitor.isNativePlatform()) {
            const pdfBase64 = pdf.output('datauristring');
            const result = await Filesystem.writeFile({
              path: opt.filename,
              data: pdfBase64.split(',')[1],
              directory: Directory.Cache
            });
            await Share.share({ title: title, url: result.uri, dialogTitle: t('shareReport') });
          } else {
            await pdf.save(opt.filename);
          }
        } finally {
          exportHost.remove();
        }
        return;
      }

      const worker = html2pdf().set(opt).from(element).toPdf();
      if (Capacitor.isNativePlatform()) {
        const pdfBase64 = await worker.output('datauristring');
        const result = await Filesystem.writeFile({
          path: opt.filename,
          data: pdfBase64.split(',')[1],
          directory: Directory.Cache
        });
        await Share.share({ title: title, url: result.uri, dialogTitle: t('shareReport') });
      } else {
        worker.save();
      }
    } catch (e) {
      console.error("Print Error:", e);
      alert(t('pdfGenerationError'));
    } finally {
      setIsPrinting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-[99999] bg-bgMain/95 backdrop-blur-sm ${dir === 'rtl' ? 'md:pr-[18rem]' : 'md:pl-[18rem]'} flex flex-col`} dir={dir}>
      <div id="preview-scroll-container" className="h-full overflow-auto p-4 md:p-8 custom-scrollbar">
        
        <div className="sticky top-0 z-50 bg-bgCard text-textPrimary p-4 flex justify-between items-center border border-borderColor shadow-2xl rounded-2xl mb-6 backdrop-blur-md">
          <button
            onClick={onClose}
            className="bg-rose-500 hover:bg-rose-600 text-white px-4 md:px-6 py-2.5 rounded-xl font-black flex items-center gap-2 shadow-lg transition-all active:scale-95"
          >
            <ArrowRight className={`w-5 h-5 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
            <span className="hidden sm:inline">{t('closeAndReturn')}</span>
          </button>

          <div className="text-center flex-1 px-4">
            <h3 className="font-black text-lg text-primary">{title}</h3>
            <p className="text-[10px] text-textSecondary font-mono tracking-widest">{landscape ? 'A4 Landscape' : 'A4 Portrait'}</p>
          </div>

          <button
            onClick={handlePrint}
            disabled={isPrinting}
            className="bg-primary hover:bg-primary/80 text-white px-4 md:px-6 py-2.5 rounded-xl font-black flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all active:scale-95 pointer-events-auto"
          >
            {isPrinting ? <Loader2 className="animate-spin w-5 h-5" /> : <Icon3DPrint className="w-5 h-5" />}
            <span className="hidden sm:inline">{isPrinting ? t('processingPrint') : t('exportToPrint')}</span>
          </button>
        </div>

        <div className="flex justify-center pb-20">
          <div
            id="preview-content-area"
            className="bg-white text-black shadow-[0_0_50px_rgba(0,0,0,0.5)]"
            style={{
              width: landscape ? '297mm' : '210mm',
              minHeight: landscape ? '210mm' : '297mm',
              padding: '0',
              direction: dir, 
              fontFamily: 'Tajawal, sans-serif',
              backgroundColor: '#ffffff',
              color: '#000000',
              boxSizing: 'border-box'
            }}
          >
            {content}
          </div>
        </div>
      </div>
    </div>
  );
};

// =================================================================================
// ✅ القوالب المحدثة (للتباعة)
// =================================================================================

// 💉 قالب طباعة الإحصائيات المطور (يدعم وضعي الشعبة الواحدة وجميع شعب المعلم + نسبة الإتقان والجدول 8)
const AnalyticsTemplate = ({
  data,
  teacherInfo,
  targetClass,
  targetGrade = 'all',
  reportScope
}: any) => {
  const { t, dir, language } = useApp();

  const isAllClassesMode = !targetClass || targetClass === 'all';
  const isAllTeacherClassesMode = isAllClassesMode && (!targetGrade || targetGrade === 'all');

  const date = new Date().toLocaleDateString(
    language === 'ar' ? 'ar-EG' : 'en-US'
  );

  const scopeTitle =
    reportScope === 'sem1'
      ? t('firstSemesterResultsReport')
      : reportScope === 'sem2'
        ? t('secondSemesterResultsReport')
        : t('annualResultsReport');

  const scoreLabel =
    reportScope === 'sem1'
      ? t('firstSemesterScore')
      : reportScope === 'sem2'
        ? t('secondSemesterScore')
        : t('finalAverageLabel');

  const selectedData = data?.[reportScope] || {
    A: [],
    B: [],
    C: [],
    D: [],
    F: [],
    incomplete: [],
    totalScore: 0,
    completedCount: 0
  };

  const totalStudents = data?.totalStudents || 0;

  const completedCount =
    reportScope === 'final'
      ? selectedData.completedCount || 0
      : totalStudents;

  const baseCount = completedCount > 0 ? completedCount : 0;

  const average =
    baseCount > 0 ? Math.round((selectedData.totalScore || 0) / baseCount) : 0;

  const getStudentScore = (student: any) => {
    if (reportScope === 'final') return Number(student.final || 0);
    return Number(student.score || 0);
  };

  const allStudentsInScope = GRADE_CATEGORIES.flatMap(cat => {
    const list = selectedData[cat.key] || [];
    return list.map((s: any) => ({
      ...s,
      categoryKey: cat.key,
      categoryLabel: getGradeCategoryLabel(cat.key, t)
    }));
  });

  const hasStudentClassColumn =
    isAllClassesMode && allStudentsInScope.some((s: any) => Boolean(s.className));

  // 1. المؤشرات التربوية الأساسية (KPIs)
  const scoresList = allStudentsInScope.map(s => getStudentScore(s));
  const highestScore = scoresList.length > 0 ? Math.max(...scoresList) : 0;
  const lowestScore = scoresList.length > 0 ? Math.min(...scoresList) : 0;

  const countA = (selectedData.A || []).length;
  const countB = (selectedData.B || []).length;
  const countD = (selectedData.D || []).length;
  const countF = (selectedData.F || []).length;

  const passCount = Math.max(0, baseCount - countF);
  const excellenceCount = countA + countB;
  const remedialCount = countD + countF;

  const passRate = baseCount > 0 ? Math.round((passCount / baseCount) * 100) : 0;
  const excellenceRate =
    baseCount > 0 ? Math.round((excellenceCount / baseCount) * 100) : 0;
  const remedialRate =
    baseCount > 0 ? Math.round((remedialCount / baseCount) * 100) : 0;

  const topStudent = [...allStudentsInScope].sort(
    (a, b) => getStudentScore(b) - getStudentScore(a)
  )[0];

  // 2. بيانات نسبة انتشار الإتقان للامتحان النهائي (≥ 30) على المستويين
  const emptyMasteryBucket = {
    totalStudents: 0,
    masteredCount: 0,
    notMasteredCount: 0,
    rawRate: 0,
    rate: 0,
    judgment: getMasteryJudgment(0)
  };

  const masteryThreshold =
    data?.mastery?.threshold ?? FINAL_EXAM_MASTERY_THRESHOLD;

  const masteryScopeData = data?.mastery?.[reportScope] || {
    currentScope: emptyMasteryBucket,
    allClasses: emptyMasteryBucket,
    byClass: [],
    allByClass: []
  };

  const allClassesMastery = masteryScopeData.allClasses || emptyMasteryBucket;
  const masteryByClass: any[] =
    (masteryScopeData.byClass && masteryScopeData.byClass.length > 0
      ? masteryScopeData.byClass
      : masteryScopeData.allByClass) || [];

  // في وضع جميع شعب المعلم نستخدم الإجمالي الكلي لجميع الشعب؛ وفي وضع الشعبة/الصف نستخدم النطاق الحالي
  const activeMastery = isAllTeacherClassesMode
    ? allClassesMastery
    : masteryScopeData.currentScope ||
      masteryByClass.find(c => c.className === targetClass) ||
      emptyMasteryBucket;

  // مقارنة إتقان النطاق الحالي بمتوسط جميع شعب المعلم
  const classVsAllDelta = Number(
    (activeMastery.rawRate - allClassesMastery.rawRate).toFixed(1)
  );

  // مقارنة إتقان الفصل الدراسي الأول مقابل الثاني (للتقرير النهائي)
  const getSemesterMasteryForActiveScope = (semKey: 'sem1' | 'sem2') => {
    const semObj = data?.mastery?.[semKey];
    if (!semObj) return emptyMasteryBucket;
    if (isAllTeacherClassesMode) return semObj.allClasses || emptyMasteryBucket;
    return (
      semObj.currentScope ||
      semObj.byClass?.find((c: any) => c.className === targetClass) ||
      emptyMasteryBucket
    );
  };

  const sem1ActiveMastery = getSemesterMasteryForActiveScope('sem1');
  const sem2ActiveMastery = getSemesterMasteryForActiveScope('sem2');
  const masterySemDelta = Number(
    (sem2ActiveMastery.rawRate - sem1ActiveMastery.rawRate).toFixed(1)
  );

  // استخراج الشعب المتميّزة والشعب المحتاجة لمعالجة أو تدخل سريع
  const distinguishedClasses = masteryByClass.filter(c => c.judgment?.code === 1);
  const urgentClasses = masteryByClass.filter(
    c => c.judgment?.code === 4 || c.judgment?.code === 5
  );
  const bestMasteryClass = [...masteryByClass].sort(
    (a, b) => b.rawRate - a.rawRate
  )[0];

  // 3. إحصائيات مقارنة الفصلين في الدرجات (للتقرير النهائي فقط)
  const sem1CohortAvg =
    reportScope === 'final' && allStudentsInScope.length > 0
      ? Math.round(
          allStudentsInScope.reduce((acc, s) => acc + Number(s.sem1 || 0), 0) /
            allStudentsInScope.length
        )
      : 0;

  const sem2CohortAvg =
    reportScope === 'final' && allStudentsInScope.length > 0
      ? Math.round(
          allStudentsInScope.reduce((acc, s) => acc + Number(s.sem2 || 0), 0) /
            allStudentsInScope.length
        )
      : 0;

  const avgDelta = sem2CohortAvg - sem1CohortAvg;

  const mostImprovedStudent =
    reportScope === 'final'
      ? [...allStudentsInScope]
          .map(s => ({ ...s, diff: Number(s.sem2 || 0) - Number(s.sem1 || 0) }))
          .filter(s => s.diff > 0)
          .sort((a, b) => b.diff - a.diff)[0]
      : null;

  const scopeDescriptor = isAllTeacherClassesMode
    ? `جميع شعب المعلم (${masteryByClass.length} شعب)`
    : isAllClassesMode
      ? `جميع شعب ${t('gradePrefix')} ${targetGrade} (${masteryByClass.length} شعب)`
      : `شعبة (${targetClass})`;

  // دالة تقسيم القوائم لمنع قصّ الجداول في صفحات A4
  const chunkArray = <T,>(arr: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  };

  const ROWS_PER_PAGE = 22;

  // مكون المخطط الدائري (SVG Donut Chart)
  const renderDonutChart = (
    pct: number,
    label: string,
    customColor?: string
  ) => {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const clampedPct = Math.max(0, Math.min(100, pct));
    const offset = circumference - (clampedPct / 100) * circumference;
    const strokeColor =
      customColor ||
      (pct >= 85
        ? '#16a34a'
        : pct >= 70
          ? '#2563eb'
          : pct >= 50
            ? '#d97706'
            : '#dc2626');

    return (
      <div className="flex flex-col items-center justify-center">
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="10"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 48 48)"
          />
          <text
            x="48"
            y="45"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#0f172a"
            fontSize="15.5"
            fontWeight="900"
          >
            {pct}%
          </text>
          <text
            x="48"
            y="62"
            textAnchor="middle"
            fill="#475569"
            fontSize="8"
            fontWeight="700"
          >
            {label}
          </text>
        </svg>
      </div>
    );
  };

  // مقياس بصري خماسي لنسبة انتشار الإتقان وفق الجدول (8)
  const renderMasteryScaleBar = (rate: number) => {
    const clamped = Math.max(0, Math.min(100, rate));
    const zones = [
      { width: 40, color: '#dc2626' },
      { width: 10, color: '#fb923c' },
      { width: 10, color: '#facc15' },
      { width: 10, color: '#84cc16' },
      { width: 30, color: '#15803d' }
    ];

    return (
      <div className="w-full mt-2" dir="ltr">
        <div className="relative h-3.5 rounded-full overflow-hidden flex border border-slate-800">
          {zones.map((z, i) => (
            <div
              key={i}
              style={{ width: `${z.width}%`, backgroundColor: z.color }}
              className="h-full"
            />
          ))}
          <div
            style={{ left: `${clamped}%` }}
            className="absolute top-0 bottom-0 w-1 bg-slate-950"
          />
        </div>
        <div className="flex justify-between text-[8px] font-bold text-slate-600 mt-1">
          <span>0%</span>
          <span>40%</span>
          <span>50%</span>
          <span>60%</span>
          <span>70% (تميّز)</span>
          <span>100%</span>
        </div>
      </div>
    );
  };

  // مخطط أعمدة نسب الإتقان لكل شعبة مقارنة بجميع شعب المعلم (SVG)
  const renderClassMasteryChart = () => {
    const items = [
      ...masteryByClass.map(c => ({
        label: c.className,
        rate: c.rate,
        color: c.judgment.bgHex,
        code: c.judgment.code,
        isHighlighted: !isAllClassesMode && c.className === targetClass,
        isTotal: false
      })),
      {
        label: 'جميع الشعب',
        rate: allClassesMastery.rate,
        color: allClassesMastery.judgment.bgHex,
        code: allClassesMastery.judgment.code,
        isHighlighted: isAllTeacherClassesMode,
        isTotal: true
      }
    ];

    if (items.length === 0) return null;

    const chartHeight = 110;
    const topPad = 18;
    const colWidth = Math.max(54, Math.min(86, Math.floor(480 / items.length)));
    const svgWidth = Math.max(460, items.length * colWidth + 44);
    const y70 = topPad + chartHeight - Math.round((70 / 100) * chartHeight);
    const y40 = topPad + chartHeight - Math.round((40 / 100) * chartHeight);

    return (
      <svg
        viewBox={`0 0 ${svgWidth} ${chartHeight + topPad + 36}`}
        className="w-full h-auto"
      >
        <line
          x1="30"
          y1={y70}
          x2={svgWidth - 10}
          y2={y70}
          stroke="#15803d"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <text x="26" y={y70 + 3} textAnchor="end" fontSize="8.5" fontWeight="800" fill="#15803d">
          70%
        </text>

        <line
          x1="30"
          y1={y40}
          x2={svgWidth - 10}
          y2={y40}
          stroke="#dc2626"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <text x="26" y={y40 + 3} textAnchor="end" fontSize="8.5" fontWeight="800" fill="#dc2626">
          40%
        </text>

        <line
          x1="30"
          y1={topPad + chartHeight}
          x2={svgWidth - 10}
          y2={topPad + chartHeight}
          stroke="#0f172a"
          strokeWidth="1.2"
        />

        {items.map((item, idx) => {
          const barW = Math.min(34, colWidth - 18);
          const x = 36 + idx * colWidth + (colWidth - barW) / 2;
          const barH = Math.max(3, Math.round((item.rate / 100) * chartHeight));
          const y = topPad + chartHeight - barH;

          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="4"
                fill={item.color}
                stroke={item.isHighlighted || item.isTotal ? '#0f172a' : 'none'}
                strokeWidth={item.isHighlighted ? '2.2' : item.isTotal ? '1.5' : '0'}
              />
              <text
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
                fontSize="9"
                fontWeight="900"
                fill="#0f172a"
              >
                {item.rate}%
              </text>
              <text
                x={x + barW / 2}
                y={topPad + chartHeight + 14}
                textAnchor="middle"
                fontSize="9"
                fontWeight={item.isHighlighted || item.isTotal ? '900' : '700'}
                fill="#0f172a"
              >
                {item.label}
              </text>
              <text
                x={x + barW / 2}
                y={topPad + chartHeight + 26}
                textAnchor="middle"
                fontSize="8"
                fontWeight="800"
                fill="#475569"
              >
                (رمز {item.code})
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  // مكون مقارنة الفصلين بالأعمدة المزدوجة (SVG Grouped Bar Chart)
  const renderSemesterComparisonChart = () => {
    const sem1Data = data?.sem1 || {};
    const sem2Data = data?.sem2 || {};

    const counts = GRADE_CATEGORIES.map(cat => ({
      key: cat.key,
      label: getGradeCategoryLabel(cat.key, t),
      s1: (sem1Data[cat.key] || []).length,
      s2: (sem2Data[cat.key] || []).length
    }));

    const maxVal = Math.max(1, ...counts.flatMap(c => [c.s1, c.s2]));
    const chartHeight = 82;
    const groupWidth = 96;
    const svgWidth = counts.length * groupWidth;

    return (
      <div className="w-full">
        <div className="flex justify-center items-center gap-6 mb-1.5 text-[10px] font-bold">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: '#2563eb' }} />
            <span>{t('semester1TotalShort') || 'الفصل الأول'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: '#10b981' }} />
            <span>{t('semester2TotalShort') || 'الفصل الثاني'}</span>
          </div>
        </div>

        <svg viewBox={`0 0 ${svgWidth} ${chartHeight + 32}`} className="w-full h-auto">
          <line
            x1="10"
            y1={chartHeight + 12}
            x2={svgWidth - 10}
            y2={chartHeight + 12}
            stroke="#94a3b8"
            strokeWidth="1"
          />
          {counts.map((item, idx) => {
            const xBase = idx * groupWidth + 20;
            const h1 = Math.round((item.s1 / maxVal) * (chartHeight - 10));
            const h2 = Math.round((item.s2 / maxVal) * (chartHeight - 10));
            const y1 = chartHeight + 12 - h1;
            const y2 = chartHeight + 12 - h2;

            return (
              <g key={item.key}>
                <rect x={xBase} y={y1} width="22" height={Math.max(h1, 2)} rx="3" fill="#2563eb" />
                <text x={xBase + 11} y={y1 - 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#1e3a8a">
                  {item.s1}
                </text>
                <rect x={xBase + 28} y={y2} width="22" height={Math.max(h2, 2)} rx="3" fill="#10b981" />
                <text x={xBase + 39} y={y2 - 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#065f46">
                  {item.s2}
                </text>
                <text x={xBase + 25} y={chartHeight + 27} textAnchor="middle" fontSize="10" fontWeight="900" fill="#0f172a">
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  const renderBar = (count: number, total: number, color: string, label: string) => {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;

    return (
      <div className="mb-2 text-[10.5px]">
        <div className="flex justify-between font-bold mb-0.5">
          <span>{label}</span>
          <span>
            {count} {t('studentsCountWord')} ({pct}%)
          </span>
        </div>
        <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
          <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  };

  const renderHeader = (pageSubLabel?: string) => (
    <div className="print-header">
      <div className="flex justify-between items-start gap-4">
        <div className={`text-${dir === 'rtl' ? 'right' : 'left'} text-[11px] font-bold leading-6 w-1/3`}>
          <p>{t('sultanateOfOman')}</p>
          <p>{t('ministryOfEducation')}</p>
          <p>
            {t('schoolWord')} {teacherInfo?.school || '........'}
          </p>
        </div>

        <div className="text-center w-1/3">
          {teacherInfo?.ministryLogo && (
            <img
              src={teacherInfo.ministryLogo}
              className="h-12 object-contain mx-auto mb-1.5"
              alt="Logo"
            />
          )}
          <h1 className="text-[16px] font-black text-black leading-tight">
            {scopeTitle}
          </h1>
          {pageSubLabel && (
            <p className="text-[10px] font-bold text-slate-600 mt-1">
              {pageSubLabel}
            </p>
          )}
        </div>

        <div className={`text-${dir === 'rtl' ? 'left' : 'right'} text-[11px] font-bold leading-6 w-1/3`}>
          <p>{t('subjectLabel')} {teacherInfo?.subject || '........'}</p>
          <p>
            {t('classLabelTemplate')} {scopeDescriptor}
          </p>
          <p>{t('dateLabel')} {date}</p>
        </div>
      </div>
    </div>
  );

  // تقسيم جدول الشعب في حال كان لدى المعلم عدد شعب كبير جداً (أكثر من 10 شعب)
  const masteryClassChunks = chunkArray(masteryByClass, 10);

  return (
    <div
      className="w-full text-black bg-white official-report"
      dir={dir}
      data-pdf-paged-document="true"
    >
      <style>
        {`
          .official-report, .official-report * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            font-family: Tajawal, Arial, sans-serif;
          }

          .official-report {
            background: #ffffff;
            color: #000000;
          }

          .print-page {
            width: 210mm;
            height: 297mm;
            padding: 12mm 14mm 13mm 14mm;
            box-sizing: border-box;
            background: #ffffff;
            page-break-after: always;
            display: flex;
            flex-direction: column;
            position: relative;
          }

          .print-page:last-child {
            page-break-after: auto;
          }

          .print-header {
            border-bottom: 2px solid #111827;
            padding-bottom: 4.5mm;
            margin-bottom: 5mm;
            flex-shrink: 0;
          }

          .report-card {
            border: 1.5px solid #111827;
            border-radius: 10px;
            padding: 6px 8px;
            background: #f8fafc;
          }

          .kpi-pill {
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 5px 8px;
            background: #ffffff;
          }

          .report-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10.5px;
            margin-top: 2.5mm;
          }

          .report-table th {
            border: 1px solid #111827;
            background: #f1f5f9;
            color: #111827;
            padding: 5.5px;
            font-weight: 900;
          }

          .report-table td {
            border: 1px solid #111827;
            padding: 5px 6px;
            vertical-align: middle;
          }

          .report-table tbody tr:nth-child(even) {
            background: #f8fafc;
          }

          .section-title {
            font-size: 13.5px;
            font-weight: 900;
            border-bottom: 2px solid #111827;
            display: inline-block;
            padding-bottom: 3px;
            margin-bottom: 6px;
          }

          .avoid-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          @media print {
            @page {
              size: A4 portrait;
              margin: 0;
            }
          }
        `}
      </style>

      {/* ==================== الصفحة 1: الملخص الإحصائي والمؤشرات التربوية ==================== */}
      <section className="print-page" data-pdf-page="true">
        {renderHeader(
          isAllTeacherClassesMode
            ? 'الملخص الإحصائي الشامل لجميع الشعب التي يدرسها المعلم'
            : `الملخص الإحصائي والمؤشرات التربوية — ${scopeDescriptor}`
        )}

        {/* البطاقات الرئيسية (5 بطاقات تشمل نسبة إتقان النهائي وحكم الجدول 8) */}
        <div className="grid grid-cols-5 gap-2 text-center mb-3">
          <div className="report-card">
            <p className="text-[9.5px] font-bold text-slate-600">{t('analyticsTotalStudents')}</p>
            <p className="font-black text-lg text-slate-900">{totalStudents}</p>
          </div>

          <div className="report-card">
            <p className="text-[9.5px] font-bold text-slate-600">{t('analyticsReportAverage')}</p>
            <p className="font-black text-lg text-blue-900">{average}</p>
          </div>

          <div className="report-card bg-emerald-50 border-emerald-700">
            <p className="text-[9.5px] font-bold text-emerald-800">نسبة النجاح</p>
            <p className="font-black text-lg text-emerald-900">{passRate}%</p>
          </div>

          <div
            className="report-card"
            style={{
              backgroundColor: activeMastery.judgment.softBgHex,
              borderColor: activeMastery.judgment.borderHex
            }}
          >
            <p
              className="text-[9px] font-bold"
              style={{ color: activeMastery.judgment.softTextHex }}
            >
              إتقان النهائي (≥{masteryThreshold})
            </p>
            <p
              className="font-black text-lg leading-tight"
              style={{ color: activeMastery.judgment.softTextHex }}
            >
              {activeMastery.rate}%
            </p>
            <span
              className="inline-block text-[8px] font-black px-1.5 py-0.5 rounded mt-0.5"
              style={{
                backgroundColor: activeMastery.judgment.bgHex,
                color: activeMastery.judgment.textHex
              }}
            >
              {activeMastery.judgment.label} ({activeMastery.judgment.code})
            </span>
          </div>

          <div className="report-card bg-amber-50 border-amber-700">
            <p className="text-[9.5px] font-bold text-amber-800">{t('analyticsTopStudent')}</p>
            <p className="font-black text-[10.5px] text-amber-900 truncate mt-1">
              {topStudent?.name || '-'}
            </p>
          </div>
        </div>

        {/* شريط المؤشرات التربوية التفصيلية */}
        <div className="grid grid-cols-3 gap-2 mb-3 text-center">
          <div className="kpi-pill">
            <p className="text-[9px] font-bold text-slate-600">نسبة الإجادة (أ + ب)</p>
            <p className="font-black text-xs text-emerald-700">
              {excellenceRate}%{' '}
              <span className="text-[9.5px] font-bold text-slate-500">
                ({excellenceCount} طالب)
              </span>
            </p>
          </div>

          <div className="kpi-pill">
            <p className="text-[9px] font-bold text-slate-600">يحتاجون خطة علاجية (د + هـ)</p>
            <p className="font-black text-xs text-rose-700">
              {remedialRate}%{' '}
              <span className="text-[9.5px] font-bold text-slate-500">
                ({remedialCount} طالب)
              </span>
            </p>
          </div>

          <div className="kpi-pill">
            <p className="text-[9px] font-bold text-slate-600">نطاق الدرجات (أدنى – أعلى)</p>
            <p className="font-black text-xs text-slate-900">
              {lowestScore} – {highestScore}
            </p>
          </div>
        </div>

        {/* توزيع التقديرات + مخططان دائريان (نسبة النجاح + نسبة الإتقان) */}
        <div className="border border-slate-900 rounded-xl p-3.5 mb-3 avoid-break">
          <h2 className="text-center font-black text-xs mb-2.5">
            {t('analyticsDistributionByGrade')}
          </h2>

          <div className="flex items-center gap-4">
            <div className="w-1/3 border-l border-slate-200 pl-2 grid grid-cols-2 gap-1">
              <div className="flex flex-col items-center">
                {renderDonutChart(passRate, 'النجاح')}
                <p className="text-[8.5px] font-bold text-slate-600">
                  {passCount}/{baseCount}
                </p>
              </div>
              <div className="flex flex-col items-center">
                {renderDonutChart(
                  activeMastery.rate,
                  'الإتقان',
                  activeMastery.judgment.bgHex
                )}
                <p className="text-[8.5px] font-bold text-slate-600">
                  {activeMastery.masteredCount}/{activeMastery.totalStudents}
                </p>
              </div>
            </div>

            <div className="w-2/3">
              {GRADE_CATEGORIES.map(cat => (
                <React.Fragment key={cat.key}>
                  {renderBar(
                    (selectedData[cat.key] || []).length,
                    baseCount || totalStudents,
                    cat.bar,
                    getGradeCategoryLabel(cat.key, t)
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* مقارنة الفصلين (تظهر في التقرير النهائي فقط) */}
        {reportScope === 'final' && (
          <div className="border border-slate-900 rounded-xl p-3 mb-2.5 avoid-break bg-slate-50/50">
            <div className="flex justify-between items-center mb-1.5 border-b border-slate-200 pb-1.5">
              <h2 className="font-black text-[11.5px] text-slate-900">
                مقارنة الأداء التحصيلي بين الفصل الدراسي الأول والثاني
              </h2>
              <div className="flex items-center gap-2.5 text-[9.5px] font-black">
                <span>ف1: {sem1CohortAvg}</span>
                <span>ف2: {sem2CohortAvg}</span>
                <span
                  className={`px-2 py-0.5 rounded ${
                    avgDelta > 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : avgDelta < 0
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {avgDelta > 0 ? `+${avgDelta} ↑` : avgDelta < 0 ? `${avgDelta} ↓` : 'مستقر —'}
                </span>
              </div>
            </div>

            {renderSemesterComparisonChart()}

            {mostImprovedStudent && (
              <div className="mt-1.5 pt-1.5 border-t border-slate-200 flex justify-between items-center text-[10px] font-bold">
                <span className="text-emerald-800">
                  ★ الطالب الأكثر تطوراً: <strong className="font-black">{mostImprovedStudent.name}</strong>
                </span>
                <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded font-black">
                  +{mostImprovedStudent.diff} درجة
                </span>
              </div>
            )}
          </div>
        )}

        {/* تنبيه غير المكتملين في التقرير النهائي */}
        {reportScope === 'final' && selectedData.incomplete?.length > 0 && (
          <div className="border border-orange-400 bg-orange-50 rounded-xl p-2.5 avoid-break">
            <h3 className="font-black text-orange-800 text-[11px] mb-0.5">{t('importantNote')}</h3>
            <p className="text-[10px] font-bold leading-5">
              {t('analyticsIncompleteNoticePrefix')} {selectedData.incomplete.length}{' '}
              {t('analyticsIncompleteNoticeSuffix')}
            </p>
          </div>
        )}
      </section>

      {/* ==================== الصفحة 2: تحليل انتشار نسب الإتقان (وضع الشعبة الواحدة / جميع شعب المعلم) ==================== */}
      <section className="print-page" data-pdf-page="true">
        {renderHeader(
          isAllTeacherClassesMode
            ? `تحليل نسب انتشار الإتقان لجميع شعب المعلم (درجة ${masteryThreshold} فأكثر في الامتحان النهائي)`
            : `تحليل نسبة انتشار الإتقان لـ ${scopeDescriptor} مقارنةً بجميع شعب المعلم`
        )}

        {/* التخطيط الديناميكي حسب الوضع المختار */}
        {isAllTeacherClassesMode ? (
          <div
            className="border-2 rounded-xl p-3.5 mb-3"
            style={{
              backgroundColor: allClassesMastery.judgment.softBgHex,
              borderColor: allClassesMastery.judgment.borderHex
            }}
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[10.5px] font-black text-slate-800">
                  المستوى الكلي: جميع الفصول / الشعب التي يدرسها المعلم ({masteryByClass.length} شعب)
                </p>
                <div className="flex items-baseline gap-3 mt-1">
                  <span
                    className="font-black text-3xl"
                    style={{ color: allClassesMastery.judgment.softTextHex }}
                  >
                    {allClassesMastery.rate}%
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    المتقنون (≥{masteryThreshold}): <strong>{allClassesMastery.masteredCount}</strong> من أصل{' '}
                    <strong>{allClassesMastery.totalStudents}</strong> طالب
                  </span>
                </div>
              </div>

              <div className="text-center">
                <span
                  className="inline-block px-3.5 py-1.5 rounded-lg text-sm font-black shadow-sm"
                  style={{
                    backgroundColor: allClassesMastery.judgment.bgHex,
                    color: allClassesMastery.judgment.textHex
                  }}
                >
                  {allClassesMastery.judgment.label}
                </span>
                <p className="text-[10px] font-black mt-1 text-slate-800">
                  الرمز وفق الجدول (8): {allClassesMastery.judgment.code}
                </p>
              </div>
            </div>
            {renderMasteryScaleBar(allClassesMastery.rate)}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div
              className="border-2 rounded-xl p-3"
              style={{
                backgroundColor: activeMastery.judgment.softBgHex,
                borderColor: activeMastery.judgment.borderHex
              }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black text-slate-800">
                    المستوى الأول: {scopeDescriptor}
                  </p>
                  <p
                    className="font-black text-2xl mt-0.5"
                    style={{ color: activeMastery.judgment.softTextHex }}
                  >
                    {activeMastery.rate}%
                  </p>
                  <p className="text-[10px] font-bold text-slate-700 mt-0.5">
                    المتقنون: {activeMastery.masteredCount} من {activeMastery.totalStudents} طالب
                  </p>
                </div>
                <div className="text-center">
                  <span
                    className="inline-block px-2.5 py-1 rounded-lg text-xs font-black"
                    style={{
                      backgroundColor: activeMastery.judgment.bgHex,
                      color: activeMastery.judgment.textHex
                    }}
                  >
                    {activeMastery.judgment.label}
                  </span>
                  <p className="text-[9.5px] font-black mt-1 text-slate-700">
                    الرمز: {activeMastery.judgment.code}
                  </p>
                </div>
              </div>
              {renderMasteryScaleBar(activeMastery.rate)}
            </div>

            <div
              className="border-2 rounded-xl p-3"
              style={{
                backgroundColor: allClassesMastery.judgment.softBgHex,
                borderColor: allClassesMastery.judgment.borderHex
              }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-black text-slate-800">
                    المستوى الثاني: جميع شعب المعلم ({(masteryScopeData.allByClass || masteryByClass).length} شعب)
                  </p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <p
                      className="font-black text-2xl"
                      style={{ color: allClassesMastery.judgment.softTextHex }}
                    >
                      {allClassesMastery.rate}%
                    </p>
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                        classVsAllDelta > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : classVsAllDelta < 0
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {classVsAllDelta > 0
                        ? `النطاق +${classVsAllDelta}%`
                        : classVsAllDelta < 0
                          ? `النطاق ${classVsAllDelta}%`
                          : 'مطابق للمتوسط'}
                    </span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-700 mt-0.5">
                    المتقنون: {allClassesMastery.masteredCount} من {allClassesMastery.totalStudents} طالب
                  </p>
                </div>
                <div className="text-center">
                  <span
                    className="inline-block px-2.5 py-1 rounded-lg text-xs font-black"
                    style={{
                      backgroundColor: allClassesMastery.judgment.bgHex,
                      color: allClassesMastery.judgment.textHex
                    }}
                  >
                    {allClassesMastery.judgment.label}
                  </span>
                  <p className="text-[9.5px] font-black mt-1 text-slate-700">
                    الرمز: {allClassesMastery.judgment.code}
                  </p>
                </div>
              </div>
              {renderMasteryScaleBar(allClassesMastery.rate)}
            </div>
          </div>
        )}

        {/* شريط مقارنة إتقان الفصل الدراسي الأول مقابل الثاني (في التقرير النهائي فقط) */}
        {reportScope === 'final' && (
          <div className="border border-slate-900 rounded-xl p-2.5 mb-3 bg-slate-50 flex items-center justify-between text-[10.5px] font-bold">
            <span>
              إتقان الفصل الأول: <strong>{sem1ActiveMastery.rate}%</strong> ({sem1ActiveMastery.judgment.label} - رمز {sem1ActiveMastery.judgment.code})
            </span>
            <span>
              إتقان الفصل الثاني: <strong>{sem2ActiveMastery.rate}%</strong> ({sem2ActiveMastery.judgment.label} - رمز {sem2ActiveMastery.judgment.code})
            </span>
            <span
              className={`px-2 py-0.5 rounded font-black ${
                masterySemDelta > 0
                  ? 'bg-emerald-100 text-emerald-800'
                  : masterySemDelta < 0
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-200 text-slate-700'
              }`}
            >
              التغير: {masterySemDelta > 0 ? `+${masterySemDelta}% ↑` : masterySemDelta < 0 ? `${masterySemDelta}% ↓` : '0% —'}
            </span>
          </div>
        )}

        {/* الرسم البياني المقارن لنسب الإتقان بين الشعب */}
        <div className="border border-slate-900 rounded-xl p-3 mb-3 avoid-break">
          <h2 className="text-center font-black text-xs mb-1">
            مقارنة نسب انتشار الإتقان بين شعب المعلم والإجمالي العام
          </h2>
          {renderClassMasteryChart()}
        </div>

        {/* جدول تفصيل الشعب (الدفعة الأولى حتى 10 شعب) + صف الإجمالي العام */}
        <div className="mb-2">
          <h2 className="section-title">
            جدول تفصيل نسب الإتقان والحكم وفق الجدول (8) حسب الشعب
          </h2>
          <table className="report-table">
            <thead>
              <tr>
                <th className="text-right">الشعبة / المستوى</th>
                <th className="w-16 text-center">الإجمالي</th>
                <th className="w-20 text-center">المتقنون (≥{masteryThreshold})</th>
                <th className="w-20 text-center">غير المتقنين</th>
                <th className="w-20 text-center">نسبة الإتقان</th>
                <th className="w-12 text-center">الرمز</th>
                <th className="w-32 text-center">الحكم</th>
              </tr>
            </thead>
            <tbody>
              {(masteryClassChunks[0] || []).map((cls: any, idx: number) => {
                const isSelectedRow = !isAllClassesMode && cls.className === targetClass;
                return (
                  <tr
                    key={idx}
                    style={
                      isSelectedRow
                        ? { backgroundColor: '#dbeafe', fontWeight: 900 }
                        : undefined
                    }
                  >
                    <td className="font-bold text-right">
                      {cls.className} {isSelectedRow ? '★' : ''}
                    </td>
                    <td className="text-center">{cls.totalStudents}</td>
                    <td className="text-center font-bold text-emerald-800">{cls.masteredCount}</td>
                    <td className="text-center text-slate-600">{cls.notMasteredCount}</td>
                    <td className="text-center font-black">{cls.rate}%</td>
                    <td className="text-center font-black">{cls.judgment.code}</td>
                    <td className="text-center">
                      <span
                        className="inline-block w-full py-0.5 px-2 rounded font-black text-[10px]"
                        style={{
                          backgroundColor: cls.judgment.bgHex,
                          color: cls.judgment.textHex
                        }}
                      >
                        {cls.judgment.label}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {masteryClassChunks.length <= 1 && (
                <tr style={{ backgroundColor: '#e2e8f0' }}>
                  <td className="font-black text-right">الإجمالي الكلي (جميع شعب المعلم)</td>
                  <td className="text-center font-black">{allClassesMastery.totalStudents}</td>
                  <td className="text-center font-black">{allClassesMastery.masteredCount}</td>
                  <td className="text-center font-black">{allClassesMastery.notMasteredCount}</td>
                  <td className="text-center font-black">{allClassesMastery.rate}%</td>
                  <td className="text-center font-black">{allClassesMastery.judgment.code}</td>
                  <td className="text-center">
                    <span
                      className="inline-block w-full py-0.5 px-2 rounded font-black text-[10px]"
                      style={{
                        backgroundColor: allClassesMastery.judgment.bgHex,
                        color: allClassesMastery.judgment.textHex
                      }}
                    >
                      {allClassesMastery.judgment.label}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* مفتاح الجدول المرجعي (8) للحكم على انتشار نسب الإتقان */}
        <div className="mt-auto border border-slate-400 rounded-lg p-2 bg-slate-50">
          <p className="text-[9.5px] font-black text-slate-800 mb-1.5 text-center">
            الجدول المرجعي (8): الحكم على انتشار نسب الإتقان
          </p>
          <div className="grid grid-cols-5 gap-1.5 text-center text-[8.5px] font-black">
            {MASTERY_JUDGMENT_SCALE.map(item => (
              <div
                key={item.code}
                className="rounded py-1 px-1"
                style={{ backgroundColor: item.bgHex, color: item.textHex }}
              >
                <div>({item.code}) {item.label}</div>
                <div className="opacity-95 text-[8px]">{item.rangeLabel}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* تكملة جدول الشعب تلقائياً إذا كان لدى المعلم أكثر من 10 شعب */}
      {masteryClassChunks.slice(1).map((chunk, extraIdx, restArr) => (
        <section
          key={`mastery-extra-${extraIdx}`}
          className="print-page"
          data-pdf-page="true"
        >
          {renderHeader('تابع: تفصيل نسب انتشار الإتقان لجميع شعب المعلم')}
          <h2 className="section-title">تابع جدول نسب الإتقان حسب الشعب</h2>
          <table className="report-table">
            <thead>
              <tr>
                <th className="text-right">الشعبة / المستوى</th>
                <th className="w-16 text-center">الإجمالي</th>
                <th className="w-20 text-center">المتقنون (≥{masteryThreshold})</th>
                <th className="w-20 text-center">غير المتقنين</th>
                <th className="w-20 text-center">نسبة الإتقان</th>
                <th className="w-12 text-center">الرمز</th>
                <th className="w-32 text-center">الحكم</th>
              </tr>
            </thead>
            <tbody>
              {chunk.map((cls: any, idx: number) => (
                <tr key={idx}>
                  <td className="font-bold text-right">{cls.className}</td>
                  <td className="text-center">{cls.totalStudents}</td>
                  <td className="text-center font-bold text-emerald-800">{cls.masteredCount}</td>
                  <td className="text-center text-slate-600">{cls.notMasteredCount}</td>
                  <td className="text-center font-black">{cls.rate}%</td>
                  <td className="text-center font-black">{cls.judgment.code}</td>
                  <td className="text-center">
                    <span
                      className="inline-block w-full py-0.5 px-2 rounded font-black text-[10px]"
                      style={{
                        backgroundColor: cls.judgment.bgHex,
                        color: cls.judgment.textHex
                      }}
                    >
                      {cls.judgment.label}
                    </span>
                  </td>
                </tr>
              ))}
              {extraIdx === restArr.length - 1 && (
                <tr style={{ backgroundColor: '#e2e8f0' }}>
                  <td className="font-black text-right">الإجمالي الكلي (جميع شعب المعلم)</td>
                  <td className="text-center font-black">{allClassesMastery.totalStudents}</td>
                  <td className="text-center font-black">{allClassesMastery.masteredCount}</td>
                  <td className="text-center font-black">{allClassesMastery.notMasteredCount}</td>
                  <td className="text-center font-black">{allClassesMastery.rate}%</td>
                  <td className="text-center font-black">{allClassesMastery.judgment.code}</td>
                  <td className="text-center">
                    <span
                      className="inline-block w-full py-0.5 px-2 rounded font-black text-[10px]"
                      style={{
                        backgroundColor: allClassesMastery.judgment.bgHex,
                        color: allClassesMastery.judgment.textHex
                      }}
                    >
                      {allClassesMastery.judgment.label}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      ))}

      {/* ==================== صفحات تفاصيل الطلاب (مقسمة ذكياً لمنع القص) ==================== */}
      {GRADE_CATEGORIES.map(cat => {
        const studentsList = [...(selectedData[cat.key] || [])].sort(
          (a, b) => getStudentScore(b) - getStudentScore(a)
        );
        if (studentsList.length === 0) return null;

        const chunks = chunkArray(studentsList, ROWS_PER_PAGE);

        return chunks.map((chunk, pageIdx) => (
          <section
            key={`${cat.key}-page-${pageIdx}`}
            className="print-page"
            data-pdf-page="true"
          >
            {renderHeader(
              chunks.length > 1
                ? `${getGradeCategoryLabel(cat.key, t)} (صفحة ${pageIdx + 1} من ${chunks.length})`
                : getGradeCategoryLabel(cat.key, t)
            )}

            <div className="flex justify-between items-end mb-2">
              <h2 className="section-title mb-0">
                {t('studentsWithGrade')} {getGradeCategoryLabel(cat.key, t)}
              </h2>
              <span className="text-xs font-bold text-slate-700">
                {t('countLabel')} {studentsList.length} {t('studentsCountWord')}
              </span>
            </div>

            <table className="report-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('numLabel')}</th>
                  <th className={`text-${dir === 'rtl' ? 'right' : 'left'}`}>
                    {t('studentNameLabel')}
                  </th>
                  {hasStudentClassColumn && <th className="w-20 text-center">الشعبة</th>}

                  {reportScope === 'final' ? (
                    <>
                      <th className="w-16 text-center">{t('semester1TotalShort')}</th>
                      <th className="w-16 text-center">{t('semester2TotalShort')}</th>
                      <th className="w-20 text-center">{t('finalAverageLabel')}</th>
                      <th className="w-20 text-center">مؤشر التطور</th>
                    </>
                  ) : (
                    <th className="w-28 text-center">{scoreLabel}</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {chunk.map((s: any, idx: number) => {
                  const globalIdx = pageIdx * ROWS_PER_PAGE + idx + 1;
                  const diff =
                    reportScope === 'final'
                      ? Number(s.sem2 || 0) - Number(s.sem1 || 0)
                      : 0;

                  return (
                    <tr key={globalIdx}>
                      <td className="text-center font-bold">{globalIdx}</td>
                      <td className={`font-bold text-${dir === 'rtl' ? 'right' : 'left'}`}>
                        {s.name}
                      </td>
                      {hasStudentClassColumn && (
                        <td className="text-center font-bold text-slate-700">
                          {s.className || '-'}
                        </td>
                      )}

                      {reportScope === 'final' ? (
                        <>
                          <td className="text-center">{s.sem1}</td>
                          <td className="text-center">{s.sem2}</td>
                          <td className="text-center font-black">{s.final}</td>
                          <td className="text-center font-black">
                            {diff > 0 ? (
                              <span className="text-emerald-700">+{diff} ↑</span>
                            ) : diff < 0 ? (
                              <span className="text-rose-700">{diff} ↓</span>
                            ) : (
                              <span className="text-slate-500">0 —</span>
                            )}
                          </td>
                        </>
                      ) : (
                        <td className="text-center font-black">{s.score}</td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ));
      })}

      {/* ==================== صفحات الطلاب غير المكتملين (مقسمة ذكياً) ==================== */}
      {reportScope === 'final' &&
        selectedData.incomplete?.length > 0 &&
        chunkArray(selectedData.incomplete, ROWS_PER_PAGE).map((chunk, pageIdx, arr) => (
          <section
            key={`incomplete-page-${pageIdx}`}
            className="print-page"
            data-pdf-page="true"
          >
            {renderHeader(
              arr.length > 1
                ? `${t('studentsWithIncompleteResults')} (${pageIdx + 1}/${arr.length})`
                : t('studentsWithIncompleteResults')
            )}

            <h2 className="section-title">{t('studentsWithIncompleteResults')}</h2>

            <p className="text-xs font-bold mb-3 leading-6">
              {t('incompleteResultsExplanation')}
            </p>

            <table className="report-table">
              <thead>
                <tr>
                  <th className="w-10 text-center">{t('numLabel')}</th>
                  <th className={`text-${dir === 'rtl' ? 'right' : 'left'}`}>
                    {t('studentNameLabel')}
                  </th>
                  <th className="w-24 text-center">{t('semester1TotalShort')}</th>
                  <th className="w-24 text-center">{t('semester2TotalShort')}</th>
                  <th className="w-28 text-center">{t('statusLabel')}</th>
                </tr>
              </thead>

              <tbody>
                {chunk.map((s: any, idx: number) => {
                  const globalIdx = pageIdx * ROWS_PER_PAGE + idx + 1;
                  return (
                    <tr key={globalIdx}>
                      <td className="text-center font-bold">{globalIdx}</td>
                      <td className={`font-bold text-${dir === 'rtl' ? 'right' : 'left'}`}>
                        {s.name}
                      </td>
                      <td className="text-center">{s.sem1 ?? '-'}</td>
                      <td className="text-center">{s.sem2 ?? '-'}</td>
                      <td className="text-center font-black text-orange-700">
                        {t('incompleteStatus')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ))}

      {/* ==================== الصفحة الأخيرة: التوصيات التربوية وانعكاس حكم الإتقان والاعتماد ==================== */}
      <section className="print-page" data-pdf-page="true">
        {renderHeader('التوصيات التربوية وانعكاس نتائج الإتقان والاعتماد الرسمي')}

        <div className="space-y-3.5 flex-1">
          {/* بطاقة انعكاس حكم الإتقان على التوصية التربوية */}
          <div
            className="border-2 rounded-xl p-3.5"
            style={{
              backgroundColor: activeMastery.judgment.softBgHex,
              borderColor: activeMastery.judgment.borderHex
            }}
          >
            <div className="flex justify-between items-center mb-1.5">
              <h2
                className="font-black text-sm"
                style={{ color: activeMastery.judgment.softTextHex }}
              >
                {isAllTeacherClassesMode
                  ? 'الحكم العام على انتشار الإتقان لجميع شعب المعلم وانعكاسه التربوي'
                  : `الحكم على انتشار الإتقان لـ ${scopeDescriptor} وانعكاسه التربوي`}
              </h2>
              <span
                className="px-2.5 py-0.5 rounded font-black text-xs"
                style={{
                  backgroundColor: activeMastery.judgment.bgHex,
                  color: activeMastery.judgment.textHex
                }}
              >
                {activeMastery.judgment.label} (الرمز {activeMastery.judgment.code})
              </span>
            </div>

            <p
              className="text-xs font-bold leading-6"
              style={{ color: activeMastery.judgment.softTextHex }}
            >
              {isAllTeacherClassesMode ? (
                <>
                  بلغت نسبة الإتقان في الامتحان النهائي (≥{masteryThreshold}) على مستوى جميع الشعب التي يدرسها المعلم{' '}
                  <strong>{allClassesMastery.rate}%</strong> ({allClassesMastery.masteredCount} من أصل{' '}
                  {allClassesMastery.totalStudents} طالب). {allClassesMastery.judgment.recommendation}
                </>
              ) : (
                <>
                  بلغت نسبة الإتقان في الامتحان النهائي (≥{masteryThreshold}) لـ <strong>{scopeDescriptor}</strong>{' '}
                  <strong>{activeMastery.rate}%</strong>، مقابل <strong>{allClassesMastery.rate}%</strong> (
                  {allClassesMastery.judgment.label}) على مستوى جميع شعب المعلم.{' '}
                  {activeMastery.judgment.recommendation}
                </>
              )}
            </p>
          </div>

          {/* تحليل تباين الشعب (يظهر في وضع جميع الشعب) */}
          {isAllClassesMode && masteryByClass.length > 0 && (
            <div className="border border-slate-900 rounded-xl p-3.5 bg-white">
              <h2 className="font-black text-sm mb-2 border-b border-slate-300 pb-1.5">
                تحليل تباين الشعب ({scopeDescriptor})
              </h2>
              <ul className="text-xs font-bold leading-7 list-disc pr-5 space-y-1">
                {bestMasteryClass && (
                  <li>
                    أعلى شعبة في نسبة الإتقان: <strong>{bestMasteryClass.className}</strong> بنسبة{' '}
                    <strong>{bestMasteryClass.rate}%</strong> ({bestMasteryClass.judgment.label}).
                  </li>
                )}
                <li>
                  الشعب الحاصلة على حكم «متميّز» (70% فأكثر):{' '}
                  <strong>
                    {distinguishedClasses.length > 0
                      ? distinguishedClasses.map(c => `${c.className} (${c.rate}%)`).join('، ')
                      : 'لا توجد شعب ضمن هذه الفئة حالياً'}
                  </strong>
                  .
                </li>
                <li>
                  الشعب التي تتطلب خطة معالجة أو تدخلاً سريعاً (أقل من 50%):{' '}
                  <strong className={urgentClasses.length > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                    {urgentClasses.length > 0
                      ? urgentClasses
                          .map(c => `${c.className} (${c.rate}% - ${c.judgment.label})`)
                          .join('، ')
                      : 'لا توجد شعب دون المستوى الملائم'}
                  </strong>
                  .
                </li>
              </ul>
            </div>
          )}

          {/* ملخص القراءة التحصيلية الشاملة */}
          <div className="border border-slate-900 rounded-xl p-3.5 bg-slate-50/60">
            <h2 className="font-black text-sm mb-2 border-b border-slate-300 pb-1.5">
              ملخص القراءة التربوية للنتائج
            </h2>
            <ul className="text-xs font-bold leading-7 list-disc pr-5 space-y-1">
              <li>
                بلغت نسبة النجاح العامة <strong>{passRate}%</strong> بمتوسط درجات عام <strong>{average}</strong>.
              </li>
              <li>
                حقق <strong>{excellenceCount}</strong> طالباً مستوى الإجادة (أ، ب) بنسبة{' '}
                <strong>{excellenceRate}%</strong>، بينما حقق <strong>{activeMastery.masteredCount}</strong> طالباً
                درجة الإتقان (≥{masteryThreshold}) في الامتحان النهائي.
              </li>
              <li>
                يحتاج <strong>{remedialCount}</strong> طالباً (فئة د، هـ) بنسبة <strong>{remedialRate}%</strong> إلى
                متابعة ضمن الخطة العلاجية وتواصل دوري مع ولي الأمر.
              </li>
            </ul>
          </div>

          <div className="border border-slate-900 rounded-xl p-3.5">
            <h2 className="font-black text-sm mb-2 border-b border-slate-300 pb-1.5">
              ملاحظات وتوصيات المعلم / المشرف التربوي
            </h2>
            <div className="space-y-5 pt-1">
              <div className="border-b border-dashed border-slate-400 h-5" />
              <div className="border-b border-dashed border-slate-400 h-5" />
              <div className="border-b border-dashed border-slate-400 h-5" />
            </div>
          </div>
        </div>

        {/* التوقيعات والختم */}
        <div className="mt-auto pt-6">
          <div className="flex justify-between items-end border-t-2 border-black pt-7 relative">
            <div className="text-center w-1/3">
              <p className="font-bold text-sm mb-10">{t('subjectTeacherLabel')}</p>
              <p className="font-black text-base">
                {teacherInfo?.name || '....................'}
              </p>
            </div>

            {teacherInfo?.stamp && (
              <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 w-28 opacity-80 mix-blend-multiply">
                <img
                  src={teacherInfo.stamp}
                  className="w-full object-contain"
                  alt="Stamp"
                />
              </div>
            )}

            <div className="text-center w-1/3">
              <p className="font-bold text-sm mb-10">{t('schoolPrincipalMale')}</p>
              <p className="font-black text-base">....................</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
// ... القوالب القديمة باقية كما هي دون أي تغيير ...

const GradesTemplate = ({ students, tools, teacherInfo, reportScope, gradeClass }: any) => {
  const { t, dir } = useApp();
  const safeStudents = Array.isArray(students) ? students : [];
  const safeTools = Array.isArray(tools) ? tools : [];
  const settings = getGradingSettings() || { totalScore: 100, finalExamWeight: 40, finalExamName: '' };

  const toGradeNumber = (value: any) => {
    if (value === null || value === undefined || value === '') return 0;
    const num = Number(String(value).replace(',', '.'));
    return Number.isNaN(num) ? 0 : num;
  };

  const roundGrade = (value: any) => Math.round(toGradeNumber(value));
  const selectedSemester = reportScope === 'sem2' ? '2' : '1';
  const savedFinalExamName = settings.finalExamName?.trim() || '';
  const isDefaultExamName = savedFinalExamName === 'الامتحان النهائي' || savedFinalExamName === 'Final Exam' || savedFinalExamName === '';
  const finalExamName = isDefaultExamName ? t('finalExamNameDefault') : savedFinalExamName;
  const finalWeight = settings.finalExamWeight;
  const continuousWeight = settings.totalScore - finalWeight;
  const continuousTools = safeTools.filter((tool: any) => String(tool.name || '').trim() !== finalExamName);
  const scopeTitle = reportScope === 'sem1'
    ? t('firstSemesterGradesRecord')
    : reportScope === 'sem2'
      ? t('secondSemesterGradesRecord')
      : t('annualGradesRecord');

  const getSymbol = (score: number) => {
    const percent = (score / settings.totalScore) * 100;
    if (dir === 'rtl') {
      if (percent >= 90) return 'أ';
      if (percent >= 80) return 'ب';
      if (percent >= 65) return 'ج';
      if (percent >= 50) return 'د';
      return 'هـ';
    }
    if (percent >= 90) return 'A';
    if (percent >= 80) return 'B';
    if (percent >= 65) return 'C';
    if (percent >= 50) return 'D';
    return 'F';
  };

  const getSemesterTotal = (student: any, semesterId: string) => {
    const semesterGrades = (student.grades || []).filter((grade: any) => (grade.semester || '1') === semesterId);
    return safeTools.reduce((sum: number, tool: any) => {
      const grade = semesterGrades.find((record: any) => String(record.category || '').trim() === String(tool.name || '').trim());
      return sum + (grade ? toGradeNumber(grade.score) : 0);
    }, 0);
  };

  const ROWS_PER_PAGE = 20;
  const chunkedStudents: any[][] = [];
  for (let i = 0; i < safeStudents.length; i += ROWS_PER_PAGE) {
    chunkedStudents.push(safeStudents.slice(i, i + ROWS_PER_PAGE));
  }

  return (
    <div className="w-full text-black bg-white" dir={dir} data-pdf-paged-document="true">
      {chunkedStudents.map((chunk, pageIndex) => (
        <React.Fragment key={pageIndex}>
          <div className="p-8 w-full bg-white relative" data-pdf-page="true">
            <div className="text-center mb-6 border-b-2 border-black pb-4">
              <div className="flex justify-between items-center mb-4">
                <div className={`text-${dir === 'rtl' ? 'right' : 'left'} text-sm font-bold leading-relaxed`}>
                  <p>{t('sultanateOfOman')}</p>
                  <p>{t('ministryOfEducation')}</p>
                </div>
                <div>
                  <h1 className="text-2xl font-black underline text-black">{scopeTitle}</h1>
                </div>
                <div className={`text-${dir === 'rtl' ? 'left' : 'right'} text-sm font-bold leading-relaxed`}>
                  <p>{t('subjectLabel')} {teacherInfo?.subject || '........'}</p>
                  <p>{t('classLabelTemplate')} {gradeClass}</p>
                </div>
              </div>
            </div>

            <table className="w-full border-collapse border border-black text-[10px]">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-black p-1 w-8 text-center text-black">{t('numLabel')}</th>
                  <th className={`border border-black p-1 text-${dir === 'rtl' ? 'right' : 'left'} w-48 text-black`}>{t('nameLabel')}</th>
                  {reportScope !== 'final' ? (
                    <>
                      {continuousTools.map((tool: any) => (
                        <th key={tool.id} className="border border-black p-1 bg-orange-50 text-center text-black">{tool.name}</th>
                      ))}
                      <th className="border border-black p-1 bg-blue-100 text-center font-bold text-black">{t('totalLabel')} ({continuousWeight})</th>
                      {finalWeight > 0 && <th className="border border-black p-1 bg-pink-100 text-center font-bold text-black">{finalExamName} ({finalWeight})</th>}
                      <th className="border border-black p-1 bg-gray-300 text-center font-black text-black">{t('overallLabel')} ({settings.totalScore})</th>
                      <th className="border border-black p-1 text-center text-black">{t('gradeSymbolLabel')}</th>
                    </>
                  ) : (
                    <>
                      <th className="border border-black p-1 bg-amber-100 text-center text-black font-bold">{t('firstSemesterTotal')}</th>
                      <th className="border border-black p-1 bg-amber-100 text-center text-black font-bold">{t('secondSemesterTotal')}</th>
                      <th className="border border-black p-1 bg-emerald-100 text-center text-black font-black">{t('finalAverageLabel')}</th>
                      <th className="border border-black p-1 bg-emerald-100 text-center text-black font-bold">{t('overallGradeLabel')}</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {chunk.map((student: any, index: number) => {
                  const globalIndex = pageIndex * ROWS_PER_PAGE + index + 1;
                  const semesterGrades = (student.grades || []).filter((grade: any) => (grade.semester || '1') === selectedSemester);
                  let continuousSum = 0;
                  const continuousCells = continuousTools.map((tool: any) => {
                    const grade = semesterGrades.find((record: any) => String(record.category || '').trim() === String(tool.name || '').trim());
                    const value = grade ? toGradeNumber(grade.score) : 0;
                    continuousSum += value;
                    return <td key={tool.id} className="border border-black p-1 text-center font-medium text-black">{grade ? grade.score : '-'}</td>;
                  });
                  const finalGrade = semesterGrades.find((record: any) => String(record.category || '').trim() === finalExamName);
                  const finalValue = finalGrade ? toGradeNumber(finalGrade.score) : 0;
                  const semesterTotal = continuousSum + finalValue;
                  const sem1Total = getSemesterTotal(student, '1');
                  const sem2Total = getSemesterTotal(student, '2');
                  const hasSem1 = (student.grades || []).some((grade: any) => (grade.semester || '1') === '1');
                  const hasSem2 = (student.grades || []).some((grade: any) => (grade.semester || '1') === '2');
                  const finalAverage = hasSem1 && hasSem2 ? roundGrade((sem1Total + sem2Total) / 2) : null;

                  return (
                    <tr key={student.id || index}>
                      <td className="border border-black p-1 text-center text-black">{globalIndex}</td>
                      <td className={`border border-black p-1 font-bold whitespace-nowrap text-black text-${dir === 'rtl' ? 'right' : 'left'}`}>{student.name}</td>
                      {reportScope !== 'final' ? (
                        <>
                          {continuousCells}
                          <td className="border border-black p-1 text-center font-bold bg-blue-50 text-black">{continuousSum}</td>
                          {finalWeight > 0 && <td className="border border-black p-1 text-center font-bold bg-pink-50 text-black">{finalGrade ? finalGrade.score : '-'}</td>}
                          <td className="border border-black p-1 text-center font-black bg-gray-100 text-black">{semesterTotal}</td>
                          <td className="border border-black p-1 text-center font-bold text-black">{getSymbol(semesterTotal)}</td>
                        </>
                      ) : (
                        <>
                          <td className="border border-black p-1 text-center bg-amber-50 text-black">{hasSem1 ? sem1Total : '-'}</td>
                          <td className="border border-black p-1 text-center bg-amber-50 text-black">{hasSem2 ? sem2Total : '-'}</td>
                          <td className="border border-black p-1 text-center font-black bg-emerald-50 text-black">{finalAverage ?? '-'}</td>
                          <td className="border border-black p-1 text-center font-bold bg-emerald-50 text-emerald-700">{finalAverage === null ? '-' : getSymbol(finalAverage)}</td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="text-center text-[10px] text-gray-500 mt-4">
              {t('pageWord')} {pageIndex + 1} {t('ofWord')} {chunkedStudents.length}
            </div>
          </div>
          {pageIndex !== chunkedStudents.length - 1 && <div className="html2pdf__page-break" style={{ pageBreakBefore: 'always', height: 0, margin: 0, padding: 0, overflow: 'hidden' }} />}
        </React.Fragment>
      ))}
    </div>
  );
};

const CertificatesTemplate = ({ students, settings, teacherInfo }: any) => {
  const { t, dir, language } = useApp();
  const safeStudents = Array.isArray(students) ? students : [];
  const safeSettings = settings || {};
  const titleRaw = safeSettings.title;
  const bodyRaw = safeSettings.bodyText;
  const isDefaultTitle = !titleRaw || titleRaw === 'شهادة تقدير' || titleRaw === 'شهادة تميز' || titleRaw === 'Certificate of Excellence';
  const isDefaultBody = !bodyRaw || bodyRaw.includes('وذلك لتميزه الدراسي') || bodyRaw.includes('تقديراً لجهوده العظيمة') || bodyRaw.includes('in appreciation of his great efforts');
  const title = isDefaultTitle ? t('certificateOfExcellence') : titleRaw;
  const rawBody = isDefaultBody ? t('knightAppreciationText') : bodyRaw;
  const useCustomBackground = Boolean(safeSettings.useCustomCertificateBackground && safeSettings.customCertificateBackground);

  if (safeStudents.length === 0) return <div className="p-10 text-center text-black">{t('noStudentDataToDisplay')}</div>;

  const date = new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US');
  const subject = teacherInfo?.subject || t('subjectCol');
  const schoolName = teacherInfo?.school || t('schoolPrefix');

  const CertificateContent = ({ student, custom = false }: any) => {
    const studentClass = Array.isArray(student.classes) ? student.classes[0] : '-';
    if (custom) {
      return (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-[28mm] pt-[28mm] pb-[22mm]">
          <div className="mt-[18mm]">
            <h1 className="text-6xl font-black text-[#1e3a8a] mb-6">{title}</h1>
            <p className="text-xl font-bold text-gray-700 mb-4">{t('thanksAndAppreciationToStudent')}</p>
            <div className="mx-auto w-3/4 py-4 px-8 bg-white/70 rounded-2xl border-y-2 border-amber-400 mb-5">
              <h2 className="text-5xl font-black text-[#1e3a8a]">{student.name}</h2>
            </div>
            <p className="text-xl font-bold text-gray-800 leading-relaxed max-w-4xl">
              {t('enrolledInClass')} <span className="text-amber-600 font-black text-2xl mx-2">({studentClass})</span>{rawBody}
            </p>
          </div>
          <div className="absolute bottom-[18mm] left-[24mm] right-[24mm] grid grid-cols-3 items-end">
            <div className="text-center">
              <p className="font-bold text-base text-[#1e3a8a]">{t('subjectTeacherLabel')}</p>
              <p className="font-black text-lg text-gray-800 mt-5">{teacherInfo?.name || '..........'}</p>
            </div>
            <div className="flex justify-center">{teacherInfo?.stamp && <img src={teacherInfo.stamp} alt="Stamp" className="w-28 h-28 object-contain opacity-90" />}</div>
            <div className="text-center">
              <p className="font-bold text-base text-[#1e3a8a]">{t('schoolPrincipalLabel')}</p>
              <p className="font-black text-lg text-gray-500 mt-5">..........................</p>
            </div>
          </div>
          <div className="absolute top-[12mm] left-[18mm] text-sm font-bold text-gray-700">{date}</div>
          <div className="absolute top-[12mm] right-[18mm] text-sm font-bold text-gray-700">{subject} • {schoolName}</div>
        </div>
      );
    }

    return (
      <div className="w-full h-full border-[12px] border-double border-amber-400 p-2 relative z-10">
        <div className="w-full h-full border-4 border-[#1e3a8a] bg-[#faf9f6] p-8 relative flex flex-col justify-between overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none"><Award className="w-[600px] h-[600px] text-amber-900" /></div>
          <div className="w-full grid grid-cols-3 items-start relative z-10">
            <div className={`text-${dir === 'rtl' ? 'right' : 'left'} space-y-1`}>
              <h3 className="font-black text-[18px] text-[#1e3a8a]">{t('sultanateOfOman')}</h3>
              <h3 className="font-bold text-[16px] text-[#1e3a8a]">{t('ministryOfEducation')}</h3>
              <h3 className="font-bold text-[16px] text-[#1e3a8a]">{teacherInfo?.governorate || t('eduDirectoratePrefix')}</h3>
              <h3 className="font-bold text-[16px] text-amber-600">{schoolName}</h3>
            </div>
            <div className="flex justify-center">
              {teacherInfo?.ministryLogo ? <img src={teacherInfo.ministryLogo} alt="Logo" className="w-24 h-24 object-contain" /> : <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#1e3a8a] flex items-center justify-center text-xs font-bold text-[#1e3a8a] bg-white">Logo</div>}
            </div>
            <div className={`text-${dir === 'rtl' ? 'left' : 'right'} space-y-3 ${dir === 'rtl' ? 'border-r-2 pr-4' : 'border-l-2 pl-4'} border-amber-400 justify-self-end w-full`}>
              <div className={`flex items-center justify-${dir === 'rtl' ? 'end' : 'start'} gap-2`}><span className="font-bold text-[16px] text-gray-500">{t('dateLabel')}</span><span className="font-black text-[18px] text-[#1e3a8a]" dir="ltr">{date}</span></div>
              <div className={`flex items-center justify-${dir === 'rtl' ? 'end' : 'start'} gap-2`}><span className="font-bold text-[16px] text-gray-500">{t('subjectLabel').replace(':', '')}</span><span className="font-black text-[18px] text-[#1e3a8a]">{subject}</span></div>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center text-center w-full z-10 -mt-2">
            <h1 className="text-6xl font-black text-[#1e3a8a] mb-5 tracking-normal">{title}</h1>
            <div className="bg-amber-400 text-[#1e3a8a] px-10 py-2 rounded-full font-black text-xl mb-8 shadow-md">{t('studentMeritMedal')}</div>
            <p className="text-xl font-bold text-gray-700 mb-4">{t('thanksAndAppreciationToStudent')}</p>
            <div className="relative w-2/3 py-4 border-y-2 border-amber-300 bg-white/50 shadow-sm mb-5 rounded-2xl"><h2 className="text-5xl font-black text-[#1e3a8a] leading-tight">{student.name}</h2></div>
            <p className="text-xl font-bold text-gray-700 leading-relaxed max-w-3xl">{t('enrolledInClass')} <span className="text-amber-600 font-black text-2xl mx-2">({studentClass})</span>{rawBody}</p>
          </div>
          <div className="w-full grid grid-cols-3 items-end relative z-10 pt-2 mt-auto">
            <div className={`text-center justify-self-${dir === 'rtl' ? 'start' : 'end'} w-64`}><h4 className="font-bold text-lg text-[#1e3a8a] mb-4">{t('subjectTeacherLabel')}</h4><div className="border-b-2 border-gray-400 mx-8 mb-2" /><h3 className="font-black text-lg text-gray-700">{teacherInfo?.name || '..........'}</h3></div>
            <div className="flex justify-center translate-y-2">{teacherInfo?.stamp ? <img src={teacherInfo.stamp} alt="Stamp" className="w-32 h-32 object-contain opacity-90 mix-blend-multiply" /> : <div className="w-32 h-32 rounded-full border-2 border-dashed border-red-500 flex items-center justify-center text-xs font-bold text-red-500 opacity-50 rotate-[-15deg] bg-white">Stamp</div>}</div>
            <div className={`text-center justify-self-${dir === 'rtl' ? 'end' : 'start'} w-64`}><h4 className="font-bold text-lg text-[#1e3a8a] mb-4">{t('schoolPrincipalLabel')}</h4><div className="border-b-2 border-gray-400 mx-8 mb-2" /><h3 className="font-black text-xl text-gray-400 italic">..........................</h3></div>
          </div>
          <div className="absolute top-2 right-2 w-16 h-16 border-t-4 border-r-4 border-[#1e3a8a]" /><div className="absolute top-2 left-2 w-16 h-16 border-t-4 border-l-4 border-[#1e3a8a]" /><div className="absolute bottom-2 right-2 w-16 h-16 border-b-4 border-r-4 border-[#1e3a8a]" /><div className="absolute bottom-2 left-2 w-16 h-16 border-b-4 border-l-4 border-[#1e3a8a]" />
        </div>
      </div>
    );
  };

  return (
    <div className="w-full text-black bg-white" dir={dir} data-pdf-paged-document="true">
      {safeStudents.map((student: any, index: number) => (
        <div key={student.id || index} data-pdf-page="true" className="relative mx-auto font-sans [-webkit-print-color-adjust:exact] print:shadow-none bg-white" style={{ width: '297mm', height: '210mm', pageBreakAfter: index === safeStudents.length - 1 ? 'auto' : 'always', padding: useCustomBackground ? 0 : '10mm', boxSizing: 'border-box', overflow: 'hidden', direction: dir }}>
          {useCustomBackground && <img src={safeSettings.customCertificateBackground} alt="Certificate Background" className="absolute inset-0 w-full h-full object-fill" />}
          <CertificateContent student={student} custom={useCustomBackground} />
        </div>
      ))}
    </div>
  );
};

const ParentCardsWithoutQrTemplate = ({ students, schoolName, teacherName, selectedClass }: any) => {
  const { t, dir } = useApp();
  const safeStudents = (Array.isArray(students) ? students : []).filter((student: any) => selectedClass === 'all' || (Array.isArray(student.classes) && student.classes.includes(selectedClass)));
  const normalizeCode = (value: unknown) => String(value ?? '').trim();
  // الكود السابق يبقى فعالاً خلال المرحلة الانتقالية، ولا يتم توليد أي كود داخل قالب الطباعة.
  const getLegacyCode = (student: any) =>
    normalizeCode(student?.rasedId) ||
    normalizeCode(student?.parentCode) ||
    normalizeCode(student?.secretCode) ||
    '-';
  // الكود الموحد مصدره خدمة الهوية المركزية فقط.
  const getUnifiedCode = (student: any) =>
    normalizeCode(student?.centralRasedId) ||
    normalizeCode(student?.CentralRasedID) ||
    '';
  const cardsPerPage = 4;
  const pages = Array.from(
    { length: Math.ceil(safeStudents.length / cardsPerPage) },
    (_, index) => safeStudents.slice(index * cardsPerPage, (index + 1) * cardsPerPage)
  );
  return (
    <div className="w-full bg-white text-black" dir={dir} data-parent-cards-document="true">
      {pages.map((pageStudents, pageIndex) => (
        <section
          key={pageIndex}
          data-parent-cards-page="true"
          style={{
            width: '210mm', height: '297mm', padding: '10mm',
            boxSizing: 'border-box', backgroundColor: '#ffffff',
            display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gap: '5mm',
            flexShrink: 0, breakInside: 'avoid', pageBreakInside: 'avoid'
          }}
        >
        {pageStudents.map((student: any, index: number) => (
          <div key={student.id || index} className="avoid-break rounded-3xl border-2 border-amber-400 overflow-hidden bg-white shadow-sm flex flex-col" style={{ minWidth: 0, minHeight: 0, height: '100%', boxSizing: 'border-box', breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <div className="bg-gradient-to-l from-amber-500 to-amber-400 text-white px-5 py-4 flex items-center justify-between">
              <div><h2 className="text-xl font-black">{t('parentCardTitle')}</h2><p className="text-xs font-bold opacity-90">{t('parentCardSubtitle')}</p></div>
              <CreditCard className="w-9 h-9" />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <div><p className="text-xs font-bold text-gray-500">{t('studentNameLabel')}</p><p className="text-xl font-black text-slate-900 mt-1">{student.name}</p></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                    <p className="text-xs font-bold text-gray-500">{t('classLabelShort')}</p>
                    <p className="font-black text-slate-900 mt-1">{Array.isArray(student.classes) ? student.classes[0] : '-'}</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                    <p className="text-xs font-bold text-amber-700">الكود السابق</p>
                    <p className="font-mono font-black text-lg text-amber-900 mt-1 tracking-wider whitespace-nowrap" dir="ltr">{getLegacyCode(student)}</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-3 mt-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-black text-emerald-700">الكود الموحد</p>
                      <p className="text-[9px] font-bold text-emerald-600 mt-0.5">المعتمد للدخول إلى منظومة راصد</p>
                    </div>
                    <p className="font-mono font-black text-xl text-emerald-900 tracking-wider whitespace-nowrap text-left" dir="ltr">
                      {getUnifiedCode(student) || 'قيد الإصدار'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-200 pt-4 mt-5 text-xs font-bold text-slate-600 flex justify-between gap-3"><span>{schoolName || t('schoolFallback')}</span><span>{teacherName || t('mailboxDefaultTeacher')}</span></div>
            </div>
          </div>
        ))}
        </section>
      ))}
    </div>
  );
};

const SummonTemplate = ({ student, teacherInfo, data }: any) => {
  const { t, dir } = useApp();

  if (!student) return <div className="p-10 text-center text-black">{t('errorStudentDataUnavailable')}</div>;

  const safeData = data || {};
  const safeProcedures = Array.isArray(safeData.procedures) ? safeData.procedures : [];

  const getProcLabel = (procId: string) => {
    const map: any = {
        'procVerbalWarning': t('procVerbalWarning'),
        'procWrittenPledge': t('procWrittenPledge'),
        'procPhoneCall': t('procPhoneCall'),
        'procWhatsappNotice': t('procWhatsappNotice'),
        'procReferToSpecialist': t('procReferToSpecialist'),
        'تنبيه شفوي': t('procVerbalWarning'),
        'تعهد خطي': t('procWrittenPledge'),
        'اتصال هاتفي': t('procPhoneCall'),
        'إشعار واتساب': t('procWhatsappNotice'),
        'تحويل أخصائي': t('procReferToSpecialist'),
    };
    return map[procId] || procId;
  };

  return (
    <div className={`w-full text-black bg-white p-16 font-serif text-${dir === 'rtl' ? 'right' : 'left'} h-full`} dir={dir}>
      <div className="text-center mb-12 border-b-2 border-black pb-6">
        <div className="flex justify-center mb-4">
          {teacherInfo?.ministryLogo ? <img src={teacherInfo.ministryLogo} className="h-24 object-contain" /> : <div className="w-20 h-20 bg-slate-100 rounded-full border"></div>}
        </div>
        <h3 className="font-bold text-lg mb-1 text-black">{t('sultanateOfOman')} - {t('ministryOfEducation')}</h3>
        <h3 className="font-bold text-lg text-black">{t('schoolWord')} {teacherInfo?.school || '................'}</h3>
      </div>

      <div className="bg-gray-50 border border-black p-6 rounded-2xl mb-10 flex justify-between items-center shadow-sm">
        <div>
          <p className="text-gray-500 text-sm font-bold mb-1">{t('toTheRespectedParentOfStudent')}</p>
          <h2 className="text-2xl font-black text-black">{student.name}</h2>
        </div>
        <div className={`text-${dir === 'rtl' ? 'left' : 'right'}`}>
          <p className="font-bold text-base text-black">{t('classLabelTemplate')} {safeData.className || '...'}</p>
          <p className="font-bold text-base text-gray-500">{t('dateLabel')} {safeData.issueDate || '...'}</p>
        </div>
      </div>

      <h2 className="text-center text-4xl font-black underline mb-12 text-black">{t('summonParentTitle')}</h2>

      <div className="text-2xl leading-loose text-justify mb-10 px-4 text-black">
        <p className="mb-4">{t('greetingsText')}</p>
        <p>
          {t('pleaseAttendSchoolOnDay')} <strong>{safeData.date || '...'}</strong> {t('atTime')} <strong>{safeData.time || '...'}</strong>، {t('toDiscussTheFollowingMatter')}
        </p>
      </div>

      <div className="bg-white border-2 border-black p-8 text-center text-2xl font-bold rounded-2xl mb-12 shadow-sm min-h-[120px] flex items-center justify-center text-black">
        {safeData.reason || '................................'}
      </div>

      {safeProcedures.length > 0 && (
        <div className="mb-12 border border-dashed border-gray-400 p-6 rounded-xl bg-slate-50 text-black">
          <p className="font-bold underline mb-4 text-xl">{t('previouslyTakenProcedures')}</p>
          <ul className={`list-disc ${dir === 'rtl' ? 'pr-8' : 'pl-8'} text-xl space-y-2`}>
            {safeProcedures.map((p: any, i: number) => <li key={i}>{getProcLabel(p)}</li>)}
          </ul>
        </div>
      )}

      <p className="text-xl mt-12 mb-20 text-center font-bold text-black">{t('thanksForCooperation')}</p>

      <div className="flex justify-between items-end px-10 mt-auto text-black">
        <div className="text-center">
          <p className="font-bold text-xl mb-8">{t('subjectTeacherLabel')}</p>
          <p className="text-2xl font-black">{teacherInfo?.name}</p>
        </div>

        <div className="text-center">
          {teacherInfo?.stamp && <img src={teacherInfo.stamp} className="w-40 opacity-80" style={{ backgroundColor: 'transparent' }} />}
        </div>

        <div className="text-center">
          <p className="font-bold text-xl mb-8">{t('schoolPrincipalMale')}</p>
          <p className="text-2xl font-black">....................</p>
        </div>
      </div>
    </div>
  );
};

const ClassReportsTemplate = ({ students, teacherInfo, reportScope, assessmentTools }: any) => {
  const { t, dir, language } = useApp(); 
  const safeStudents = Array.isArray(students) ? students : [];

  const settings = getGradingSettings();
  const finalExamNameRaw = settings?.finalExamName?.trim() || '';
  const isDefaultExamName = finalExamNameRaw === 'الامتحان النهائي' || finalExamNameRaw === 'Final Exam' || finalExamNameRaw === '';
  const finalExamName = isDefaultExamName ? t('finalExamNameDefault') : finalExamNameRaw;
  const selectedSemester = reportScope === 'sem2' ? '2' : '1';
  const scopeTitle = reportScope === 'sem1'
    ? t('firstSemesterReport')
    : reportScope === 'sem2'
      ? t('secondSemesterReport')
      : t('annualResultsReport');

  if (safeStudents.length === 0) return <div className="text-black text-center p-10">{t('noStudentDataToDisplay')}</div>;

  const safeTools = Array.isArray(assessmentTools) ? assessmentTools : [];
  const continuousTools = safeTools.filter((t: any) => String(t.name || '').trim() !== finalExamName);
  const finalTool = safeTools.find((t: any) => String(t.name || '').trim() === finalExamName);

  const translateBehavior = (desc: string) => {
    const map: any = {
        'إجابة متميزة': t('behPos1'),
        'إجابة صحيحة': t('behPos2'),
        'واجب مميز': t('behPos3'),
        'مساعدة الزملاء': t('behPos4'),
        'مشاركة صفية متميزة': t('behPos5'),
        'إبداع وتميز': t('behPos6'),
        'إزعاج في الحصة': t('behNeg1'),
        'عدم حل الواجب': t('behNeg2'),
        'نسيان الكتاب والدفتر': t('behNeg3'),
        'تأخر عن الحصة': t('behNeg4'),
        'سلوك غير لائق': t('behNeg5'),
        'النوم في الفصل': t('behNeg6'),
        'هدوء وانضباط': t('rewardDiscipline'),
    };
    return map[desc] || desc; 
  };

  const getSymbol = (sc: number) => {
    const totalPossible = settings?.totalScore || 100;
    const percent = (sc / totalPossible) * 100;
    if (dir === 'rtl') {
        if (percent >= 90) return 'أ';
        if (percent >= 80) return 'ب';
        if (percent >= 65) return 'ج';
        if (percent >= 50) return 'د';
        return 'هـ';
    } else {
        if (percent >= 90) return 'A';
        if (percent >= 80) return 'B';
        if (percent >= 65) return 'C';
        if (percent >= 50) return 'D';
        return 'F';
    }
  };

  const MAX_BEHAVIOR_ROWS = 4;

  const groupBehaviors = (list: any[]) => {
    const groupedMap = new Map<string, {
      label: string;
      count: number;
      latestDate: string;
      latestTimestamp: number;
      latestSession?: any;
    }>();

    list.forEach((b: any) => {
      const label = String(translateBehavior(b?.description || '') || '').trim() || '-';
      const parsedTime = b?.date ? new Date(b.date).getTime() : 0;
      const timestamp = Number.isFinite(parsedTime) ? parsedTime : 0;
      const existing = groupedMap.get(label);

      if (!existing) {
        groupedMap.set(label, {
          label,
          count: 1,
          latestDate: b?.date || '',
          latestTimestamp: timestamp,
          latestSession: b?.session
        });
      } else {
        existing.count += 1;
        if (timestamp >= existing.latestTimestamp) {
          existing.latestTimestamp = timestamp;
          existing.latestDate = b?.date || existing.latestDate;
          existing.latestSession = b?.session;
        }
      }
    });

    const sorted = Array.from(groupedMap.values()).sort(
      (a, b) => b.latestTimestamp - a.latestTimestamp || b.count - a.count
    );

    const visible = sorted.slice(0, MAX_BEHAVIOR_ROWS);
    const hiddenItems = sorted.slice(MAX_BEHAVIOR_ROWS);
    const hiddenTotalCount = hiddenItems.reduce((sum, item) => sum + item.count, 0);

    return {
      visible,
      hiddenTypesCount: hiddenItems.length,
      hiddenTotalCount
    };
  };

  return (
    <div className="w-full text-black bg-white" dir={dir} data-pdf-paged-document="true">
      {safeStudents.map((student: any) => {
        const studentClass = Array.isArray(student.classes) ? student.classes[0] : '-';
        const behaviors = (student.behaviors || []).filter((b: any) => reportScope === 'final' || !b.semester || b.semester === selectedSemester);
        const grades = (student.grades || []).filter((g: any) => !g.semester || g.semester === selectedSemester);

        const posBehaviors = behaviors.filter((b: any) => b.type === 'positive');
        const negBehaviors = behaviors.filter((b: any) => b.type === 'negative');
        const displayPosBehaviors = posBehaviors.filter((b: any) => b.description !== 'هدوء وانضباط');
        const groupedPosBehaviors = groupBehaviors(displayPosBehaviors);
        const groupedNegBehaviors = groupBehaviors(negBehaviors);
        let continuousSum = 0;
        continuousTools.forEach((tool: any) => {
          const g = grades.find((r: any) => r.category.trim() === tool.name.trim());
          if (g) continuousSum += (Number(g.score) || 0);
        });

        let finalScore = 0;
        if (finalTool) {
          const g = grades.find((r: any) => r.category.trim() === finalTool.name.trim());
          if (g) finalScore = (Number(g.score) || 0);
        }

        const totalScore = continuousSum + finalScore;
        const scopedAttendance = (student.attendance || []).filter((a: any) => reportScope === 'final' || !a.semester || a.semester === selectedSemester);
        const absenceCount = scopedAttendance.filter((a: any) => a.status === 'absent').length;
        const truantCount = scopedAttendance.filter((a: any) => a.status === 'truant').length;
        const totalPositive = posBehaviors.reduce((acc: number, b: any) => acc + b.points, 0);
        const totalNegative = negBehaviors.reduce((acc: number, b: any) => acc + Math.abs(b.points), 0);

        const sem1Grades = (student.grades || []).filter((g: any) => (g.semester || '1') === '1');
        const sem2Grades = (student.grades || []).filter((g: any) => (g.semester || '1') === '2');
        let sem1Total = 0;
        let sem2Total = 0;
        
        safeTools.forEach((t: any) => {
            const g1 = sem1Grades.find((r: any) => String(r.category || '').trim() === String(t.name || '').trim());
            if (g1) sem1Total += (Number(g1.score) || 0);
            
            const g2 = sem2Grades.find((r: any) => String(r.category || '').trim() === String(t.name || '').trim());
            if (g2) sem2Total += (Number(g2.score) || 0);
        });
        const hasSem1Grades = sem1Grades.length > 0;
        const hasSem2Grades = sem2Grades.length > 0;
        const finalAverage = hasSem1Grades && hasSem2Grades ? Math.round((sem1Total + sem2Total) / 2) : null;

        return (
          <div key={student.id} data-pdf-page="true" className="w-full min-h-[297mm] px-8 py-6 border-b border-black page-break-after-always relative bg-white flex flex-col" style={{ pageBreakAfter: 'always', boxSizing: 'border-box' }}>
            
            <div className="flex justify-between items-start mb-4 border-b-2 border-black pb-3 text-black">
              <div className={`text-${dir === 'rtl' ? 'right' : 'left'} w-1/3 text-sm font-bold`}>
                <p>{t('sultanateOfOman')}</p>
                <p>{t('ministryOfEducation')}</p>
                <p>{t('schoolWord')} {teacherInfo?.school}</p>
              </div>

              <div className="text-center w-1/3">
                {teacherInfo?.ministryLogo && <img src={teacherInfo.ministryLogo} className="h-14 object-contain mx-auto" />}
                <h2 className="text-xl font-black underline mt-1 text-black">{t('studentLevelReport')}</h2>
              </div>

              <div className={`text-${dir === 'rtl' ? 'left' : 'right'} w-1/3 text-sm font-bold`}>
                <p>{t('yearLabel')} {teacherInfo?.academicYear}</p>
                <p>{scopeTitle}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border-2 border-black mb-4 flex justify-between items-center text-black">
              <div>
                <h3 className="text-xl font-black mb-0.5">{student.name}</h3>
                <p className="text-sm text-black font-bold">{t('classLabelTemplate')} {studentClass}</p>
              </div>
              <div className="flex gap-3 text-xs font-bold">
                <span className="bg-emerald-100 border border-black text-emerald-900 px-3 py-1 rounded">{t('positiveLabel')} {totalPositive}</span>
                <span className="bg-rose-100 border border-black text-rose-900 px-3 py-1 rounded">{t('negativeLabel')} {totalNegative}</span>
              </div>
            </div>

            {reportScope !== 'final' ? (
              <>
            <h3 className="font-bold text-base mb-2 border-b-2 border-black inline-block self-start text-black">{t('academicAchievement')}</h3>

            <table className="w-full border-collapse border border-black text-sm mb-4 text-black">
              <thead>
                <tr className="bg-gray-100">
                  <th className={`border border-black px-3 py-2 text-${dir === 'rtl' ? 'right' : 'left'}`}>{t('subjectCol')}</th>
                  <th className="border border-black px-3 py-2 text-center">{t('assessmentTool')}</th>
                  <th className="border border-black px-3 py-2 text-center w-24">{t('degreeLabel')}</th>
                </tr>
              </thead>
              <tbody>
                {continuousTools.map((t: any) => {
                  const g = grades.find((r: any) => String(r.category || '').trim() === String(t.name || '').trim());
                  return (
                    <tr key={t.id}>
                      <td className={`border border-black px-3 py-2 font-bold text-${dir === 'rtl' ? 'right' : 'left'}`}>{teacherInfo?.subject || t('subjectCol')}</td>
                      <td className="border border-black px-3 py-2 text-center">{t.name}</td>
                      <td className="border border-black px-3 py-2 text-center font-bold">{g ? g.score : '-'}</td>
                    </tr>
                  );
                })}
                {finalTool && (() => {
                  const g = grades.find((r: any) => r.category.trim() === finalTool.name.trim());
                  return (
                    <tr>
                      <td className={`border border-black px-3 py-2 font-bold text-${dir === 'rtl' ? 'right' : 'left'}`}>{teacherInfo?.subject || t('subjectCol')}</td>
                      <td className="border border-black px-3 py-2 text-center bg-pink-50 font-bold">{finalTool.name}</td>
                      <td className="border border-black px-3 py-2 text-center font-black">{g ? g.score : '-'}</td>
                    </tr>
                  );
                })()}
                <tr className="bg-slate-200 font-bold">
                  <td colSpan={2} className={`border border-black px-3 py-2 text-${dir === 'rtl' ? 'right' : 'left'} text-base`}>{t('grandTotal')}</td>
                  <td className="border border-black px-3 py-2 text-center text-lg font-black">{totalScore}</td>
                </tr>
              </tbody>
            </table>

              </>
            ) : (
              <div className="mb-4 rounded-2xl border-2 border-emerald-700 bg-emerald-50 p-4 text-center">
                <h3 className="text-xl font-black text-emerald-900">{t('annualFinalResult')}</h3>
                <p className="mt-1.5 text-sm font-bold text-emerald-800">{t('annualAverageCalculationNote')}</p>
              </div>
            )}

            {reportScope === 'final' && (
            <div className="flex border-2 border-black rounded-xl overflow-hidden mb-5 bg-amber-50">
                <div className="bg-amber-200 p-3 border-l-2 border-black flex items-center justify-center font-black text-black">
                    {t('annualFinalResultLine1')}<br/>{t('annualFinalResultLine2')}
                </div>
                <div className="flex-1 flex justify-around items-center p-3">
                    <div className="text-center">
                        <p className="text-xs font-bold mb-1">{t('semester1TotalShort')}</p>
                        <p className="font-black text-lg">{hasSem1Grades ? sem1Total : '-'}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs font-bold mb-1">{t('semester2TotalShort')}</p>
                        <p className="font-black text-lg">{hasSem2Grades ? sem2Total : '-'}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs font-bold mb-1">{t('finalAverageLabel')}</p>
                        <p className="font-black text-xl text-blue-800">{finalAverage ?? t('incompleteStatus')}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs font-bold mb-1">{t('overallGradeLabel')}</p>
                        <p className="font-black text-2xl text-emerald-700">{finalAverage === null ? '-' : getSymbol(finalAverage)}</p>
                    </div>
                </div>
            </div>
            )}

            <div className="flex gap-4 mb-4">
              <div className="flex-1 border-2 border-black p-3 rounded-xl text-center">
                <p className="text-sm font-bold text-black mb-0.5">{t('absenceDays')}</p>
                <p className="text-2xl font-black text-rose-600">{absenceCount}</p>
              </div>
              <div className="flex-1 border-2 border-black p-3 rounded-xl text-center">
                <p className="text-sm font-bold text-black mb-0.5">{t('truancyTimes')}</p>
                <p className="text-2xl font-black text-purple-600">{truantCount}</p>
              </div>
            </div>

            <div className="mb-4">
                <h3 className="font-bold text-base mb-2 border-b-2 border-black inline-block text-black">{t('behaviorAndAttendanceRecord')}</h3>
                <div className="flex gap-4 items-stretch">
                    
                    <div className="flex-1 border-2 border-black rounded-xl overflow-hidden min-h-[120px] flex flex-col">
                        <div className="bg-green-100 py-1.5 px-2 text-center font-bold border-b-2 border-black text-green-900 text-sm">
                            {t('notablePositiveBehaviors')} ({displayPosBehaviors.length})
                        </div>
                        <div className="p-2 space-y-1.5 flex-1">
                            {groupedPosBehaviors.visible.length > 0 ? (
                              <>
                                {groupedPosBehaviors.visible.map((item, idx) => (
                                  <div key={idx} className="flex justify-between items-center gap-2 border-b border-black/30 pb-1 last:border-0 text-xs">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                          <span className="font-bold text-black leading-relaxed">{item.label}</span>
                                          {item.count > 1 && (
                                            <span className="shrink-0 bg-emerald-100 border border-emerald-700 text-emerald-900 px-1.5 py-0.5 rounded text-[10px] font-black" dir="ltr">
                                              ×{item.count}
                                            </span>
                                          )}
                                      </div>
                                      <div className={`shrink-0 text-${dir === 'rtl' ? 'left' : 'right'} text-[10px] font-bold text-black flex flex-col items-${dir === 'rtl' ? 'end' : 'start'}`}>
                                          {item.latestDate && <span>{new Date(item.latestDate).toLocaleDateString(language === 'ar' ? 'en-GB' : 'en-US')}</span>}
                                          {item.latestSession && <span>{t('sessionLabel')} {item.latestSession}</span>}
                                      </div>
                                  </div>
                                ))}
                                {groupedPosBehaviors.hiddenTotalCount > 0 && (
                                  <div className="text-center text-[10px] font-bold text-emerald-800 bg-emerald-50 rounded py-0.5 mt-1">
                                    {language === 'ar'
                                      ? `+ ${groupedPosBehaviors.hiddenTotalCount} سلوكيات إيجابية أخرى`
                                      : `+ ${groupedPosBehaviors.hiddenTotalCount} more positive behaviors`}
                                  </div>
                                )}
                              </>
                            ) : <div className="text-center text-xs text-gray-500 py-4">{t('noneFound')}</div>}
                        </div>
                    </div>

                    <div className="flex-1 border-2 border-black rounded-xl overflow-hidden min-h-[120px] flex flex-col">
                        <div className="bg-red-100 py-1.5 px-2 text-center font-bold border-b-2 border-black text-red-900 text-sm">
                            {t('negativeBehaviors')} ({negBehaviors.length})
                        </div>
                        <div className="p-2 space-y-1.5 flex-1">
                            {groupedNegBehaviors.visible.length > 0 ? (
                              <>
                                {groupedNegBehaviors.visible.map((item, idx) => (
                                  <div key={idx} className="flex justify-between items-center gap-2 border-b border-black/30 pb-1 last:border-0 text-xs">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                          <span className="font-bold text-black truncate">{item.label}</span>
                                          {item.count > 1 && (
                                            <span className="shrink-0 bg-rose-100 border border-rose-700 text-rose-900 px-1.5 py-0.5 rounded text-[10px] font-black" dir="ltr">
                                              ×{item.count}
                                            </span>
                                          )}
                                      </div>
                                      <div className={`shrink-0 text-${dir === 'rtl' ? 'left' : 'right'} text-[10px] font-bold text-black flex flex-col items-${dir === 'rtl' ? 'end' : 'start'}`}>
                                          {item.latestDate && <span>{new Date(item.latestDate).toLocaleDateString(language === 'ar' ? 'en-GB' : 'en-US')}</span>}
                                          {item.latestSession && <span>{t('sessionLabel')} {item.latestSession}</span>}
                                      </div>
                                  </div>
                                ))}
                                {groupedNegBehaviors.hiddenTotalCount > 0 && (
                                  <div className="text-center text-[10px] font-bold text-rose-800 bg-rose-50 rounded py-0.5 mt-1">
                                    {language === 'ar'
                                      ? `+ ${groupedNegBehaviors.hiddenTotalCount} سلوكيات سلبية أخرى`
                                      : `+ ${groupedNegBehaviors.hiddenTotalCount} more negative behaviors`}
                                  </div>
                                )}
                              </>
                            ) : <div className="text-center text-xs text-gray-500 py-4">{t('noneFound')}</div>}
                        </div>
                    </div>

                </div>
            </div>

            <div className="flex justify-between items-end px-10 pt-3 mt-auto text-black">
              <div className="text-center">
                <p className="font-bold text-base mb-6 text-black">{t('subjectTeacherLabel')}</p>
                <p className="text-xl font-bold text-black">{teacherInfo?.name}</p>
              </div>
              <div className="text-center">
                {teacherInfo?.stamp && <img src={teacherInfo.stamp} className="w-24 opacity-80" style={{ backgroundColor: 'transparent' }} />}
              </div>
              <div className="text-center">
                <p className="font-bold text-base mb-6 text-black">{t('schoolPrincipalMale')}</p>
                <p className="font-bold text-lg text-black">........................</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// =================================================================================
// 3. UI (Main Component - Using Dynamic Theme Variables)
// =================================================================================
const Reports: React.FC<ReportsProps> = ({ initialTab }) => {
  const { students, setStudents, classes, teacherInfo, currentSemester, assessmentTools, certificateSettings, setCertificateSettings, t, dir, language } = useApp(); 
  const [activeTab, setActiveTab] = useState<'student_report' | 'grades_record' | 'certificates' | 'parent_cards' | 'summon' | 'analytics'>(initialTab || 'student_report');

  const [stGrade, setStGrade] = useState<string>('all');
  const [stClass, setStClass] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [studentReportScope, setStudentReportScope] = useState<AcademicReportScope>(currentSemester === '2' ? 'sem2' : 'sem1');

  const [gradesGrade, setGradesGrade] = useState<string>('all');
  const [gradesClass, setGradesClass] = useState<string>('all');
  const [gradesReportScope, setGradesReportScope] = useState<AcademicReportScope>(currentSemester === '2' ? 'sem2' : 'sem1');

  const [certGrade, setCertGrade] = useState<string>('all');
  const [certClass, setCertClass] = useState<string>('');
  const [selectedCertStudents, setSelectedCertStudents] = useState<string[]>([]);
  const [showCertSettingsModal, setShowCertSettingsModal] = useState(false);

  const [tempCertSettings, setTempCertSettings] = useState<any>(certificateSettings || { title: '', bodyText: '', useCustomCertificateBackground: false, customCertificateBackground: '', customCertificateBackgroundType: '' });

  const [summonGrade, setSummonGrade] = useState<string>('all');
  const [summonClass, setSummonClass] = useState<string>('');
  const [summonStudentId, setSummonStudentId] = useState<string>('');

  const [summonData, setSummonData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    reasonType: 'absence',
    customReason: '',
    issueDate: new Date().toISOString().split('T')[0]
  });

  const [takenProcedures, setTakenProcedures] = useState<string[]>([]);

  const [cardsGrade, setCardsGrade] = useState<string>('all');
  const [cardsClass, setCardsClass] = useState<string>('all');

  // 💉 حالة قسم الإحصائيات 
  const [analyticsGrade, setAnalyticsGrade] = useState<string>('all');
  const [analyticsClass, setAnalyticsClass] = useState<string>('all');
  const [analyticsDetailTab, setAnalyticsDetailTab] = useState<'sem1' | 'sem2' | 'final'>('final');
const [analyticsPrintScope, setAnalyticsPrintScope] = useState<'sem1' | 'sem2' | 'final'>('sem2');
  const [isProcessingCertificateBackground, setIsProcessingCertificateBackground] = useState(false);
  const [previewData, setPreviewData] = useState<{ isOpen: boolean; title: string; content: React.ReactNode; landscape?: boolean }>({
    isOpen: false, title: '', content: null
  });

  const safeStudents = Array.isArray(students) ? students : [];
  const safeClasses = Array.isArray(classes) ? classes : [];

  const availableGrades = useMemo(() => {
    const grades = new Set<string>();
    safeClasses.forEach(c => {
      if (typeof c !== 'string') return;
      if (c.includes('/')) {
        grades.add(c.split('/')[0].trim());
      } else {
        const numMatch = c.match(/^(\d+)/);
        if (numMatch) grades.add(numMatch[1]);
        else grades.add(c.split(' ')[0]);
      }
    });
    safeStudents.forEach(s => { if (s && s.grade) grades.add(s.grade); });
    if (grades.size === 0 && safeClasses.length > 0) return [t('generalSubject')];

    return Array.from(grades).sort((a, b) => {
      const numA = parseInt(a);
      const numB = parseInt(b);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    });
  }, [safeStudents, safeClasses]);

  const getClassesForGrade = (grade: string) => {
    if (grade === 'all') return safeClasses;
    return safeClasses.filter(c => {
      if (typeof c !== 'string') return false; 
      if (c.includes('/')) return c.split('/')[0].trim() === grade;
      return c.startsWith(grade);
    });
  };

  const filteredStudentsForStudentTab = useMemo(() => safeStudents.filter(s => Array.isArray(s?.classes) && s.classes.includes(stClass)), [safeStudents, stClass]);
  const filteredStudentsForGrades = useMemo(() => safeStudents.filter(s => gradesClass === 'all' || (Array.isArray(s?.classes) && s.classes.includes(gradesClass))), [safeStudents, gradesClass]);
  const filteredStudentsForCert = useMemo(() => safeStudents.filter(s => Array.isArray(s?.classes) && s.classes.includes(certClass)), [safeStudents, certClass]);
  const availableStudentsForSummon = useMemo(() => safeStudents.filter(s => Array.isArray(s?.classes) && s.classes.includes(summonClass)), [summonClass, safeStudents]);

  useEffect(() => { const cls = getClassesForGrade(stGrade); if (cls.length > 0) setStClass(cls[0]); }, [stGrade, classes]);
  useEffect(() => { const cls = getClassesForGrade(certGrade); if (cls.length > 0) setCertClass(cls[0]); }, [certGrade, classes]);
  useEffect(() => { const cls = getClassesForGrade(summonGrade); if (cls.length > 0) setSummonClass(cls[0]); }, [summonGrade, classes]);
  useEffect(() => { const cls = getClassesForGrade(cardsGrade); if (cls.length > 0) setCardsClass('all'); }, [cardsGrade, classes]); 
  useEffect(() => { const cls = getClassesForGrade(analyticsGrade); if (cls.length > 0) setAnalyticsClass('all'); }, [analyticsGrade, classes]); 
  useEffect(() => { if (certificateSettings) setTempCertSettings(certificateSettings); }, [certificateSettings]);

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
    setViewingStudent(updatedStudent);
  };

  const getReasonText = () => {
    switch (summonData.reasonType) {
      case 'absence': return t('reasonAbsence');
      case 'truant': return t('reasonTruancy');
      case 'behavior': return t('reasonBehavior');
      case 'level': return t('reasonLevel');
      case 'other': return summonData.customReason || t('reasonOtherFallback');
      default: return '';
    }
  };

  const availableProceduresList = [
    { id: 'procVerbalWarning', label: t('procVerbalWarning') }, 
    { id: 'procWrittenPledge', label: t('procWrittenPledge') }, 
    { id: 'procPhoneCall', label: t('procPhoneCall') }, 
    { id: 'procWhatsappNotice', label: t('procWhatsappNotice') }, 
    { id: 'procReferToSpecialist', label: t('procReferToSpecialist') }
  ];
  
  const toggleProcedure = (procId: string) => setTakenProcedures(prev => prev.includes(procId) ? prev.filter(p => p !== procId) : [...prev, procId]);

  const openGradesPreview = () => {
    if (filteredStudentsForGrades.length === 0) return alert(t('noStudentsFound'));
    setPreviewData({
      isOpen: true,
      title: t('gradesRecordTab'),
      landscape: true,
      content: <GradesTemplate students={filteredStudentsForGrades} tools={assessmentTools} teacherInfo={teacherInfo} reportScope={gradesReportScope} gradeClass={gradesClass === 'all' ? t('allClassesInGrade').split(' ')[0] : gradesClass} />
    });
  };

  const readFileAsDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const handleCertificateBackgroundUpload = async (file?: File) => {
  if (!file) return;

  const fileName = String(file.name || '').toLowerCase();
  const isImage = file.type.startsWith('image/');
  const isPdf =
    file.type === 'application/pdf' ||
    fileName.endsWith('.pdf');

  if (!isImage && !isPdf) {
    alert(t('certificateInvalidFileType'));
    return;
  }

  if (file.size > 12 * 1024 * 1024) {
    alert(t('certificateFileTooLarge'));
    return;
  }

  setIsProcessingCertificateBackground(true);

  try {
    let backgroundDataUrl = '';
    let backgroundType: 'image' | 'pdf' = 'image';

    if (isPdf) {
      const fileBuffer = await file.arrayBuffer();
      const pdfData = new Uint8Array(fileBuffer);

      if (pdfData.length < 5) {
        throw new Error('EMPTY_PDF_FILE');
      }

      const pdfHeader = String.fromCharCode(
        pdfData[0],
        pdfData[1],
        pdfData[2],
        pdfData[3],
        pdfData[4]
      );

      if (pdfHeader !== '%PDF-') {
        throw new Error('INVALID_PDF_HEADER');
      }

      const loadingTask = pdfjsLib.getDocument({
        data: pdfData,
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true
      });

      const pdfDocument = await loadingTask.promise;

      if (!pdfDocument || pdfDocument.numPages < 1) {
        throw new Error('PDF_HAS_NO_PAGES');
      }

      const page = await pdfDocument.getPage(1);

      const originalViewport = page.getViewport({
        scale: 1
      });

      const targetWidth = 1600;
      const renderScale = targetWidth / originalViewport.width;

      const viewport = page.getViewport({
        scale: Math.max(1, Math.min(renderScale, 3))
      });

      const canvas = document.createElement('canvas');
      const canvasContext = canvas.getContext('2d', {
        alpha: false
      });

      if (!canvasContext) {
        throw new Error('CANVAS_CONTEXT_UNAVAILABLE');
      }

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      canvasContext.fillStyle = '#FFFFFF';
      canvasContext.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      await page.render({
        canvasContext,
        viewport,
        background: '#FFFFFF'
      }).promise;

      backgroundDataUrl = canvas.toDataURL(
        'image/jpeg',
        0.92
      );

      if (
        !backgroundDataUrl ||
        !backgroundDataUrl.startsWith('data:image/')
      ) {
        throw new Error('PDF_CONVERSION_FAILED');
      }

      backgroundType = 'pdf';

      page.cleanup();
      await pdfDocument.destroy();
    } else {
      backgroundDataUrl = await readFileAsDataUrl(file);

      if (
        !backgroundDataUrl ||
        !backgroundDataUrl.startsWith('data:image/')
      ) {
        throw new Error('INVALID_IMAGE_FILE');
      }
    }

    setTempCertSettings((previous: any) => ({
      ...previous,
      useCustomCertificateBackground: true,
      customCertificateBackground: backgroundDataUrl,
      customCertificateBackgroundType: backgroundType,
      customCertificateBackgroundName: file.name
    }));
  } catch (error: any) {
    console.error(
      'Certificate background error:',
      error
    );

    const errorMessage = String(
      error?.message || error || ''
    );

    if (errorMessage.includes('PasswordException')) {
      alert(t('certificatePdfPasswordProtected'));
    } else if (
      errorMessage.includes('InvalidPDFException') ||
      errorMessage.includes('INVALID_PDF_HEADER')
    ) {
      alert(t('certificatePdfInvalid'));
    } else if (errorMessage.includes('MissingPDFException')) {
      alert(t('certificatePdfMissing'));
    } else if (errorMessage.includes('PDF_HAS_NO_PAGES')) {
      alert(t('certificatePdfNoPages'));
    } else if (
      errorMessage.includes('worker') ||
      errorMessage.includes('Worker')
    ) {
      alert(t('certificatePdfWorkerError'));
    } else {
      alert(
        t('certificateBackgroundReadError')
      );
    }
  } finally {
    setIsProcessingCertificateBackground(false);
  }
};

  const removeCertificateBackground = () => {
    setTempCertSettings((previous: any) => ({
      ...previous,
      useCustomCertificateBackground: false,
      customCertificateBackground: '',
      customCertificateBackgroundType: '',
      customCertificateBackgroundName: ''
    }));
  };

  const openCertificatesPreview = () => {
    const targets = filteredStudentsForCert.filter(s => selectedCertStudents.includes(s.id));
    if (targets.length === 0) return;
    setPreviewData({
      isOpen: true,
      title: t('certificatesTab'),
      landscape: true,
      content: <CertificatesTemplate students={targets} settings={certificateSettings} teacherInfo={teacherInfo} />
    });
  };

  const openSummonPreview = () => {
    const s = availableStudentsForSummon.find(st => st.id === summonStudentId);
    if (!s) return alert(t('selectStudentPlaceholder'));
    setPreviewData({
      isOpen: true,
      title: `${t('summonTab')} - ${s.name}`,
      landscape: false,
      content: <SummonTemplate student={s} teacherInfo={teacherInfo} data={{ ...summonData, reason: getReasonText(), className: summonClass, procedures: takenProcedures, issueDate: summonData.issueDate }} />
    });
  };

  const openClassReportsPreview = () => {
    if (filteredStudentsForStudentTab.length === 0) return alert(t('noStudentsFound'));
    setPreviewData({
      isOpen: true,
      title: `${t('studentLevelReport')} - ${stClass}`,
      landscape: false,
      content: <ClassReportsTemplate students={filteredStudentsForStudentTab} teacherInfo={teacherInfo} reportScope={studentReportScope} assessmentTools={assessmentTools} />
    });
  };

  const openIndividualReportPreview = () => {
    const student = safeStudents.find(item => item?.id === selectedStudentId);
    if (!student) return alert(t('selectStudentPlaceholder'));
    setPreviewData({
      isOpen: true,
      title: `${t('studentLevelReport')} - ${student.name}`,
      landscape: false,
      content: <ClassReportsTemplate students={[student]} teacherInfo={teacherInfo} reportScope={studentReportScope} assessmentTools={assessmentTools} />
    });
  };

  const openParentCardsPreview = () => {
    setPreviewData({
      isOpen: true,
      title: t('parentLoginCards'),
      landscape: false, 
      content: <ParentCardsWithoutQrTemplate students={students} schoolName={teacherInfo?.school} teacherName={teacherInfo?.name} selectedClass={cardsClass} />
    });
  };

  // 💉 فتح نافذة الطباعة الخاصة بالإحصائيات
 const openAnalyticsPreview = () => {
  if (analyticsData.totalStudents === 0) {
    return alert(t('analyticsNoStudentsForPrint'));
  }

  const title =
    analyticsPrintScope === 'sem1'
      ? t('firstSemesterResultsReport')
      : analyticsPrintScope === 'sem2'
        ? t('secondSemesterResultsReport')
        : t('annualResultsReport');

  setPreviewData({
    isOpen: true,
    title,
    landscape: false,
    content: (
      <AnalyticsTemplate
        data={analyticsData}
        teacherInfo={teacherInfo}
        targetClass={analyticsClass}
        targetGrade={analyticsGrade}
        reportScope={analyticsPrintScope}
      />
    )
  });
};

  const selectAllCertStudents = () => {
    if (selectedCertStudents.length === filteredStudentsForCert.length) {
      setSelectedCertStudents([]);
    } else {
      setSelectedCertStudents(filteredStudentsForCert.map(s => s.id));
    }
  };

  const toggleCertStudent = (id: string) => {
    setSelectedCertStudents(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
  };

  // 💉 محرك الإحصائيات المحدث (يدعم وضعي الشعبة الواحدة وجميع شعب المعلم + نسبة الإتقان والجدول 8)
  const analyticsData = useMemo(() => {
    const gradeClasses = getClassesForGrade(analyticsGrade);
    const gradeClassesSet = new Set(gradeClasses);

    const targetStudents = safeStudents.filter(s => {
      const studentClasses = Array.isArray(s?.classes) ? s.classes : [];
      if (analyticsClass !== 'all') {
        return studentClasses.includes(analyticsClass);
      }
      if (analyticsGrade !== 'all') {
        return studentClasses.some(c => gradeClassesSet.has(c)) || s?.grade === analyticsGrade;
      }
      return true;
    });

    const buildMasterySummary = () => {
      const allClassesMap = new Map<string, any[]>();
      safeStudents.forEach(student => {
        const clsName =
          Array.isArray(student?.classes) && student.classes.length > 0
            ? student.classes[0]
            : 'غير محدد';
        if (!allClassesMap.has(clsName)) allClassesMap.set(clsName, []);
        allClassesMap.get(clsName)!.push(student);
      });

      const scopedClassesMap = new Map<string, any[]>();
      if (analyticsGrade !== 'all') {
        allClassesMap.forEach((list, clsName) => {
          if (gradeClassesSet.has(clsName)) {
            scopedClassesMap.set(clsName, list);
          }
        });
      }

      const activeClassesMap =
        analyticsGrade !== 'all' && scopedClassesMap.size > 0
          ? scopedClassesMap
          : allClassesMap;

      const buildScopeMastery = (sem: 1 | 2 | 'final') => ({
        currentScope: computeMasteryBucket(targetStudents, sem, assessmentTools),
        allClasses: computeMasteryBucket(safeStudents, sem, assessmentTools),
        byClass: Array.from(activeClassesMap.entries())
          .sort(([a], [b]) => a.localeCompare(b, 'ar'))
          .map(([className, list]) => ({
            className,
            ...computeMasteryBucket(list, sem, assessmentTools)
          })),
        allByClass: Array.from(allClassesMap.entries())
          .sort(([a], [b]) => a.localeCompare(b, 'ar'))
          .map(([className, list]) => ({
            className,
            ...computeMasteryBucket(list, sem, assessmentTools)
          }))
      });

      return {
        threshold: FINAL_EXAM_MASTERY_THRESHOLD,
        sem1: buildScopeMastery(1),
        sem2: buildScopeMastery(2),
        final: buildScopeMastery('final')
      };
    };

    const stats: any = {
      totalStudents: targetStudents.length,
      sem1: { A: [], B: [], C: [], D: [], F: [], totalScore: 0 },
      sem2: { A: [], B: [], C: [], D: [], F: [], totalScore: 0 },
      final: {
        A: [],
        B: [],
        C: [],
        D: [],
        F: [],
        incomplete: [],
        totalScore: 0,
        completedCount: 0
      },
      topStudent: { name: '-', score: 0 },
      mastery: buildMasterySummary()
    };

    if (targetStudents.length === 0) return stats;

    const safeTools = Array.isArray(assessmentTools) ? assessmentTools : [];
    const totalPossibleScore = getGradingSettings()?.totalScore || 100;

    const getCat = (sc: number) => {
      const p = (sc / totalPossibleScore) * 100;
      if (p >= 90) return 'A';
      if (p >= 80) return 'B';
      if (p >= 65) return 'C';
      if (p >= 50) return 'D';
      return 'F';
    };

    targetStudents.forEach(student => {
      const studentClassName =
        Array.isArray(student?.classes) && student.classes.length > 0
          ? student.classes[0]
          : '';
      const sem1Grades = (student.grades || []).filter((g: any) => (g.semester || '1') === '1');
      const sem2Grades = (student.grades || []).filter((g: any) => (g.semester || '1') === '2');

      let s1Total = 0;
      let s2Total = 0;

      safeTools.forEach((tool: any) => {
        const g1 = sem1Grades.find(
          (r: any) => String(r.category || '').trim() === String(tool.name || '').trim()
        );
        if (g1) s1Total += toSafeNumericGrade(g1.score);

        const g2 = sem2Grades.find(
          (r: any) => String(r.category || '').trim() === String(tool.name || '').trim()
        );
        if (g2) s2Total += toSafeNumericGrade(g2.score);
      });

      const hasSem1Grades = sem1Grades.length > 0;
      const hasSem2Grades = sem2Grades.length > 0;

      stats.sem1[getCat(s1Total)].push({
        name: student.name,
        className: studentClassName,
        score: s1Total
      });
      stats.sem1.totalScore += s1Total;

      stats.sem2[getCat(s2Total)].push({
        name: student.name,
        className: studentClassName,
        score: s2Total
      });
      stats.sem2.totalScore += s2Total;

      /**
       * النتيجة النهائية لا تُحسب إلا عند وجود الفصلين.
       * حتى لا يظهر الطالب ضعيفًا بسبب فصل غير مرصود.
       */
      if (hasSem1Grades && hasSem2Grades) {
        const fAvg = Math.min(
          totalPossibleScore,
          Math.round((s1Total + s2Total) / 2)
        );

        stats.final[getCat(fAvg)].push({
          name: student.name,
          className: studentClassName,
          sem1: s1Total,
          sem2: s2Total,
          final: fAvg
        });

        stats.final.totalScore += fAvg;
        stats.final.completedCount += 1;

        if (fAvg > stats.topStudent.score) {
          stats.topStudent = { name: student.name, score: fAvg };
        }
      } else {
        stats.final.incomplete.push({
          name: student.name,
          className: studentClassName,
          sem1: hasSem1Grades ? s1Total : null,
          sem2: hasSem2Grades ? s2Total : null,
          final: null
        });
      }
    });

    return stats;
  }, [safeStudents, safeClasses, analyticsGrade, analyticsClass, assessmentTools]);

  const renderProgressBar = (count: number, total: number, colorClass: string, label: string) => {
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return (
          <div className="mb-3">
              <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-textPrimary">{label}</span>
                  <span className="text-textSecondary">{count} {t('studentsCountWord')} ({percentage}%)</span>
              </div>
              <div className="w-full bg-bgSoft rounded-full h-3 overflow-hidden border border-borderColor">
                  <div className={`h-full ${colorClass} transition-all duration-1000 ease-out`} style={{ width: `${percentage}%` }}></div>
              </div>
          </div>
      );
  };

  if (viewingStudent) {
    return (
      <StudentReport
        student={viewingStudent}
        onUpdateStudent={handleUpdateStudent}
        currentSemester={currentSemester}
        teacherInfo={teacherInfo}
        onBack={() => setViewingStudent(null)}
      />
    );
  }

  const tabs = [
    { id: 'student_report', label: t('studentReportTab'), icon: Icon3DStudent },
    { id: 'grades_record', label: t('gradesRecordTab'), icon: Icon3DGrades },
    { id: 'certificates', label: t('certificatesTab'), icon: Icon3DCertificate },
    { id: 'parent_cards', label: t('parentCardsTab'), icon: Icon3DParentCard }, 
    { id: 'summon', label: t('summonTab'), icon: Icon3DSummon },
    { id: 'analytics', label: t('analyticsTab'), icon: Icon3DAnalytics },
  ];

  return (
    <>
      <PrintPreviewModal
        isOpen={previewData.isOpen}
        onClose={() => setPreviewData({ ...previewData, isOpen: false })}
        title={previewData.title}
        content={previewData.content}
        landscape={previewData.landscape}
      />

      <PageLayout
        title={t('reportsCenter')}
        subtitle={t('printStatementsAndCertificates')}
        icon={<Icon3DReportCenter className="w-full h-full p-1" />}
        
        leftActions={
          <div className="w-full" style={{ WebkitAppRegion: 'no-drag' } as any}>
            <div className="md:hidden relative">
              <select
                value={activeTab}
                onChange={(event) => setActiveTab(event.target.value as any)}
                className="w-full appearance-none rounded-2xl border border-borderColor bg-bgCard px-4 py-3 pl-11 text-sm font-black text-textPrimary outline-none focus:border-primary shadow-sm"
              >
                {tabs.map(tab => <option key={tab.id} value={tab.id}>{tab.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
            </div>
            <div className="hidden md:flex gap-2 md:gap-3 overflow-x-auto no-scrollbar pb-2 px-1 w-full">
              {tabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${isActive ? 'bg-primary text-white shadow-md backdrop-blur-md' : 'bg-bgSoft text-textSecondary hover:text-textPrimary hover:bg-bgCard'}`}
                  >
                    <tab.icon className={`w-4 h-4 ${isActive ? 'opacity-100' : 'text-textSecondary opacity-80'}`} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
      >

        {/* ================= CONTENT AREA ================= */}
        <div className="rounded-[2rem] p-4 md:p-6 shadow-sm border min-h-[400px] transition-colors glass-panel border-borderColor text-textPrimary animate-in fade-in duration-500 mt-2">
          
          {activeTab === 'student_report' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b pb-4 mb-2 border-borderColor">
                <div className="p-2 rounded-xl bg-primary/20 text-primary"><Icon3DStudent className="w-5 h-5" /></div>
                <h3 className="font-black text-lg text-textPrimary">{t('comprehensiveStudentReport')}</h3>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {availableGrades.map(g => (
                    <button
                      key={g}
                      onClick={() => setStGrade(g)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${stGrade === g ? 'bg-primary text-white border-primary backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {t('gradePrefix')} {g}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select value={stClass} onChange={(e) => setStClass(e.target.value)} className="w-full p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-primary backdrop-blur-md">
                    {getClassesForGrade(stGrade).map(c => <option key={c} value={c} className="bg-bgCard text-textPrimary">{c}</option>)}
                  </select>

                  <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className="w-full p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-primary backdrop-blur-md">
                    <option value="" className="text-textSecondary bg-bgCard">{t('selectStudentPlaceholder')}</option>
                    {filteredStudentsForStudentTab.map(s => <option key={s.id} value={s.id} className="bg-bgCard text-textPrimary">{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-textSecondary mb-2">{t('reportResultType')}</label>
                  <select value={studentReportScope} onChange={(e) => setStudentReportScope(e.target.value as AcademicReportScope)} className="w-full p-4 border rounded-2xl font-black outline-none text-sm bg-bgCard border-borderColor text-textPrimary focus:border-primary">
                    <option value="sem1">{t('firstSemesterOnly')}</option>
                    <option value="sem2">{t('secondSemesterOnly')}</option>
                    <option value="final">{t('annualFinalResult')}</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 mt-4 flex-wrap">
                <button
                  onClick={openClassReportsPreview}
                  disabled={!stClass || filteredStudentsForStudentTab.length === 0}
                  className="px-5 py-3.5 rounded-xl font-black text-xs shadow-lg flex items-center gap-2 active:scale-95 transition-all flex-1 justify-center disabled:opacity-50 bg-bgSoft text-textPrimary hover:bg-bgCard border border-borderColor backdrop-blur-md"
                >
                  <Icon3DLayers className="w-4 h-4" /> {t('printEntireClass')}
                </button>

                <button
                  onClick={openIndividualReportPreview}
                  disabled={!selectedStudentId}
                  className="disabled:opacity-50 px-6 py-3.5 rounded-xl font-black text-xs shadow-lg flex items-center gap-2 active:scale-95 transition-all flex-1 justify-center bg-primary text-white hover:bg-primary/80"
                >
                  <Icon3DDocument className="w-4 h-4" /> {t('individualPreview')}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'grades_record' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b pb-4 mb-2 border-borderColor">
                <div className="p-2 rounded-xl bg-warning/20 text-warning"><Icon3DGrades className="w-5 h-5" /></div>
                <h3 className="font-black text-lg text-textPrimary">{t('gradesRecordTab')}</h3>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {availableGrades.map(g => (
                    <button
                      key={g}
                      onClick={() => { setGradesGrade(g); setGradesClass('all'); }}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${gradesGrade === g ? 'bg-warning text-white border-warning backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {t('gradePrefix')} {g}
                    </button>
                  ))}
                </div>

                <select value={gradesClass} onChange={(e) => setGradesClass(e.target.value)} className="w-full p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-warning backdrop-blur-md">
                  <option value="all" className="bg-bgCard text-textPrimary">{t('allClassesInGrade').split(' ')[0]}</option>
                  {getClassesForGrade(gradesGrade).map(c => <option key={c} value={c} className="bg-bgCard text-textPrimary">{c}</option>)}
                </select>
                <div>
                  <label className="block text-xs font-black text-textSecondary mb-2">{t('gradesRecordType')}</label>
                  <select value={gradesReportScope} onChange={(e) => setGradesReportScope(e.target.value as AcademicReportScope)} className="w-full p-4 border rounded-2xl font-black outline-none text-sm bg-bgCard border-borderColor text-textPrimary focus:border-warning">
                    <option value="sem1">{t('firstSemesterGradesOnly')}</option>
                    <option value="sem2">{t('secondSemesterGradesOnly')}</option>
                    <option value="final">{t('annualFinalResult')}</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button onClick={openGradesPreview} className="w-full text-white px-6 py-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all bg-warning hover:bg-warning/80">
                  <Icon3DPrint className="w-5 h-5" /> {t('previewAndPrintRecord')}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b mb-2 border-borderColor">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-success/20 text-success"><Icon3DCertificate className="w-5 h-5" /></div>
                  <h3 className="font-black text-lg text-textPrimary">{t('certificatesTab')}</h3>
                </div>
                <button onClick={() => setShowCertSettingsModal(true)} className="p-2 rounded-xl transition-colors bg-bgSoft text-textSecondary hover:text-textPrimary hover:bg-bgCard backdrop-blur-sm">
                  <Icon3DSettings className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {availableGrades.map(g => (
                    <button
                      key={g}
                      onClick={() => setCertGrade(g)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${certGrade === g ? 'bg-success text-white border-success backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {t('gradePrefix')} {g}
                    </button>
                  ))}
                </div>

                <select value={certClass} onChange={(e) => { setCertClass(e.target.value); setSelectedCertStudents([]); }} className="w-full p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-success backdrop-blur-md">
                  <option value="" disabled className="text-textSecondary bg-bgCard">{t('selectClassPlaceholder')}</option>
                  {getClassesForGrade(certGrade).map(c => <option key={c} value={c} className="bg-bgCard text-textPrimary">{c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between px-2">
                  <label className="text-xs font-bold text-textSecondary">{t('studentsLabel')} ({selectedCertStudents.length})</label>
                  <button onClick={selectAllCertStudents} className="text-xs font-bold transition-colors text-success hover:text-success/80">{t('selectAll')}</button>
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto p-1 custom-scrollbar">
                  {filteredStudentsForCert.map(s => (
                    <button
                      key={s.id}
                      onClick={() => toggleCertStudent(s.id)}
                      className={`p-3 rounded-xl border text-xs font-bold flex justify-between transition-all ${selectedCertStudents.includes(s.id) ? 'bg-success text-white border-success shadow-md backdrop-blur-sm' : 'bg-bgSoft border-borderColor text-textSecondary hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {s.name} {selectedCertStudents.includes(s.id) && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={openCertificatesPreview}
                  disabled={selectedCertStudents.length === 0}
                  className="w-full disabled:opacity-50 text-white px-6 py-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all bg-success hover:bg-success/80"
                >
                  <Icon3DPrint className="w-5 h-5" /> {t('previewAndPrintCertificates')}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'parent_cards' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b pb-4 mb-2 border-borderColor">
                <div className="p-2 rounded-xl bg-warning/20 text-warning"><Icon3DParentCard className="w-5 h-5" /></div>
                <h3 className="font-black text-lg text-textPrimary">{t('parentLoginCards')}</h3>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {availableGrades.map(g => (
                    <button
                      key={g}
                      onClick={() => { setCardsGrade(g); setCardsClass('all'); }}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${cardsGrade === g ? 'bg-warning text-white border-warning backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {t('gradePrefix')} {g}
                    </button>
                  ))}
                </div>

                <select value={cardsClass} onChange={(e) => setCardsClass(e.target.value)} className="w-full p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-warning backdrop-blur-md">
                  <option value="all" className="bg-bgCard text-textPrimary">{t('allClassesInGrade')}</option>
                  {getClassesForGrade(cardsGrade).map(c => <option key={c} value={c} className="bg-bgCard text-textPrimary">{c}</option>)}
                </select>
              </div>

              <div className="flex justify-end pt-4">
                <button onClick={openParentCardsPreview} className="w-full text-white px-6 py-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all bg-warning hover:bg-warning/80">
                  <Icon3DPrint className="w-5 h-5" /> {t('previewAndPrintCards')}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'summon' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b pb-4 mb-2 border-borderColor">
                <div className="p-2 rounded-xl bg-danger/20 text-danger"><Icon3DSummon className="w-5 h-5" /></div>
                <h3 className="font-black text-lg text-textPrimary">{t('summonTab')}</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <select value={summonClass} onChange={(e) => setSummonClass(e.target.value)} className="p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-danger backdrop-blur-md">
                  <option value="" disabled className="text-textSecondary bg-bgCard">{t('selectClassPlaceholder')}</option>
                  {getClassesForGrade(summonGrade).map(c => <option key={c} value={c} className="bg-bgCard text-textPrimary">{c}</option>)}
                </select>

                <select value={summonStudentId} onChange={(e) => setSummonStudentId(e.target.value)} className="p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-danger backdrop-blur-md">
                  <option value="" className="text-textSecondary bg-bgCard">{t('studentPlaceholder')}</option>
                  {availableStudentsForSummon.map(s => <option key={s.id} value={s.id} className="bg-bgCard text-textPrimary">{s.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'absence', label: t('absenceReason') },
                    { id: 'truant', label: t('truantReason') },
                    { id: 'behavior', label: t('behaviorReason') },
                    { id: 'level', label: t('levelReason') },
                    { id: 'other', label: t('otherReason') }
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSummonData({ ...summonData, reasonType: r.id })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${summonData.reasonType === r.id ? 'bg-danger text-white border-danger shadow-md backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                {summonData.reasonType === 'other' && (
                  <textarea
                    value={summonData.customReason}
                    onChange={(e) => setSummonData({ ...summonData, customReason: e.target.value })}
                    placeholder={t('writeSummonReasonHere')}
                    className="w-full p-4 border rounded-2xl font-bold mt-2 h-20 resize-none outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-danger placeholder:text-textSecondary backdrop-blur-md"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {availableProceduresList.map(p => (
                  <button
                    key={p.id}
                    onClick={() => toggleProcedure(p.id)}
                    className={`p-2 rounded-lg text-[10px] font-bold border transition-all ${takenProcedures.includes(p.id) ? 'bg-primary/20 border-primary text-primary backdrop-blur-sm' : 'bg-bgSoft border-borderColor text-textSecondary hover:bg-bgCard backdrop-blur-sm'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-textSecondary">{t('issueDateLabel')}</label>
                  <input type="date" value={summonData.issueDate} onChange={(e) => setSummonData({ ...summonData, issueDate: e.target.value })} className="w-full p-3 border rounded-xl text-xs font-bold outline-none bg-bgCard border-borderColor text-textPrimary focus:border-danger backdrop-blur-md" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-textSecondary">{t('attendanceDateLabel')}</label>
                  <input type="date" value={summonData.date} onChange={(e) => setSummonData({ ...summonData, date: e.target.value })} className="w-full p-3 border rounded-xl text-xs font-bold outline-none bg-bgCard border-borderColor text-textPrimary focus:border-danger backdrop-blur-md" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-textSecondary">{t('timeLabel')}</label>
                  <input type="time" value={summonData.time} onChange={(e) => setSummonData({ ...summonData, time: e.target.value })} className="w-full p-3 border rounded-xl text-xs font-bold outline-none bg-bgCard border-borderColor text-textPrimary focus:border-danger backdrop-blur-md" />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={openSummonPreview}
                  disabled={!summonStudentId}
                  className="w-full disabled:opacity-50 text-white px-6 py-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all bg-danger hover:bg-danger/80"
                >
                  <Icon3DEye className="w-5 h-5" /> {t('previewLetter')}
                </button>
              </div>
            </div>
          )}

          {/* 💉 التبويب الجديد: الإحصائيات (Analytics) مع شاشة التفاصيل */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex items-center gap-3 border-b pb-4 mb-2 border-borderColor">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600"><Icon3DAnalytics className="w-5 h-5" /></div>
                <h3 className="font-black text-lg text-textPrimary">{t('analyticsResultsTitle')}</h3>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => { setAnalyticsGrade('all'); setAnalyticsClass('all'); }}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border whitespace-nowrap transition-all ${analyticsGrade === 'all' ? 'bg-indigo-600 text-white border-indigo-600 backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                  >
                    جميع شعب المعلم
                  </button>
                  {availableGrades.map(g => (
                    <button
                      key={g}
                      onClick={() => { setAnalyticsGrade(g); setAnalyticsClass('all'); }}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border whitespace-nowrap transition-all ${analyticsGrade === g ? 'bg-indigo-600 text-white border-indigo-600 backdrop-blur-sm' : 'bg-bgSoft text-textSecondary border-borderColor hover:bg-bgCard backdrop-blur-sm'}`}
                    >
                      {t('gradePrefix')} {g}
                    </button>
                  ))}
                </div>

                <select value={analyticsClass} onChange={(e) => setAnalyticsClass(e.target.value)} className="w-full p-4 border rounded-2xl font-bold outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-indigo-600 backdrop-blur-md">
                  <option value="all" className="bg-bgCard text-textPrimary">
                    {analyticsGrade === 'all' ? 'جميع شعب المعلم' : `${t('allClassesInGrade')} (${analyticsGrade})`}
                  </option>
                  {getClassesForGrade(analyticsGrade).map(c => <option key={c} value={c} className="bg-bgCard text-textPrimary">{c}</option>)}
                </select>
              </div>

              {analyticsData.totalStudents > 0 ? (
                  <>
                      {/* لوحة المعلومات السريعة */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                          <div className="bg-bgSoft border border-borderColor p-4 rounded-2xl text-center">
                              <p className="text-[10px] font-bold text-textSecondary mb-1">{t('analyticsTotalStudents')}</p>
                              <p className="text-2xl font-black text-indigo-600">{analyticsData.totalStudents}</p>
                          </div>
                          <div className="bg-bgSoft border border-borderColor p-4 rounded-2xl text-center">
                              <p className="text-[10px] font-bold text-textSecondary mb-1">{t('analyticsSemester1Average')}</p>
                              <p className="text-xl font-black text-textPrimary">{Math.round(analyticsData.sem1.totalScore / analyticsData.totalStudents)}</p>
                          </div>
                          <div className="bg-bgSoft border border-borderColor p-4 rounded-2xl text-center">
                              <p className="text-[10px] font-bold text-textSecondary mb-1">{t('analyticsSemester2Average')}</p>
                              <p className="text-xl font-black text-textPrimary">{Math.round(analyticsData.sem2.totalScore / analyticsData.totalStudents)}</p>
                          </div>
                          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-center">
                              <p className="text-[10px] font-bold text-amber-700 mb-1">{t('analyticsTopStudentInGrade')}</p>
                              <p className="text-sm font-black text-amber-900 truncate">{analyticsData.topStudent.name}</p>
                          </div>
                      </div>

                      {/* لوحة نسبة انتشار الإتقان في الامتحان النهائي (الجدول 8) على مستويين */}
                      {analyticsData.mastery && (() => {
                        const masteryView = analyticsData.mastery[analyticsDetailTab] || analyticsData.mastery.final;
                        const scopeBucket = masteryView?.currentScope;
                        const allBucket = masteryView?.allClasses;
                        const classRows = masteryView?.byClass || [];
                        if (!scopeBucket || !allBucket) return null;

                        return (
                          <div className="border border-borderColor bg-bgCard p-4 md:p-5 rounded-2xl shadow-sm space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-borderColor pb-3">
                              <h4 className="font-black text-sm text-textPrimary">
                                نسبة انتشار الإتقان في الامتحان النهائي (≥ {analyticsData.mastery.threshold} درجة) — الجدول (8)
                              </h4>
                              <span className="text-[11px] font-bold text-textSecondary">
                                {analyticsDetailTab === 'sem1'
                                  ? t('firstSemesterWord')
                                  : analyticsDetailTab === 'sem2'
                                    ? t('secondSemesterWord')
                                    : t('finalResultShort')}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div
                                className="rounded-2xl p-4 border-2 flex items-center justify-between gap-3"
                                style={{
                                  backgroundColor: scopeBucket.judgment.softBgHex,
                                  borderColor: scopeBucket.judgment.borderHex
                                }}
                              >
                                <div>
                                  <p className="text-[11px] font-bold text-slate-700">
                                    {analyticsClass === 'all'
                                      ? (analyticsGrade === 'all' ? 'جميع شعب المعلم' : `جميع شعب الصف ${analyticsGrade}`)
                                      : `شعبة (${analyticsClass})`}
                                  </p>
                                  <p className="text-2xl font-black mt-0.5" style={{ color: scopeBucket.judgment.softTextHex }}>
                                    {scopeBucket.rate}%
                                  </p>
                                  <p className="text-[11px] font-bold text-slate-600">
                                    المتقنون: {scopeBucket.masteredCount} من {scopeBucket.totalStudents} طالب
                                  </p>
                                </div>
                                <div className="text-center shrink-0">
                                  <span
                                    className="inline-block px-3 py-1.5 rounded-xl text-xs font-black shadow-sm"
                                    style={{
                                      backgroundColor: scopeBucket.judgment.bgHex,
                                      color: scopeBucket.judgment.textHex
                                    }}
                                  >
                                    {scopeBucket.judgment.label}
                                  </span>
                                  <p className="text-[10px] font-black text-slate-700 mt-1">
                                    الرمز: {scopeBucket.judgment.code}
                                  </p>
                                </div>
                              </div>

                              <div
                                className="rounded-2xl p-4 border-2 flex items-center justify-between gap-3"
                                style={{
                                  backgroundColor: allBucket.judgment.softBgHex,
                                  borderColor: allBucket.judgment.borderHex
                                }}
                              >
                                <div>
                                  <p className="text-[11px] font-bold text-slate-700">
                                    المستوى الكلي (جميع شعب المعلم)
                                  </p>
                                  <p className="text-2xl font-black mt-0.5" style={{ color: allBucket.judgment.softTextHex }}>
                                    {allBucket.rate}%
                                  </p>
                                  <p className="text-[11px] font-bold text-slate-600">
                                    المتقنون: {allBucket.masteredCount} من {allBucket.totalStudents} طالب
                                  </p>
                                </div>
                                <div className="text-center shrink-0">
                                  <span
                                    className="inline-block px-3 py-1.5 rounded-xl text-xs font-black shadow-sm"
                                    style={{
                                      backgroundColor: allBucket.judgment.bgHex,
                                      color: allBucket.judgment.textHex
                                    }}
                                  >
                                    {allBucket.judgment.label}
                                  </span>
                                  <p className="text-[10px] font-black text-slate-700 mt-1">
                                    الرمز: {allBucket.judgment.code}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {classRows.length > 0 && (
                              <div className="overflow-x-auto">
                                <table className="w-full text-xs border-collapse">
                                  <thead>
                                    <tr className="bg-bgSoft text-textSecondary border-b border-borderColor">
                                      <th className="p-2 text-right font-black">الشعبة</th>
                                      <th className="p-2 text-center font-black">المتقنون / الكل</th>
                                      <th className="p-2 text-center font-black">نسبة الإتقان</th>
                                      <th className="p-2 text-center font-black">الرمز</th>
                                      <th className="p-2 text-center font-black">الحكم</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {classRows.map((row: any) => (
                                      <tr
                                        key={row.className}
                                        className={`border-b border-borderColor/60 ${analyticsClass === row.className ? 'bg-indigo-50/70 font-black' : ''}`}
                                      >
                                        <td className="p-2 font-bold text-textPrimary">{row.className}</td>
                                        <td className="p-2 text-center font-bold text-textSecondary">
                                          {row.masteredCount} / {row.totalStudents}
                                        </td>
                                        <td className="p-2 text-center font-black text-textPrimary">{row.rate}%</td>
                                        <td className="p-2 text-center font-black text-textPrimary">{row.judgment.code}</td>
                                        <td className="p-2 text-center">
                                          <span
                                            className="inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-black"
                                            style={{
                                              backgroundColor: row.judgment.bgHex,
                                              color: row.judgment.textHex
                                            }}
                                          >
                                            {row.judgment.label}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* الرسومات البيانية */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                          <div className="border border-borderColor bg-bgCard p-5 rounded-2xl shadow-sm">
                              <h4 className="font-black text-sm text-center mb-6 text-textPrimary">{t('firstSemesterResults')}</h4>
                              {GRADE_CATEGORIES.map(c => <React.Fragment key={c.key}>{renderProgressBar((Array.isArray((analyticsData.sem1 as any)[c.key]) ? (analyticsData.sem1 as any)[c.key].length : 0), analyticsData.totalStudents, c.bar, getGradeCategoryLabel(c.key, t))}</React.Fragment>)}                          </div>

                          <div className="border border-borderColor bg-bgCard p-5 rounded-2xl shadow-sm">
                              <h4 className="font-black text-sm text-center mb-6 text-textPrimary">{t('secondSemesterResults')}</h4>
                              {GRADE_CATEGORIES.map(c => <React.Fragment key={c.key}>{renderProgressBar((Array.isArray((analyticsData.sem2 as any)[c.key]) ? (analyticsData.sem2 as any)[c.key].length : 0), analyticsData.totalStudents, c.bar, getGradeCategoryLabel(c.key, t))}</React.Fragment>)}                          </div>

                          <div className="border-2 border-indigo-100 bg-indigo-50/50 p-5 rounded-2xl shadow-sm">
                              <h4 className="font-black text-sm text-center mb-6 text-indigo-900 flex items-center justify-center gap-2">
                                  <TrendingUp className="w-4 h-4" /> {t('annualFinalResult')}
                              </h4>
                               {GRADE_CATEGORIES.map(c => <React.Fragment key={c.key}>{renderProgressBar((Array.isArray((analyticsData.final as any)[c.key]) ? (analyticsData.final as any)[c.key].length : 0), analyticsData.totalStudents, c.bar, getGradeCategoryLabel(c.key, t))}</React.Fragment>)}                          </div>
                      </div>

                      {/* 💉 قسم جديد: تفاصيل الأسماء في واجهة التطبيق */}
                      <div className="mt-8 border-t border-borderColor pt-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                              <h4 className="font-black text-base text-textPrimary flex items-center gap-2"><Users className="w-5 h-5 text-indigo-600"/> {t('analyticsDetailedLists')}</h4>
                              <div className="flex bg-bgSoft p-1 rounded-xl border border-borderColor shadow-inner">
                                  <button onClick={() => setAnalyticsDetailTab('sem1')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${analyticsDetailTab === 'sem1' ? 'bg-bgCard shadow-sm text-indigo-600' : 'text-textSecondary hover:text-textPrimary'}`}>{t('firstSemesterWord')}</button>
                                  <button onClick={() => setAnalyticsDetailTab('sem2')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${analyticsDetailTab === 'sem2' ? 'bg-bgCard shadow-sm text-indigo-600' : 'text-textSecondary hover:text-textPrimary'}`}>{t('secondSemesterWord')}</button>
                                  <button onClick={() => setAnalyticsDetailTab('final')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${analyticsDetailTab === 'final' ? 'bg-bgCard shadow-sm text-indigo-600' : 'text-textSecondary hover:text-textPrimary'}`}>{t('finalResultShort')}</button>
                              </div>
                          </div>

                          {GRADE_CATEGORIES.map(cat => {
                              const rawList = (analyticsData as any)?.[analyticsDetailTab]?.[cat.key];
                              const list = Array.isArray(rawList) ? rawList : [];
                              if (!list || list.length === 0) return null;
                              return (
                                  <div key={cat.key} className="mb-4 bg-bgCard border border-borderColor rounded-2xl overflow-hidden shadow-sm">
                                      <div className={`p-3 ${cat.color.replace('bg-', 'bg-opacity-20 bg-')} flex justify-between items-center border-b border-borderColor`}>
                                          <span className={`font-black text-sm ${cat.text}`}>{t('gradeLabelPrefix')} {getGradeCategoryLabel(cat.key, t)}</span>
                                          <span className={`text-xs font-black bg-white/60 px-2 py-1 rounded-lg ${cat.text}`}>{list.length} {t('studentsCountWord')}</span>
                                      </div>
                                      <div className="p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                          {[...list].sort((a,b) => analyticsDetailTab === 'final' ? b.final - a.final : b.score - a.score).map((s, idx) => (
                                              <div key={idx} className="flex justify-between items-center bg-bgSoft p-2.5 rounded-xl border border-borderColor hover:border-indigo-300 transition-colors">
                                                  <span className="font-bold text-xs text-textPrimary truncate px-1">{s.name}</span>
                                                  <span className="text-xs font-black px-2 py-1 rounded bg-bgCard text-textPrimary shadow-sm border border-borderColor min-w-[35px] text-center">
                                                      {analyticsDetailTab === 'final' ? s.final : s.score}
                                                  </span>
                                              </div>
                                          ))}
                                      </div>
                                  </div>
                              )
                          })}
                      </div>
<div className="mt-6 border-t border-borderColor pt-5">
  <label className="block text-xs font-black text-textSecondary mb-2">
    {t('printReportType')}
  </label>

  <select
    value={analyticsPrintScope}
    onChange={(e) =>
      setAnalyticsPrintScope(e.target.value as 'sem1' | 'sem2' | 'final')
    }
    className="w-full p-4 border rounded-2xl font-black outline-none transition-colors text-sm bg-bgCard border-borderColor text-textPrimary focus:border-indigo-600"
  >
    <option value="sem1">{t('firstSemesterOnly')}</option>
    <option value="sem2">{t('secondSemesterOnly')}</option>
    <option value="final">{t('annualFinalResult')}</option>
  </select>
</div>
                      {/* زر الطباعة */}
                     <div className="flex justify-end pt-4 mt-6 border-t border-borderColor">
  <button
    onClick={openAnalyticsPreview}
    className="w-full text-white px-6 py-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all bg-indigo-600 hover:bg-indigo-700"
  >
    <Icon3DPrint className="w-5 h-5" />
    {analyticsPrintScope === 'sem1'
      ? t('printFirstSemesterReport')
      : analyticsPrintScope === 'sem2'
        ? t('printSecondSemesterReport')
        : t('printAnnualResultReport')}
  </button>
</div>
                  </>
              ) : (
                  <div className="flex flex-col items-center justify-center py-20 opacity-60">
                      <Icon3DAnalytics className="w-16 h-16 grayscale opacity-50 mb-4" />
                      <p className="text-textSecondary font-bold">{t('analyticsNoMatchingStudents')}</p>
                  </div>
              )}

            </div>
          )}

        </div>

        {/* ✅ نافذة إعدادات الشهادات */}
        <DrawerSheet isOpen={showCertSettingsModal} onClose={() => setShowCertSettingsModal(false)} dir={dir} mode="bottom">
          <div className="text-center p-6 bg-bgCard border-borderColor flex flex-col h-full w-full">
            <h3 className="font-black text-lg mb-4 text-textPrimary">{t('certificateSettingsTitle')}</h3>
            <div className="space-y-3">
              <input type="text" value={tempCertSettings.title} onChange={(e) => setTempCertSettings({ ...tempCertSettings, title: e.target.value })} className="w-full p-3 border rounded-xl font-bold outline-none transition-colors bg-bgSoft border-borderColor text-textPrimary focus:border-primary placeholder:text-textSecondary" placeholder={t('certificateTitlePlaceholder')} />
              <textarea value={tempCertSettings.bodyText} onChange={(e) => setTempCertSettings({ ...tempCertSettings, bodyText: e.target.value })} className="w-full p-3 border rounded-xl font-bold h-24 outline-none transition-colors resize-none bg-bgSoft border-borderColor text-textPrimary focus:border-primary placeholder:text-textSecondary" placeholder={t('certificateBodyPlaceholder')} />

              <div className="rounded-2xl border border-borderColor bg-bgSoft p-4 text-right">
                <h4 className="font-black text-sm text-textPrimary mb-1">{t('customCertificateBackground')}</h4>
                <p className="text-[11px] font-bold text-textSecondary mb-4">{t('customCertificateBackgroundHint')}</p>
                <label className="w-full cursor-pointer rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 px-4 py-4 flex items-center justify-center gap-2 text-primary font-black text-sm hover:bg-primary/10">
                  {isProcessingCertificateBackground ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                  {isProcessingCertificateBackground ? t('preparingCertificateBackground') : t('chooseImageOrPdf')}
                  <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="hidden" disabled={isProcessingCertificateBackground} onChange={(event) => { const file = event.target.files?.[0]; handleCertificateBackgroundUpload(file); event.currentTarget.value = ''; }} />
                </label>
                {tempCertSettings.customCertificateBackground && (
                  <div className="mt-4 space-y-3">
                    <div className="relative overflow-hidden rounded-xl border border-borderColor bg-white aspect-[297/210]">
                      <img src={tempCertSettings.customCertificateBackground} alt={t('certificateBackgroundPreview')} className="w-full h-full object-fill" />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-textSecondary">
                      <span className="truncate">{tempCertSettings.customCertificateBackgroundName || t('customCertificateBackground')}</span>
                      <button type="button" onClick={removeCertificateBackground} className="shrink-0 px-3 py-2 rounded-xl bg-danger/10 text-danger border border-danger/20 flex items-center gap-1"><Trash2 className="w-4 h-4" /> {t('mailboxDelete')}</button>
                    </div>
                    <label className="flex items-center justify-between gap-3 rounded-xl border border-borderColor bg-bgCard p-3">
                      <span className="font-black text-sm text-textPrimary">{t('useCustomCertificateBackground')}</span>
                      <input type="checkbox" checked={Boolean(tempCertSettings.useCustomCertificateBackground)} onChange={(e) => setTempCertSettings({ ...tempCertSettings, useCustomCertificateBackground: e.target.checked })} className="w-5 h-5" />
                    </label>
                  </div>
                )}
              </div>

              <button onClick={() => { setCertificateSettings(tempCertSettings); setShowCertSettingsModal(false); }} className="w-full py-3 rounded-xl font-black shadow-lg active:scale-95 transition-all bg-primary hover:bg-primary/80 text-white">{t('saveBtn')}</button>
           </div>
          </div>
        </DrawerSheet>

      </PageLayout>
    </>
  );
};

export default Reports;
