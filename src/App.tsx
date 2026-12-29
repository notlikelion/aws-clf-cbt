import { useEffect, useMemo, useState } from 'react'
import { BookOpen, Brain, CheckCircle2, ChevronLeft, ChevronRight, CircleHelp, Clock3, Cloud, GraduationCap, RotateCcw, ShieldCheck, Target, Wallet, XCircle, BookmarkCheck, ListChecks, Trash2 } from 'lucide-react'
import { questions } from './data/questions'
import type { Attempt, Domain, Question } from './types'
import type { ReactNode } from 'react'

type View = 'home' | 'quiz' | 'results' | 'wrong' | 'guide'
const STORAGE_KEY = 'clf-c02-cbt-v1'
const domainInfo: Record<Domain, { title: string; weight: string; icon: typeof Cloud; color: string }> = {
  cloud: { title: '클라우드 개념', weight: '24%', icon: Cloud, color: 'sky' },
  security: { title: '보안 및 규정 준수', weight: '30%', icon: ShieldCheck, color: 'emerald' },
  technology: { title: '클라우드 기술 및 서비스', weight: '34%', icon: Brain, color: 'violet' },
  billing: { title: '결제, 요금 및 지원', weight: '12%', icon: Wallet, color: 'amber' }
}
type Progress = { attempts: Attempt[]; bookmarked: string[] }
const loadProgress = (): Progress => {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) as Progress : { attempts: [], bookmarked: [] } }
  catch { return { attempts: [], bookmarked: [] } }
}
const same = (a: string[], b: string[]) => [...a].sort().join('|') === [...b].sort().join('|')
const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - .5)

export default function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [view, setView] = useState<View>('home')
  const [mode, setMode] = useState<'all' | Domain | 'wrong' | 'bookmarked'>('all')
  const [session, setSession] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [answers, setAnswers] = useState<Attempt[]>([])
  const [showExplanation, setShowExplanation] = useState(false)
  const [questionCount, setQuestionCount] = useState(10)
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)) }, [progress])
  const wrongIds = useMemo(() => [...new Set(progress.attempts.filter(a => !a.correct).map(a => a.questionId))], [progress])
  const wrongQuestions = questions.filter(q => wrongIds.includes(q.id))
  const current = session[index]
  const correctCount = answers.filter(a => a.correct).length
  const accuracy = progress.attempts.length ? Math.round(progress.attempts.filter(a => a.correct).length / progress.attempts.length * 100) : 0
  const startQuiz = (selectedMode: typeof mode) => {
    let pool = questions
    if (selectedMode === 'wrong') pool = wrongQuestions
    else if (selectedMode === 'bookmarked') pool = questions.filter(q => progress.bookmarked.includes(q.id))
    else if (selectedMode !== 'all') pool = questions.filter(q => q.domain === selectedMode)
    if (!pool.length) return
    setMode(selectedMode); setSession(shuffle(pool).slice(0, selectedMode === 'wrong' || selectedMode === 'bookmarked' ? pool.length : Math.min(questionCount, pool.length)))
    setIndex(0); setSelected([]); setAnswers([]); setShowExplanation(false); setView('quiz')
  }
  const submitAnswer = () => {
    if (!current || !selected.length || showExplanation) return
    const correct = same(selected, current.answer)
    const attempt: Attempt = { questionId: current.id, selected, correct, answeredAt: new Date().toISOString() }
    setAnswers(prev => [...prev, attempt])
    setProgress(prev => ({ ...prev, attempts: [...prev.attempts, attempt] }))
    setShowExplanation(true)
  }
  const nextQuestion = () => {
    if (index + 1 >= session.length) setView('results')
    else { setIndex(v => v + 1); setSelected([]); setShowExplanation(false) }
  }
  const toggleBookmark = (id: string) => setProgress(p => ({ ...p, bookmarked: p.bookmarked.includes(id) ? p.bookmarked.filter(x => x !== id) : [...p.bookmarked, id] }))
  const resetProgress = () => { if (confirm('이 브라우저에 저장된 풀이 및 오답 기록을 모두 삭제할까요?')) { setProgress({ attempts: [], bookmarked: [] }); setView('home') } }

  return <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <button onClick={() => setView('home')} className="flex items-center gap-3 text-left">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white"><GraduationCap size={22}/></span>
          <span><strong className="block text-sm tracking-tight">AWS CLF-C02</strong><span className="text-xs text-slate-500">학습형 CBT</span></span>
        </button>
        <nav className="flex items-center gap-1 text-sm">
          <button onClick={() => setView('home')} className={navClass(view === 'home')}>학습 홈</button>
          <button onClick={() => setView('wrong')} className={navClass(view === 'wrong')}>오답 노트 <span className="ml-1 rounded-full bg-rose-100 px-1.5 py-0.5 text-xs text-rose-700">{wrongIds.length}</span></button>
          <button onClick={() => setView('guide')} className={navClass(view === 'guide')}>학습 가이드</button>
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-5 py-8 md:py-12">
      {view === 'home' && <Home accuracy={accuracy} attempts={progress.attempts.length} wrongCount={wrongIds.length} bookmarked={progress.bookmarked.length} onStart={startQuiz} onGuide={() => setView('guide')} questionCount={questionCount} setQuestionCount={setQuestionCount}/>}
      {view === 'quiz' && current && <section className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between"><button onClick={() => setView('home')} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ChevronLeft size={16}/> 학습 홈</button><span className="text-sm font-semibold text-slate-500">{index + 1} / {session.length}</span></div>
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-slate-900 transition-all" style={{width: `${(index + 1) / session.length * 100}%`}}/></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-9">
          <div className="mb-5 flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{domainInfo[current.domain].title}</span><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{current.type === 'single' ? '단일 선택' : '복수 선택'}</span><span className="text-xs text-slate-400">{current.id}</span><button onClick={() => toggleBookmark(current.id)} className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-amber-50 hover:text-amber-600" title="북마크"><BookmarkCheck size={18} className={progress.bookmarked.includes(current.id) ? 'fill-amber-200 text-amber-600' : ''}/></button></div>
          <h1 className="mb-3 text-xl font-bold leading-relaxed tracking-tight md:text-2xl">{current.prompt}</h1>
          <p className="mb-6 text-sm text-slate-500">{current.type === 'single' ? '가장 적절한 답 하나를 선택하세요.' : '정답을 모두 선택하세요.'}</p>
          <div className="space-y-3">{current.options.map((option, i) => {
            const chosen = selected.includes(option.id), isAnswer = current.answer.includes(option.id)
            const state = showExplanation ? isAnswer ? 'correct' : chosen ? 'wrong' : 'idle' : chosen ? 'selected' : 'idle'
            return <button key={option.id} disabled={showExplanation} onClick={() => setSelected(prev => current.type === 'single' ? [option.id] : chosen ? prev.filter(x => x !== option.id) : [...prev, option.id])} className={optionClass(state)}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-current/15 text-xs font-bold">{String.fromCharCode(65+i)}</span><span className="flex-1 text-left text-sm leading-relaxed md:text-base">{option.text}</span>{showExplanation && isAnswer && <CheckCircle2 className="text-emerald-600"/>}{showExplanation && chosen && !isAnswer && <XCircle className="text-rose-600"/>}
            </button>
          })}</div>
          {showExplanation && <div className="mt-7 space-y-4">
            <div className={`rounded-2xl p-4 ${answers[answers.length - 1]?.correct ? 'bg-emerald-50' : 'bg-rose-50'}`}><div className="mb-1 flex items-center gap-2 font-bold">{answers.at(-1)?.correct ? <CheckCircle2 className="text-emerald-600"/> : <XCircle className="text-rose-600"/>}{answers.at(-1)?.correct ? '정답입니다!' : '아쉽지만 오답입니다.'}</div><p className="text-sm leading-relaxed text-slate-700">{current.explanation}</p></div>
            <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-5"><div className="mb-2 flex items-center gap-2 text-sm font-bold text-sky-900"><BookOpen size={17}/> 기초 개념 이해하기</div><p className="text-sm leading-7 text-slate-700">{current.concept}</p>{current.whyOthers && <p className="mt-3 border-t border-sky-100 pt-3 text-xs leading-6 text-slate-500">오답 포인트: {current.whyOthers}</p>}</div>
          </div>}
          <div className="mt-7 flex justify-end">{!showExplanation ? <button disabled={!selected.length} onClick={submitAnswer} className="primary-btn">정답 확인하기 <ChevronRight size={17}/></button> : <button onClick={nextQuestion} className="primary-btn">{index + 1 === session.length ? '결과 확인' : '다음 문제'} <ChevronRight size={17}/></button>}</div>
        </div>
      </section>}
      {view === 'results' && <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm md:p-12"><span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><Target size={32}/></span><p className="text-sm font-semibold text-slate-500">학습 세션 완료</p><h1 className="mt-2 text-3xl font-bold tracking-tight">수고하셨습니다!</h1><p className="mt-3 text-slate-500">이번 풀이 결과를 확인하고 부족한 영역을 복습해 보세요.</p><div className="my-8 grid grid-cols-3 gap-3"><Stat label="정답" value={correctCount}/><Stat label="오답" value={answers.length-correctCount}/><Stat label="정답률" value={`${Math.round(correctCount/Math.max(answers.length,1)*100)}%`}/></div><div className="flex flex-wrap justify-center gap-3"><button className="primary-btn" onClick={() => setView('wrong')}>오답 복습하기</button><button className="secondary-btn" onClick={() => setView('home')}>홈으로</button></div></section>}
      {view === 'wrong' && <section><div className="mb-8"><p className="text-sm font-semibold text-rose-600">REVIEW</p><h1 className="mt-2 text-3xl font-bold tracking-tight">오답 노트</h1><p className="mt-2 text-slate-500">틀린 문제를 다시 확인하고 해설과 기초 개념을 복습하세요.</p></div>{wrongQuestions.length ? <><div className="mb-5 flex items-center justify-between"><span className="text-sm text-slate-500">오답 문제 {wrongQuestions.length}개</span><button onClick={() => startQuiz('wrong')} className="primary-btn">오답 다시 풀기 <RotateCcw size={16}/></button></div><div className="grid gap-4">{wrongQuestions.map(q => <WrongCard key={q.id} question={q} attempts={progress.attempts.filter(a => a.questionId===q.id)} onPractice={() => {setSession([q]);setIndex(0);setSelected([]);setAnswers([]);setShowExplanation(false);setMode('wrong');setView('quiz')}}/>)}</div></> : <Empty icon={<CheckCircle2 size={28}/>} title="아직 오답이 없습니다" description="문제를 풀면 틀린 문제가 여기에 자동으로 모입니다."/>}</section>}
      {view === 'guide' && <Guide/>}
    </main>
    <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-slate-400 md:flex-row md:items-center md:justify-between"><span>AWS CLF-C02 학습형 CBT · 개인 학습용 프로젝트</span><span>학습 기록은 현재 브라우저의 localStorage에 저장됩니다.</span></div></footer>
  </div>
}

function navClass(active:boolean){return `rounded-lg px-3 py-2 text-xs font-semibold transition md:text-sm ${active?'bg-slate-100 text-slate-900':'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
function optionClass(state:string){return `flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition disabled:cursor-default ${state==='selected'?'border-slate-900 bg-slate-50 ring-1 ring-slate-900':state==='correct'?'border-emerald-300 bg-emerald-50':state==='wrong'?'border-rose-300 bg-rose-50':'border-slate-200 hover:border-slate-400 hover:bg-slate-50'}`}
function Stat({label,value}:{label:string;value:string|number}){return <div className="rounded-2xl bg-slate-50 p-4"><strong className="block text-2xl font-bold">{value}</strong><span className="mt-1 block text-xs text-slate-500">{label}</span></div>}
function Empty({icon,title,description}:{icon:ReactNode;title:string;description:string}){return <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">{icon}</span><h2 className="font-bold">{title}</h2><p className="mt-2 text-sm text-slate-500">{description}</p></div>}
function Home({accuracy,attempts,wrongCount,bookmarked,onStart,onGuide,questionCount,setQuestionCount}:{accuracy:number;attempts:number;wrongCount:number;bookmarked:number;onStart:(m:'all'|Domain|'wrong'|'bookmarked')=>void;onGuide:()=>void;questionCount:number;setQuestionCount:(n:number)=>void}){
  return <><section className="relative overflow-hidden rounded-[2rem] bg-slate-900 px-7 py-10 text-white md:px-12 md:py-14"><div className="relative z-10 max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> BEGINNER FRIENDLY · CLF-C02</span><h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight md:text-5xl">AWS 클라우드의 기초,<br/>문제를 풀며 이해하기</h1><p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 md:text-base">시험 대비와 개념 학습을 한 번에. 정답뿐 아니라 왜 맞는지, AWS 인프라가 무엇인지 차근차근 설명합니다.</p><div className="mt-8 flex flex-wrap gap-3"><button onClick={()=>onStart('all')} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100">학습 시작하기 <ChevronRight size={17}/></button><button onClick={onGuide} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"><CircleHelp size={17}/> 시험 안내</button></div></div><div className="pointer-events-none absolute -right-10 -top-16 h-80 w-80 rounded-full border-[40px] border-white/[0.04]"/><div className="pointer-events-none absolute -bottom-48 right-24 h-80 w-80 rounded-full border-[1px] border-white/10"/></section>
  <section className="my-8 grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="누적 풀이" value={attempts}/><Stat label="누적 정답률" value={`${accuracy}%`}/><Stat label="오답 문제" value={wrongCount}/><Stat label="북마크" value={bookmarked}/></section>
  <section className="mb-8"><div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold tracking-wider text-slate-400">STUDY BY DOMAIN</p><h2 className="mt-1 text-xl font-bold">시험 영역별 학습</h2></div><span className="text-xs text-slate-400">공식 시험 가이드 기준</span></div><div className="grid gap-3 sm:grid-cols-2">{(Object.entries(domainInfo) as [Domain,typeof domainInfo[Domain]][]).map(([key,d])=>{const Icon=d.icon;return <button key={key} onClick={()=>onStart(key)} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"><span className="grid h-12 w-12 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon size={22}/></span><span className="min-w-0 flex-1"><strong className="block text-sm">{d.title}</strong><span className="mt-1 block text-xs text-slate-400">출제 비중 {d.weight}</span></span><ChevronRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-slate-700" size={18}/></button>})}</div></section>
  <section className="rounded-2xl border border-slate-200 bg-white p-5 md:flex md:items-center md:justify-between"><div><h2 className="font-bold">나만의 모의 학습</h2><p className="mt-1 text-sm text-slate-500">한 번에 풀 문제 수를 선택하고 시작하세요.</p></div><div className="mt-4 flex flex-wrap items-center gap-3 md:mt-0"><select value={questionCount} onChange={e=>setQuestionCount(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-500"><option value={5}>5문제</option><option value={10}>10문제</option><option value={20}>20문제</option><option value={30}>전체 문제</option></select><button onClick={()=>onStart('all')} className="secondary-btn">전체 영역 랜덤 풀이 <ListChecks size={16}/></button><button onClick={()=>onStart('bookmarked')} className="secondary-btn">북마크 문제 <BookmarkCheck size={16}/></button></div></section>
  <div className="mt-4 flex justify-end"><button onClick={()=>onStart('wrong')} className="text-sm font-semibold text-rose-600 hover:text-rose-700">오답만 다시 풀기 <ChevronRight className="inline" size={15}/></button></div></>
}
function WrongCard({question,attempts,onPractice}:{question:Question;attempts:Attempt[];onPractice:()=>void}){return <article className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-3 flex flex-wrap items-center gap-2 text-xs"><span className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">오답 {attempts.filter(a=>!a.correct).length}회</span><span className="text-slate-400">{question.id}</span><span className="text-slate-400">{domainInfo[question.domain].title}</span></div><h3 className="font-bold leading-relaxed">{question.prompt}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{question.explanation}</p><div className="mt-3 rounded-xl bg-sky-50 p-4 text-sm leading-6 text-slate-700"><strong className="mb-1 block text-sky-900">기초 개념</strong>{question.concept}</div><button onClick={onPractice} className="mt-4 text-sm font-bold text-slate-800 hover:underline">이 문제 다시 풀기 →</button></article>}
function Guide(){return <section className="mx-auto max-w-3xl"><p className="text-xs font-bold tracking-wider text-sky-700">GETTING STARTED</p><h1 className="mt-2 text-3xl font-bold">처음 시작하는 AWS 시험 가이드</h1><p className="mt-3 leading-7 text-slate-500">AWS를 처음 접한다면 서비스 이름을 외우기보다 각 서비스가 해결하는 문제를 이해하는 것부터 시작하세요.</p><div className="mt-8 space-y-5"><GuideCard title="AWS와 클라우드란?" body="클라우드는 서버, 저장 공간, 데이터베이스, 네트워크 같은 IT 자원을 인터넷을 통해 빌려 쓰는 방식입니다. AWS는 이런 자원을 제공하는 클라우드 플랫폼입니다. 직접 서버를 구매·설치하지 않고 필요한 만큼 사용하고 비용을 지불할 수 있습니다."/><GuideCard title="인프라를 이루는 기본 요소" body="컴퓨팅(EC2)은 프로그램을 실행하는 서버, 스토리지(S3)는 파일을 보관하는 저장소, 데이터베이스(RDS)는 구조화된 데이터를 관리하는 곳, 네트워크(VPC)는 서버가 통신하는 가상 공간입니다. 이 요소들이 함께 웹 서비스를 구성합니다."/><GuideCard title="리전과 가용 영역" body="리전은 서울·도쿄처럼 AWS 데이터센터가 모여 있는 지리적 영역입니다. 가용 영역은 한 리전 안에서 독립적으로 운영되는 데이터센터 그룹입니다. 여러 가용 영역에 서비스를 나누면 한 곳에 문제가 생겨도 서비스를 계속 제공할 가능성이 높아집니다."/><GuideCard title="보안은 누가 책임질까?" body="AWS 공동 책임 모델에서 AWS는 클라우드 자체의 보안(물리적 데이터센터, 하드웨어, 기반 네트워크)을 맡고, 고객은 클라우드 안의 보안(데이터, 계정 권한, EC2 운영체제 패치, 네트워크 규칙 등)을 맡습니다. 다만 서비스 종류에 따라 고객과 AWS의 책임 범위는 달라집니다."/><GuideCard title="시험을 준비하는 방법" body="출제 비중이 높은 클라우드 기술·서비스(34%)와 보안·규정 준수(30%)를 충분히 학습하세요. 각 문제를 푼 뒤 해설과 기초 개념을 읽고, 오답 노트로 반복 복습하는 것을 권장합니다. 실제 시험은 65문항(채점 50문항, 미채점 15문항), 90분이며 합격 기준은 환산 점수 700점입니다."/><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold">공식 학습 자료</h3><ul className="mt-3 space-y-2 text-sm text-sky-700"><li><a className="hover:underline" href="https://docs.aws.amazon.com/ko_kr/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html" target="_blank" rel="noreferrer">AWS CLF-C02 시험 가이드 ↗</a></li><li><a className="hover:underline" href="https://aws.amazon.com/ko/training/learn-about/cloud-practitioner/" target="_blank" rel="noreferrer">AWS Cloud Practitioner 학습 경로 ↗</a></li></ul></div></div></section>}
function GuideCard({title,body}:{title:string;body:string}){return <article className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">{title}</h2><p className="mt-2 text-sm leading-7 text-slate-600">{body}</p></article>}