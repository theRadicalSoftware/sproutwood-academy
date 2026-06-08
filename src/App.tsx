import { useMemo, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  Award,
  BookOpen,
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  Home,
  Leaf,
  LockKeyhole,
  LogIn,
  Map,
  PawPrint,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Trash2,
  UserRound,
  UserPlus,
  UsersRound,
  Volume2,
} from 'lucide-react'
import campusArt from './assets/sproutwood-campus.png'
import kidLoginArt from './assets/kid-login-gateway.png'
import sproutwoodMapArt from './assets/sproutwood-map.png'
import avatarSelectionArt from './assets/avatar-selection-bg.png'
import avatarRaccoonArt from './assets/avatar-raccoon.png'
import avatarFoxArt from './assets/avatar-fox.png'
import avatarPigArt from './assets/avatar-pig.png'
import './App.css'

type ViewMode = 'kid' | 'parent'

type Avatar = {
  id: string
  name: string
  title: string
  color: string
  mark: string
  bio: string
  image?: string
}

type StudentProfile = {
  childId: string
}

type ParentAccount = {
  email: string
  name: string
}

type Lesson = {
  id: string
  title: string
  focus: string
  progress: number
  Icon: LucideIcon
}

type MapSpot = {
  id: string
  title: string
  description: string
  status: string
  kind: 'ready' | 'blank' | 'home'
  x: number
  y: number
  accent: string
  Icon: LucideIcon
}

type ChildLesson = {
  id: string
  title: string
  focus: string
  progress: number
  minutes: number
  status: string
  Icon: LucideIcon
}

type ChildMerit = {
  title: string
  detail: string
  Icon: LucideIcon
}

type ChildActivity = {
  id: string
  title: string
  detail: string
  time: string
  Icon: LucideIcon
}

type ParentChild = {
  id: string
  name: string
  username: string
  password: string
  avatarId: string
  avatarSelected: boolean
  level: number
  acorns: number
  streak: number
  lessonMinutes: number
  classMinutes: number
  gameMinutes: number
  lastSeen: string
  lessons: ChildLesson[]
  merits: ChildMerit[]
  activity: ChildActivity[]
}

type SharedScreenProps = {
  onViewChange: (view: ViewMode) => void
}

type KidLoginPortalProps = SharedScreenProps & {
  onLogin: (username: string, password: string) => boolean
}

type ParentLoginPortalProps = SharedScreenProps & {
  onLogin: (email: string, password: string) => boolean
}

type KidMapScreenProps = SharedScreenProps & {
  child: ParentChild
  onSignOut: () => void
}

type ParentDashboardProps = SharedScreenProps & {
  account: ParentAccount
  children: ParentChild[]
  onCreateChild: (child: ParentChild) => void
  onDeleteChild: (childId: string) => void
  onSignOut: () => void
}

type AvatarWelcomeScreenProps = SharedScreenProps & {
  child: ParentChild
  onAvatarSelect: (childId: string, avatarId: string) => void
  onSignOut: () => void
}

const demoParentAccount = {
  email: 'parent@sproutwood.test',
  password: 'forest123',
  name: 'Sproutwood Family',
}

const createdKidAccountsStorageKey = 'sproutwood.createdKidAccounts.v1'

const avatars: Avatar[] = [
  {
    id: 'raccoon',
    name: 'Rowan Raccoon',
    title: 'Clever Finder',
    color: '#6f6a5f',
    mark: 'RR',
    bio: 'A bright helper who notices tiny clues around the grove.',
    image: avatarRaccoonArt,
  },
  {
    id: 'fox',
    name: 'Fern Fox',
    title: 'Curious Explorer',
    color: '#d96f35',
    mark: 'FF',
    bio: 'A cheerful trail walker who loves trying new lessons.',
    image: avatarFoxArt,
  },
  {
    id: 'pig',
    name: 'Poppy Pig',
    title: 'Garden Builder',
    color: '#df8d98',
    mark: 'PP',
    bio: 'A warm friend who builds ideas one careful step at a time.',
    image: avatarPigArt,
  },
  {
    id: 'frog',
    name: 'Finn Frog',
    title: 'Pond Thinker',
    color: '#4f9d68',
    mark: 'FR',
    bio: 'A calm jumper who likes science, patterns, and pond puzzles.',
  },
  {
    id: 'rabbit',
    name: 'Clover Rabbit',
    title: 'Story Helper',
    color: '#6d8fcf',
    mark: 'CR',
    bio: 'A gentle reader who keeps every story path cozy and bright.',
  },
]

const lessons: Lesson[] = [
  {
    id: 'number-garden',
    title: 'Number Garden',
    focus: 'Counting and patterns',
    progress: 72,
    Icon: Leaf,
  },
  {
    id: 'story-hollow',
    title: 'Story Hollow',
    focus: 'Reading practice',
    progress: 46,
    Icon: BookOpen,
  },
  {
    id: 'maple-lab',
    title: 'Maple Lab',
    focus: 'Nature quiz',
    progress: 18,
    Icon: Star,
  },
]

const mapSpots: MapSpot[] = [
  {
    id: 'grove-gate',
    title: 'Grove Gate',
    description: 'Warm welcome path',
    status: 'Home',
    kind: 'home',
    x: 42,
    y: 82,
    accent: '#2f7c62',
    Icon: Leaf,
  },
  {
    id: 'number-garden',
    title: 'Number Garden',
    description: 'Counting and patterns',
    status: 'Ready',
    kind: 'ready',
    x: 13,
    y: 31,
    accent: '#d76f3a',
    Icon: Leaf,
  },
  {
    id: 'story-hollow',
    title: 'Story Hollow',
    description: 'Reading practice',
    status: 'Ready',
    kind: 'ready',
    x: 58,
    y: 30,
    accent: '#6d8fcf',
    Icon: BookOpen,
  },
  {
    id: 'maple-lab',
    title: 'Pond Lab',
    description: 'Nature quiz',
    status: 'Ready',
    kind: 'ready',
    x: 81,
    y: 75,
    accent: '#2e8a95',
    Icon: Star,
  },
  {
    id: 'orchard-spot',
    title: 'Blank Orchard Spot',
    description: 'Open activity space',
    status: 'Blank',
    kind: 'blank',
    x: 45,
    y: 42,
    accent: '#c99742',
    Icon: Sparkles,
  },
  {
    id: 'barn-spot',
    title: 'Blank Barn Spot',
    description: 'Open game space',
    status: 'Blank',
    kind: 'blank',
    x: 81,
    y: 36,
    accent: '#b76036',
    Icon: Sparkles,
  },
  {
    id: 'meadow-spot',
    title: 'Blank Meadow Spot',
    description: 'Open lesson space',
    status: 'Blank',
    kind: 'blank',
    x: 26,
    y: 60,
    accent: '#8a7e45',
    Icon: Sparkles,
  },
]

const parentDashboardChildren: ParentChild[] = [
  {
    id: 'fern',
    name: 'Fern',
    username: 'fern',
    password: 'sprout123',
    avatarId: 'fox',
    avatarSelected: true,
    level: 4,
    acorns: 1240,
    streak: 6,
    lessonMinutes: 84,
    classMinutes: 42,
    gameMinutes: 31,
    lastSeen: 'Today at 3:42 PM',
    lessons: [
      {
        id: 'number-garden',
        title: 'Number Garden',
        focus: 'Counting and patterns',
        progress: 72,
        minutes: 28,
        status: 'On track',
        Icon: Leaf,
      },
      {
        id: 'story-hollow',
        title: 'Story Hollow',
        focus: 'Reading practice',
        progress: 46,
        minutes: 21,
        status: 'Keep practicing',
        Icon: BookOpen,
      },
      {
        id: 'maple-lab',
        title: 'Maple Lab',
        focus: 'Nature quiz',
        progress: 18,
        minutes: 12,
        status: 'New',
        Icon: Star,
      },
    ],
    merits: [
      {
        title: 'Kind Helper',
        detail: 'Shared story clues',
        Icon: Award,
      },
      {
        title: 'Pattern Sprout',
        detail: 'Finished 8 rows',
        Icon: Trophy,
      },
    ],
    activity: [
      {
        id: 'fern-1',
        title: 'Completed Number Garden round',
        detail: 'Scored 9 of 10 on counting paths',
        time: '12 min ago',
        Icon: CircleCheck,
      },
      {
        id: 'fern-2',
        title: 'Read in Story Hollow',
        detail: 'Practiced short vowel sounds',
        time: 'Today',
        Icon: BookOpen,
      },
      {
        id: 'fern-3',
        title: 'Chose Fern Fox',
        detail: 'Avatar set as curious explorer',
        time: 'Yesterday',
        Icon: PawPrint,
      },
    ],
  },
  {
    id: 'clover',
    name: 'Clover',
    username: 'clover',
    password: 'bunny123',
    avatarId: 'rabbit',
    avatarSelected: true,
    level: 2,
    acorns: 680,
    streak: 3,
    lessonMinutes: 51,
    classMinutes: 25,
    gameMinutes: 18,
    lastSeen: 'Yesterday at 5:16 PM',
    lessons: [
      {
        id: 'number-garden',
        title: 'Number Garden',
        focus: 'Counting and patterns',
        progress: 54,
        minutes: 17,
        status: 'Growing',
        Icon: Leaf,
      },
      {
        id: 'story-hollow',
        title: 'Story Hollow',
        focus: 'Reading practice',
        progress: 66,
        minutes: 24,
        status: 'Strong',
        Icon: BookOpen,
      },
      {
        id: 'maple-lab',
        title: 'Maple Lab',
        focus: 'Nature quiz',
        progress: 11,
        minutes: 10,
        status: 'New',
        Icon: Star,
      },
    ],
    merits: [
      {
        title: 'Story Spark',
        detail: 'Read 4 passages',
        Icon: Award,
      },
      {
        title: 'Quiet Focus',
        detail: '15 minute class streak',
        Icon: Trophy,
      },
    ],
    activity: [
      {
        id: 'clover-1',
        title: 'Opened Story Hollow',
        detail: 'Worked on sentence matching',
        time: 'Yesterday',
        Icon: BookOpen,
      },
      {
        id: 'clover-2',
        title: 'Earned Story Spark',
        detail: 'New merit added to profile',
        time: 'Yesterday',
        Icon: Award,
      },
      {
        id: 'clover-3',
        title: 'Played Garden Match',
        detail: '18 minutes of learning games',
        time: '2 days ago',
        Icon: Activity,
      },
    ],
  },
]

const demoChildIds = new Set(parentDashboardChildren.map((child) => child.id))

type CreatedKidAccountRecord = Pick<
  ParentChild,
  'id' | 'name' | 'username' | 'password' | 'avatarId' | 'avatarSelected'
>

function createBlankKidAccount({
  id,
  name,
  username,
  password,
  avatarId,
  avatarSelected,
}: CreatedKidAccountRecord): ParentChild {
  return {
    id,
    name,
    username,
    password,
    avatarId,
    avatarSelected,
    level: 1,
    acorns: 0,
    streak: 0,
    lessonMinutes: 0,
    classMinutes: 0,
    gameMinutes: 0,
    lastSeen: 'Not logged in yet',
    lessons: lessons.map(({ id: lessonId, title, focus, Icon }) => ({
      id: lessonId,
      title,
      focus,
      progress: 0,
      minutes: 0,
      status: 'Ready',
      Icon,
    })),
    merits: [
      {
        title: 'First Sprout',
        detail: 'Account created',
        Icon: Leaf,
      },
    ],
    activity: [
      {
        id: `${username}-welcome`,
        title: 'Kid account created',
        detail: `${name} can now use the student portal.`,
        time: 'Just now',
        Icon: UserPlus,
      },
    ],
  }
}

function normalizeCreatedKidRecord(value: unknown): CreatedKidAccountRecord | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const record = value as Partial<CreatedKidAccountRecord>
  const name = typeof record.name === 'string' ? record.name.trim() : ''
  const username = typeof record.username === 'string' ? record.username.trim().toLowerCase() : ''
  const password = typeof record.password === 'string' ? record.password.trim() : ''
  const id = typeof record.id === 'string' ? record.id.trim() : ''
  const avatarSelected = typeof record.avatarSelected === 'boolean' ? record.avatarSelected : false
  const avatarId =
    typeof record.avatarId === 'string' && avatars.some((avatar) => avatar.id === record.avatarId)
      ? record.avatarId
      : avatars[0].id

  if (!id || !name || !username || !password) {
    return null
  }

  return {
    id,
    name,
    username,
    password,
    avatarId,
    avatarSelected,
  }
}

function loadCreatedKidAccounts() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const stored = window.localStorage.getItem(createdKidAccountsStorageKey)
    const parsed = stored ? JSON.parse(stored) : []

    if (!Array.isArray(parsed)) {
      return []
    }

    const usedUsernames = new Set(
      parentDashboardChildren.map((child) => child.username.toLowerCase()),
    )

    return parsed.reduce<ParentChild[]>((accounts, item) => {
      const normalized = normalizeCreatedKidRecord(item)

      if (!normalized || usedUsernames.has(normalized.username)) {
        return accounts
      }

      usedUsernames.add(normalized.username)
      accounts.push(createBlankKidAccount(normalized))
      return accounts
    }, [])
  } catch {
    return []
  }
}

function saveCreatedKidAccounts(children: ParentChild[]) {
  if (typeof window === 'undefined') {
    return
  }

  const createdAccounts: CreatedKidAccountRecord[] = children
    .filter((child) => !demoChildIds.has(child.id))
    .map(({ id, name, username, password, avatarId, avatarSelected }) => ({
      id,
      name,
      username,
      password,
      avatarId,
      avatarSelected,
    }))

  try {
    window.localStorage.setItem(createdKidAccountsStorageKey, JSON.stringify(createdAccounts))
  } catch {
    // The prototype still works for the active session if browser storage is unavailable.
  }
}

function isCreatedKidAccount(child: ParentChild) {
  return !demoChildIds.has(child.id)
}

function getAvatarById(avatarId: string) {
  return avatars.find((avatar) => avatar.id === avatarId) ?? avatars[0]
}

function getStudentName(username: string) {
  const cleanName = username.trim()

  if (!cleanName) {
    return 'Sprout Student'
  }

  return cleanName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`)
    .join(' ')
}

function BrandLockup() {
  return (
    <div className="brand-lockup" aria-label="Sproutwood Academy">
      <span className="brand-mark" aria-hidden="true">
        <Leaf size={24} strokeWidth={2.4} />
      </span>
      <span className="brand-name">Sproutwood Academy</span>
    </div>
  )
}

function SceneBackdrop({ kid = false }: { kid?: boolean }) {
  const imageSrc = kid ? kidLoginArt : campusArt
  const imageAlt = kid
    ? 'A glowing woodland academy gateway with friendly critters at evening.'
    : 'A woodland farm school with friendly animal students gathered outside.'

  return (
    <>
      <img
        className={kid ? 'campus-art kid-login-art' : 'campus-art'}
        src={imageSrc}
        alt={imageAlt}
      />
      <div className={kid ? 'scene-shade kid-shade' : 'scene-shade'} aria-hidden="true" />
    </>
  )
}

function KidLoginPortal({ onViewChange, onLogin }: KidLoginPortalProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('Use a kid login from Parent Grove. Demo: fern / sprout123.')

  const canSubmit = username.trim().length > 0 && password.length > 0

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canSubmit) {
      setNotice('Enter your username and password to open the school gate.')
      return
    }

    const loggedIn = onLogin(username.trim(), password)

    if (!loggedIn) {
      setNotice('That kid login is not ready yet. Ask your grown-up to create or check it.')
    }
  }

  return (
    <main className="home-screen kid-screen" aria-label="Sproutwood Academy kid login">
      <SceneBackdrop kid />

      <header className="top-bar kid-top-bar">
        <BrandLockup />

        <nav className="top-actions" aria-label="Kid login actions">
          <button
            className="utility-button"
            type="button"
            onClick={() => onViewChange('parent')}
          >
            <ShieldCheck size={18} aria-hidden="true" />
            Parent View
          </button>
          <button className="icon-button" type="button" aria-label="Sound">
            <Volume2 size={19} aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" aria-label="Settings">
            <Settings size={19} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="student-login-shell">
        <div className="login-welcome-panel">
          <div className="session-kicker login-kicker">
            <Sparkles size={18} aria-hidden="true" />
            Student Portal
          </div>
          <h1>Log in to Sproutwood</h1>
          <p className="tagline login-tagline">
            Your classroom is waiting beyond the lantern gate.
          </p>

          <div className="login-safe-notes" aria-label="Sproutwood login notes">
            <span>
              <ShieldCheck size={17} aria-hidden="true" />
              Safe student access
            </span>
            <span>
              <BookOpen size={17} aria-hidden="true" />
              Lessons and games inside
            </span>
            <span>
              <Leaf size={17} aria-hidden="true" />
              Forest school awaits
            </span>
          </div>
        </div>

        <form className="student-login-card" aria-label="Student login form" onSubmit={handleLogin}>
          <div className="login-card-header">
            <div>
              <span className="eyebrow">Kid Login</span>
              <h2>Welcome Back</h2>
            </div>
            <span className="login-badge" aria-hidden="true">
              <Leaf size={28} />
            </span>
          </div>

          <p className="login-card-copy">
            Use the username and password from your family account.
          </p>

          <label className="login-field" htmlFor="student-username">
            <span>Username</span>
            <div className="login-input-shell">
              <UserRound size={21} aria-hidden="true" />
              <input
                id="student-username"
                autoComplete="username"
                placeholder="sprout name"
                value={username}
                maxLength={32}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
          </label>

          <label className="login-field" htmlFor="student-password">
            <span>Password</span>
            <div className="login-input-shell password-input-shell">
              <LockKeyhole size={21} aria-hidden="true" />
              <input
                id="student-password"
                autoComplete="current-password"
                placeholder="secret password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                maxLength={48}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? (
                  <EyeOff size={20} aria-hidden="true" />
                ) : (
                  <Eye size={20} aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button className="login-submit-button" type="submit">
            <LogIn size={22} aria-hidden="true" />
            Log In
            <ArrowRight size={22} aria-hidden="true" />
          </button>

          <div className="login-help-actions">
            <button
              type="button"
              onClick={() => setNotice('A password reset note can be sent to your grown-up.')}
            >
              <HelpCircle size={18} aria-hidden="true" />
              Forgot Password
            </button>
            <button
              type="button"
              onClick={() => setNotice('A grown-up can request a Sproutwood student account.')}
            >
              <UserPlus size={18} aria-hidden="true" />
              Request Access
            </button>
          </div>

          <div className="login-notice" aria-live="polite">
            <Sparkles size={18} aria-hidden="true" />
            <span>{notice}</span>
          </div>
        </form>
      </section>
    </main>
  )
}

function SproutwoodMapArt() {
  return (
    <svg
      className="map-illustration"
      viewBox="0 0 1586 992"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="map-meadow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9f0b9" />
          <stop offset="56%" stopColor="#bedd8e" />
          <stop offset="100%" stopColor="#87bb74" />
        </linearGradient>
        <linearGradient id="map-forest" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#2f6e55" />
          <stop offset="100%" stopColor="#174634" />
        </linearGradient>
        <linearGradient id="map-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8fd6d6" />
          <stop offset="100%" stopColor="#4c9ab0" />
        </linearGradient>
        <linearGradient id="map-field" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d077" />
          <stop offset="100%" stopColor="#cc9341" />
        </linearGradient>
      </defs>

      <rect width="1200" height="760" rx="44" fill="url(#map-meadow)" />
      <path
        d="M0 0h334c-44 78-34 159 9 226 35 55 21 122-44 161-74 45-118 103-118 189 0 73 36 132 84 184H0Z"
        fill="url(#map-forest)"
      />
      <path
        d="M1200 0H836c60 76 60 146 15 211-42 61-22 119 50 153 70 34 115 92 107 174-7 78-58 153-123 222h315Z"
        fill="url(#map-forest)"
      />
      <path
        d="M508 0c44 52 54 103 32 153-22 51-4 98 51 125 45 22 63 61 45 106-18 44-9 82 27 113 42 36 49 88 17 142-18 31-20 70-7 121h-518c-28-71-25-135 9-191 26-43 72-69 125-86 60-20 87-58 77-113-12-65 19-111 95-139 54-20 75-58 62-114-9-39-2-78 21-117Z"
        fill="#cfe7a3"
        opacity="0.58"
      />
      <path
        d="M590 116c-10 72-26 135-93 182-79 55-109 103-76 162 40 70 28 130-43 177"
        fill="none"
        stroke="#e6c07a"
        strokeWidth="42"
        strokeLinecap="round"
      />
      <path
        d="M260 538c129-40 231-37 306 9 80 49 163 57 249 24"
        fill="none"
        stroke="#e6c07a"
        strokeWidth="40"
        strokeLinecap="round"
      />
      <path
        d="M255 538c134-41 238-37 312 9 79 49 162 57 249 24"
        fill="none"
        stroke="#f7dfaa"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path
        d="M590 116c-10 72-26 135-93 182-79 55-109 103-76 162 40 70 28 130-43 177"
        fill="none"
        stroke="#f7dfaa"
        strokeWidth="22"
        strokeLinecap="round"
      />

      <ellipse cx="905" cy="596" rx="180" ry="96" fill="url(#map-water)" />
      <ellipse cx="867" cy="564" rx="78" ry="28" fill="#bde9df" opacity="0.64" />
      <path
        d="M758 628c65 18 172 16 271-25"
        fill="none"
        stroke="#d9f5ee"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.7"
      />

      <g fill="url(#map-field)" stroke="#b06f33" strokeWidth="5">
        <path d="M172 258 336 219l77 107-172 49Z" />
        <path d="M162 394 331 350l72 99-178 55Z" fill="#e9bd69" />
      </g>
      <g stroke="#fff3c0" strokeWidth="9" strokeLinecap="round" opacity="0.74">
        <path d="M214 272 277 357" />
        <path d="M276 245 344 332" />
        <path d="M207 410 274 491" />
        <path d="M274 383 343 462" />
      </g>

      <g>
        <rect x="533" y="207" width="142" height="104" rx="20" fill="#cc7d48" />
        <path d="M510 221 604 137l94 84Z" fill="#8e5a38" />
        <rect x="577" y="244" width="54" height="67" rx="10" fill="#f9d578" />
        <circle cx="604" cy="279" r="8" fill="#7b5134" />
        <rect x="646" y="251" width="22" height="31" rx="6" fill="#f9d578" />
        <rect x="540" y="251" width="22" height="31" rx="6" fill="#f9d578" />
      </g>

      <g>
        <rect x="176" y="516" width="116" height="84" rx="17" fill="#b85f3e" />
        <path d="M158 530 234 463l77 67Z" fill="#7d4c36" />
        <rect x="216" y="554" width="36" height="46" rx="8" fill="#f3c069" />
      </g>

      <g fill="#f6c456" opacity="0.92">
        <circle cx="430" cy="173" r="20" />
        <circle cx="469" cy="154" r="17" />
        <circle cx="381" cy="151" r="15" />
        <circle cx="478" cy="201" r="14" />
      </g>
      <g fill="#d96f5a">
        <circle cx="423" cy="170" r="6" />
        <circle cx="470" cy="151" r="6" />
        <circle cx="383" cy="150" r="5" />
        <circle cx="480" cy="201" r="5" />
      </g>

      {[
        [64, 95],
        [132, 76],
        [222, 94],
        [85, 198],
        [289, 123],
        [1012, 95],
        [1092, 80],
        [1146, 168],
        [988, 211],
        [1090, 311],
        [81, 646],
        [122, 594],
        [1113, 642],
        [1030, 696],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy + 24} r="24" fill="#2a5f45" opacity="0.35" />
          <path d={`M${cx} ${cy - 40}  ${cx - 42} ${cy + 38}  ${cx + 42} ${cy + 38}Z`} fill="#245942" />
          <path d={`M${cx} ${cy - 8}  ${cx - 33} ${cy + 50}  ${cx + 33} ${cy + 50}Z`} fill="#2e704e" />
          <rect x={cx - 7} y={cy + 32} width="14" height="32" rx="4" fill="#7c5737" />
        </g>
      ))}

      <g fill="#fff5cd" opacity="0.95">
        <circle cx="594" cy="548" r="30" />
        <circle cx="697" cy="443" r="30" />
        <circle cx="476" cy="202" r="28" />
        <circle cx="704" cy="577" r="28" />
        <circle cx="344" cy="547" r="27" />
        <circle cx="903" cy="350" r="27" />
      </g>
      <image
        href={sproutwoodMapArt}
        x="0"
        y="0"
        width="1586"
        height="992"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  )
}

function SproutwoodWorldMap({
  activeSpot,
  onSpotSelect,
  avatar,
}: {
  activeSpot: MapSpot
  onSpotSelect: (spotId: string) => void
  avatar: Avatar
}) {
  return (
    <div
      className="sproutwood-world-map"
      style={
        {
          '--avatar-x': `${activeSpot.x}%`,
          '--avatar-y': `${activeSpot.y}%`,
          '--avatar-color': avatar.color,
        } as CSSProperties
      }
    >
      <SproutwoodMapArt />

      <div className="map-spot-layer" aria-label="Sproutwood map locations">
        {mapSpots.map(({ Icon, ...spot }) => (
          <button
            key={spot.id}
            className="map-spot"
            type="button"
            data-kind={spot.kind}
            aria-label={`${spot.title}. ${spot.status}. ${spot.description}.`}
            aria-pressed={activeSpot.id === spot.id}
            onClick={() => onSpotSelect(spot.id)}
            style={
              {
                '--spot-x': `${spot.x}%`,
                '--spot-y': `${spot.y}%`,
                '--spot-color': spot.accent,
              } as CSSProperties
            }
          >
            <Icon size={22} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="map-avatar" aria-label={`${avatar.name} is at ${activeSpot.title}.`}>
        <span className="map-avatar-body" aria-hidden="true">
          <PawPrint size={30} />
        </span>
        <span className="map-avatar-name">{avatar.name.split(' ')[0]}</span>
      </div>
    </div>
  )
}

function KidMapScreen({ child, onViewChange, onSignOut }: KidMapScreenProps) {
  const [activeSpotId, setActiveSpotId] = useState(mapSpots[0].id)

  const avatar = useMemo(
    () => avatars.find((candidate) => candidate.id === child.avatarId) ?? avatars[0],
    [child.avatarId],
  )

  const activeSpot = useMemo(
    () => mapSpots.find((spot) => spot.id === activeSpotId) ?? mapSpots[0],
    [activeSpotId],
  )

  const displayName = child.name || getStudentName(child.username)
  const levelProgress = Math.min(100, Math.round((child.acorns / 300) * 100))
  const gardenLesson = child.lessons.find((lesson) => lesson.id === 'number-garden') ?? child.lessons[0]
  const ActiveSpotIcon = activeSpot.Icon

  return (
    <main className="map-screen" aria-label="Sproutwood Academy student map">
      <header className="top-bar map-top-bar">
        <BrandLockup />

        <nav className="top-actions" aria-label="Map actions">
          <button className="utility-button" type="button" onClick={onSignOut}>
            <Home size={18} aria-hidden="true" />
            Log Out
          </button>
          <button
            className="utility-button"
            type="button"
            onClick={() => onViewChange('parent')}
          >
            <ShieldCheck size={18} aria-hidden="true" />
            Parent View
          </button>
          <button className="icon-button" type="button" aria-label="Sound">
            <Volume2 size={19} aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" aria-label="Settings">
            <Settings size={19} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="kid-map-shell">
        <aside className="student-profile-pane" aria-label="Student profile">
          <div className="profile-identity">
            <span
              className="profile-avatar-token"
              style={{ '--avatar-color': avatar.color } as CSSProperties}
              aria-hidden="true"
            >
              <PawPrint size={30} />
            </span>
            <div>
              <span className="eyebrow">Explorer</span>
              <h2>{displayName}</h2>
              <p>{avatar.name}</p>
            </div>
          </div>

          <div className="profile-level-row">
            <span>
              <Trophy size={17} aria-hidden="true" />
              Level {child.level}
            </span>
            <strong>{child.acorns} acorns</strong>
          </div>
          <div className="profile-progress-track" aria-label="Level progress">
            <span style={{ width: `${levelProgress}%` }} />
          </div>

          <div className="profile-stat-grid">
            <span>
              <strong>{child.streak}</strong>
              day streak
            </span>
            <span>
              <strong>{child.merits.length}</strong>
              badges
            </span>
            <span>
              <strong>{gardenLesson.progress}%</strong>
              garden
            </span>
          </div>

          <section className="profile-destination" aria-label="Current map spot">
            <span className="destination-icon" style={{ '--spot-color': activeSpot.accent } as CSSProperties}>
              <ActiveSpotIcon size={22} aria-hidden="true" />
            </span>
            <div>
              <span className="eyebrow">{activeSpot.status}</span>
              <h3>{activeSpot.title}</h3>
              <p>{activeSpot.description}</p>
            </div>
          </section>

          <section className="profile-trails" aria-label="Today trails">
            <div className="profile-section-heading">
              <BookOpen size={18} aria-hidden="true" />
              Today
            </div>
            {child.lessons.map(({ id, title, progress, Icon }) => (
              <button
                key={id}
                className="profile-trail-button"
                type="button"
                onClick={() => {
                  const matchingSpot = mapSpots.find((spot) => spot.id === id)

                  if (matchingSpot) {
                    setActiveSpotId(matchingSpot.id)
                  }
                }}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{title}</span>
                <strong>{progress}%</strong>
              </button>
            ))}
          </section>
        </aside>

        <section className="map-stage" aria-label="Farm and forest campus map">
          <div className="map-stage-header">
            <div>
              <div className="session-kicker map-kicker">
                <Map size={18} aria-hidden="true" />
                Campus Map
              </div>
              <h1>Forest Farm Map</h1>
            </div>

            <div className="map-legend" aria-label="Map legend">
              <span>
                <CircleCheck size={16} aria-hidden="true" />
                Ready
              </span>
              <span>
                <Sparkles size={16} aria-hidden="true" />
                Blank Spots
              </span>
            </div>
          </div>

          <SproutwoodWorldMap
            activeSpot={activeSpot}
            onSpotSelect={setActiveSpotId}
            avatar={avatar}
          />
        </section>
      </section>
    </main>
  )
}

function AvatarWelcomeScreen({
  child,
  onAvatarSelect,
  onViewChange,
  onSignOut,
}: AvatarWelcomeScreenProps) {
  const startingIndex = Math.max(
    0,
    avatars.findIndex((avatar) => avatar.id === child.avatarId),
  )
  const [selectedIndex, setSelectedIndex] = useState(startingIndex)
  const selectedAvatar = avatars[selectedIndex]

  function shiftAvatar(direction: -1 | 1) {
    setSelectedIndex((current) => (current + direction + avatars.length) % avatars.length)
  }

  return (
    <main className="avatar-selection-screen" aria-label="Choose a Sproutwood character">
      <img
        className="avatar-selection-art"
        src={avatarSelectionArt}
        alt="A cozy forest classroom character nook at Sproutwood Academy."
      />
      <div className="avatar-selection-shade" aria-hidden="true" />

      <header className="top-bar avatar-selection-top-bar">
        <BrandLockup />

        <nav className="top-actions" aria-label="Avatar selection actions">
          <button className="utility-button" type="button" onClick={onSignOut}>
            <Home size={18} aria-hidden="true" />
            Log Out
          </button>
          <button
            className="utility-button"
            type="button"
            onClick={() => onViewChange('parent')}
          >
            <ShieldCheck size={18} aria-hidden="true" />
            Parent View
          </button>
          <button className="icon-button" type="button" aria-label="Sound">
            <Volume2 size={19} aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" aria-label="Settings">
            <Settings size={19} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="avatar-selection-shell">
        <div className="avatar-welcome-copy">
          <div className="session-kicker avatar-kicker">
            <Sparkles size={18} aria-hidden="true" />
            First Day
          </div>
          <h1>Welcome, {child.name}</h1>
          <p className="tagline avatar-selection-tagline">
            A new desk is ready in the grove. Pick the friend who will walk with you
            into lessons, games, and little forest discoveries.
          </p>
        </div>

        <section className="avatar-picker-card" aria-label="Character picker">
          <div className="avatar-picker-heading">
            <div>
              <span className="eyebrow">Choose a Critter</span>
              <h2>{selectedAvatar.name}</h2>
              <p>{selectedAvatar.title}</p>
            </div>
            {selectedAvatar.image ? (
              <img
                className="avatar-mini-image"
                src={selectedAvatar.image}
                alt=""
                aria-hidden="true"
              />
            ) : (
              <span
                className="avatar-mini-badge"
                style={{ '--avatar-color': selectedAvatar.color } as CSSProperties}
                aria-hidden="true"
              >
                {selectedAvatar.mark}
              </span>
            )}
          </div>

          <div className="avatar-carousel">
            <button
              className="avatar-cycle-button"
              type="button"
              aria-label="Previous character"
              onClick={() => shiftAvatar(-1)}
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>

            <div
              className="avatar-showcase"
              style={{ '--avatar-color': selectedAvatar.color } as CSSProperties}
            >
              {selectedAvatar.image ? (
                <img
                  className="avatar-character-image"
                  src={selectedAvatar.image}
                  alt=""
                  aria-hidden="true"
                />
              ) : (
                <span className="avatar-character-badge" aria-hidden="true">
                  <span>{selectedAvatar.mark}</span>
                  <PawPrint size={42} />
                </span>
              )}
              <strong>{selectedAvatar.name}</strong>
              <p>{selectedAvatar.bio}</p>
            </div>

            <button
              className="avatar-cycle-button"
              type="button"
              aria-label="Next character"
              onClick={() => shiftAvatar(1)}
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          </div>

          <div className="avatar-choice-list" aria-label="Available characters">
            {avatars.map((avatar, index) => (
              <button
                key={avatar.id}
                className="avatar-choice-card"
                type="button"
                aria-pressed={selectedAvatar.id === avatar.id}
                onClick={() => setSelectedIndex(index)}
                style={{ '--avatar-color': avatar.color } as CSSProperties}
              >
                {avatar.image ? (
                  <img className="avatar-choice-image" src={avatar.image} alt="" aria-hidden="true" />
                ) : (
                  <span aria-hidden="true">{avatar.mark}</span>
                )}
                <strong>{avatar.name}</strong>
                <small>{avatar.title}</small>
              </button>
            ))}
          </div>

          <button
            className="avatar-confirm-button"
            type="button"
            onClick={() => onAvatarSelect(child.id, selectedAvatar.id)}
          >
            <Sparkles size={20} aria-hidden="true" />
            Start as {selectedAvatar.name.split(' ')[0]}
            <ArrowRight size={21} aria-hidden="true" />
          </button>
        </section>
      </section>
    </main>
  )
}

function ParentLoginPortal({ onViewChange, onLogin }: ParentLoginPortalProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState(
    `Demo parent: ${demoParentAccount.email} / ${demoParentAccount.password}`,
  )

  const canSubmit = email.trim().length > 0 && password.length > 0

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canSubmit) {
      setNotice('Enter your family email and password to open Parent Grove.')
      return
    }

    const loggedIn = onLogin(email.trim(), password)

    if (!loggedIn) {
      setNotice(`Use ${demoParentAccount.email} with password ${demoParentAccount.password}.`)
    }
  }

  return (
    <main className="home-screen parent-login-screen" aria-label="Sproutwood Academy parent login">
      <SceneBackdrop />

      <header className="top-bar parent-login-top-bar">
        <BrandLockup />

        <nav className="top-actions" aria-label="Parent login actions">
          <button
            className="utility-button"
            type="button"
            onClick={() => onViewChange('kid')}
          >
            <Home size={18} aria-hidden="true" />
            Kid Login
          </button>
          <button className="icon-button" type="button" aria-label="Sound">
            <Volume2 size={19} aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" aria-label="Settings">
            <Settings size={19} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="student-login-shell parent-login-shell">
        <div className="login-welcome-panel parent-login-welcome">
          <div className="session-kicker parent-login-kicker">
            <ShieldCheck size={18} aria-hidden="true" />
            Family Portal
          </div>
          <h1>Parent Login</h1>
          <p className="tagline parent-login-tagline">
            A calm place to follow forest-school progress.
          </p>

          <div className="login-safe-notes parent-safe-notes" aria-label="Sproutwood parent notes">
            <span>
              <CircleCheck size={17} aria-hidden="true" />
              Progress snapshots
            </span>
            <span>
              <ShieldCheck size={17} aria-hidden="true" />
              Family controls
            </span>
            <span>
              <BookOpen size={17} aria-hidden="true" />
              Class updates
            </span>
          </div>
        </div>

        <form className="student-login-card parent-login-card" aria-label="Parent login form" onSubmit={handleLogin}>
          <div className="login-card-header">
            <div>
              <span className="eyebrow">Parent Login</span>
              <h2>Welcome Back</h2>
            </div>
            <span className="login-badge parent-login-badge" aria-hidden="true">
              <ShieldCheck size={28} />
            </span>
          </div>

          <p className="login-card-copy">
            Sign in with the email on your family account.
          </p>

          <label className="login-field" htmlFor="parent-email">
            <span>Family Email</span>
            <div className="login-input-shell">
              <UserRound size={21} aria-hidden="true" />
              <input
                id="parent-email"
                autoComplete="email"
                inputMode="email"
                placeholder="grownup@example.com"
                type="email"
                value={email}
                maxLength={80}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </label>

          <label className="login-field" htmlFor="parent-password">
            <span>Password</span>
            <div className="login-input-shell password-input-shell">
              <LockKeyhole size={21} aria-hidden="true" />
              <input
                id="parent-password"
                autoComplete="current-password"
                placeholder="family password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                maxLength={80}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? (
                  <EyeOff size={20} aria-hidden="true" />
                ) : (
                  <Eye size={20} aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button className="login-submit-button parent-submit-button" type="submit">
            <LogIn size={22} aria-hidden="true" />
            Log In
            <ArrowRight size={22} aria-hidden="true" />
          </button>

          <div className="login-help-actions">
            <button
              type="button"
              onClick={() => setNotice('A password reset note can be sent to your email.')}
            >
              <HelpCircle size={18} aria-hidden="true" />
              Forgot Password
            </button>
            <button
              type="button"
              onClick={() => setNotice('A Sproutwood guide can help set up family access.')}
            >
              <UserPlus size={18} aria-hidden="true" />
              Request Access
            </button>
          </div>

          <div className="login-notice parent-login-notice" aria-live="polite">
            <Sparkles size={18} aria-hidden="true" />
            <span>{notice}</span>
          </div>
        </form>
      </section>
    </main>
  )
}

function ParentDashboard({
  account,
  children,
  onCreateChild,
  onDeleteChild,
  onViewChange,
  onSignOut,
}: ParentDashboardProps) {
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id ?? parentDashboardChildren[0].id)
  const [childName, setChildName] = useState('Willow')
  const [childUsername, setChildUsername] = useState('willow')
  const [childPassword, setChildPassword] = useState('leaf123')
  const [dashboardNotice, setDashboardNotice] = useState(
    'Create a kid login here, then use it at the student portal.',
  )

  const selectedChild = useMemo(
    () => children.find((child) => child.id === selectedChildId) ?? children[0] ?? parentDashboardChildren[0],
    [children, selectedChildId],
  )

  const selectedAvatar = getAvatarById(selectedChild.avatarId)

  const dashboardTotals = useMemo(
    () =>
      children.reduce(
        (totals, child) => ({
          lessonMinutes: totals.lessonMinutes + child.lessonMinutes,
          classMinutes: totals.classMinutes + child.classMinutes,
          gameMinutes: totals.gameMinutes + child.gameMinutes,
          merits: totals.merits + child.merits.length,
        }),
        {
          lessonMinutes: 0,
          classMinutes: 0,
          gameMinutes: 0,
          merits: 0,
        },
      ),
    [children],
  )

  function handleCreateChild(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanName = childName.trim()
    const cleanUsername = childUsername.trim().toLowerCase()
    const cleanPassword = childPassword.trim()

    if (!cleanName || !cleanUsername || !cleanPassword) {
      setDashboardNotice('Add a name, username, and starter password.')
      return
    }

    if (children.some((child) => child.username.toLowerCase() === cleanUsername)) {
      setDashboardNotice(`${cleanUsername} is already a kid login.`)
      return
    }

    const newChild = createBlankKidAccount({
      id: `${cleanUsername}-${Date.now()}`,
      name: cleanName,
      username: cleanUsername,
      password: cleanPassword,
      avatarId: avatars[0].id,
      avatarSelected: false,
    })

    onCreateChild(newChild)
    setSelectedChildId(newChild.id)
    setDashboardNotice(`${cleanName} can log in with ${cleanUsername} / ${cleanPassword} and choose an avatar.`)
    setChildName('')
    setChildUsername('')
    setChildPassword('')
  }

  function handleDeleteChild(child: ParentChild) {
    if (!isCreatedKidAccount(child)) {
      setDashboardNotice('Demo kid accounts stay in Parent Grove for testing.')
      return
    }

    const fallbackChild = children.find((candidate) => candidate.id !== child.id) ?? parentDashboardChildren[0]

    onDeleteChild(child.id)
    setSelectedChildId(fallbackChild.id)
    setDashboardNotice(`${child.name}'s kid login was deleted.`)
  }

  return (
    <main className="parent-dashboard-screen" aria-label="Sproutwood Academy parent dashboard">
      <header className="top-bar parent-dashboard-top-bar">
        <BrandLockup />

        <nav className="top-actions" aria-label="Parent dashboard actions">
          <button
            className="utility-button"
            type="button"
            onClick={() => onViewChange('kid')}
          >
            <Home size={18} aria-hidden="true" />
            Kid Login
          </button>
          <button className="utility-button" type="button" onClick={onSignOut}>
            <ShieldCheck size={18} aria-hidden="true" />
            Log Out
          </button>
          <button className="icon-button" type="button" aria-label="Sound">
            <Volume2 size={19} aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" aria-label="Settings">
            <Settings size={19} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <section className="parent-dashboard-shell">
        <div className="parent-dashboard-hero">
          <div>
            <div className="session-kicker dashboard-kicker">
              <ShieldCheck size={18} aria-hidden="true" />
              Parent Grove
            </div>
            <h1>Family Dashboard</h1>
            <p className="tagline dashboard-tagline">
              Welcome, {account.name}. Keep every learner growing from one quiet place.
            </p>
          </div>

          <div className="parent-summary-grid" aria-label="Family summary">
            <span>
              <UsersRound size={20} aria-hidden="true" />
              <strong>{children.length}</strong>
              <small>kids</small>
            </span>
            <span>
              <Clock size={20} aria-hidden="true" />
              <strong>{dashboardTotals.lessonMinutes}m</strong>
              <small>lessons</small>
            </span>
            <span>
              <Award size={20} aria-hidden="true" />
              <strong>{dashboardTotals.merits}</strong>
              <small>merits</small>
            </span>
          </div>
        </div>

        <div className="parent-dashboard-grid">
          <section className="dashboard-panel child-roster-panel" aria-label="Kid accounts">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">Kids</span>
                <h2>Accounts</h2>
              </div>
              <span className="dashboard-pill">{children.length} active</span>
            </div>

            <div className="child-roster-list">
              {children.map((child) => {
                const avatar = getAvatarById(child.avatarId)
                const canDeleteChild = isCreatedKidAccount(child)

                return (
                  <div
                    key={child.id}
                    className={canDeleteChild ? 'child-roster-row can-delete' : 'child-roster-row'}
                  >
                    <button
                      className="child-roster-button"
                      type="button"
                      aria-pressed={selectedChild.id === child.id}
                      onClick={() => setSelectedChildId(child.id)}
                      style={{ '--avatar-color': avatar.color } as CSSProperties}
                    >
                      <span className="child-roster-avatar" aria-hidden="true">
                        <PawPrint size={21} />
                      </span>
                      <span>
                        <strong>{child.name}</strong>
                        <small>{child.avatarSelected ? avatar.name : 'Avatar pick waiting'}</small>
                      </span>
                      <em>Lv {child.level}</em>
                    </button>

                    {canDeleteChild ? (
                      <button
                        className="child-delete-button"
                        type="button"
                        aria-label={`Delete ${child.name}'s kid login`}
                        onClick={() => handleDeleteChild(child)}
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </section>

          <form className="dashboard-panel create-child-panel" aria-label="Create kid account" onSubmit={handleCreateChild}>
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">Create</span>
                <h2>Kid Login</h2>
              </div>
              <span className="dashboard-icon-chip" aria-hidden="true">
                <UserPlus size={19} />
              </span>
            </div>

            <label className="dashboard-field" htmlFor="new-child-name">
              <span>Child Name</span>
              <input
                id="new-child-name"
                value={childName}
                maxLength={28}
                placeholder="Willow"
                onChange={(event) => setChildName(event.target.value)}
              />
            </label>

            <label className="dashboard-field" htmlFor="new-child-username">
              <span>Kid Username</span>
              <input
                id="new-child-username"
                value={childUsername}
                maxLength={24}
                placeholder="willow"
                onChange={(event) => setChildUsername(event.target.value)}
              />
            </label>

            <label className="dashboard-field" htmlFor="new-child-password">
              <span>Starter Password</span>
              <input
                id="new-child-password"
                value={childPassword}
                maxLength={24}
                placeholder="leaf123"
                onChange={(event) => setChildPassword(event.target.value)}
              />
            </label>

            <div className="create-avatar-note">
              <PawPrint size={18} aria-hidden="true" />
              <span>Character pick opens on the kid's first login.</span>
            </div>

            <button className="create-child-submit" type="submit">
              <Plus size={19} aria-hidden="true" />
              Create Account
            </button>

            <div className="dashboard-notice" aria-live="polite">
              <Sparkles size={17} aria-hidden="true" />
              <span>{dashboardNotice}</span>
            </div>
          </form>

          <section className="dashboard-panel child-overview-panel" aria-label="Selected kid overview">
            <div className="selected-child-header">
              <span
                className="selected-child-avatar"
                style={{ '--avatar-color': selectedAvatar.color } as CSSProperties}
                aria-hidden="true"
              >
                <PawPrint size={36} />
              </span>
              <div>
                <span className="eyebrow">Watching</span>
                <h2>{selectedChild.name}</h2>
                <p>
                  {selectedChild.avatarSelected
                    ? `${selectedAvatar.name} - ${selectedAvatar.title}`
                    : 'Avatar pick waiting for first login'}
                </p>
              </div>
            </div>

            <div className="selected-child-stats">
              <span>
                <Trophy size={18} aria-hidden="true" />
                <strong>Level {selectedChild.level}</strong>
                <small>{selectedChild.acorns} acorns</small>
              </span>
              <span>
                <Activity size={18} aria-hidden="true" />
                <strong>{selectedChild.streak} day streak</strong>
                <small>{selectedChild.lastSeen}</small>
              </span>
              <span>
                <UserRound size={18} aria-hidden="true" />
                <strong>{selectedChild.username}</strong>
                <small>{selectedChild.password}</small>
              </span>
            </div>
          </section>

          <section className="dashboard-panel lesson-monitor-panel" aria-label="Lesson progress">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">Monitor</span>
                <h2>Lessons</h2>
              </div>
              <span className="dashboard-icon-chip" aria-hidden="true">
                <BarChart3 size={19} />
              </span>
            </div>

            <div className="parent-lesson-list">
              {selectedChild.lessons.map(({ id, title, focus, progress, minutes, status, Icon }) => (
                <div className="parent-lesson-row" key={id}>
                  <span className="parent-lesson-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <span className="parent-lesson-copy">
                    <strong>{title}</strong>
                    <small>{focus}</small>
                    <span className="progress-track" aria-hidden="true">
                      <span style={{ width: `${progress}%` }} />
                    </span>
                  </span>
                  <span className="parent-lesson-meta">
                    <strong>{progress}%</strong>
                    <small>{minutes}m</small>
                    <em>{status}</em>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-panel time-panel" aria-label="Time spent">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">Time</span>
                <h2>This Week</h2>
              </div>
              <span className="dashboard-icon-chip" aria-hidden="true">
                <Clock size={19} />
              </span>
            </div>

            <div className="time-stack">
              <span>
                <strong>Lessons</strong>
                <em>{selectedChild.lessonMinutes}m</em>
                <i style={{ width: `${Math.min(selectedChild.lessonMinutes, 100)}%` }} />
              </span>
              <span>
                <strong>Classes</strong>
                <em>{selectedChild.classMinutes}m</em>
                <i style={{ width: `${Math.min(selectedChild.classMinutes * 1.4, 100)}%` }} />
              </span>
              <span>
                <strong>Games</strong>
                <em>{selectedChild.gameMinutes}m</em>
                <i style={{ width: `${Math.min(selectedChild.gameMinutes * 2, 100)}%` }} />
              </span>
            </div>
          </section>

          <section className="dashboard-panel merits-panel" aria-label="Merits">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">Merits</span>
                <h2>Badges</h2>
              </div>
              <span className="dashboard-icon-chip" aria-hidden="true">
                <Award size={19} />
              </span>
            </div>

            <div className="merit-list">
              {selectedChild.merits.map(({ title, detail, Icon }) => (
                <span className="merit-item" key={`${selectedChild.id}-${title}`}>
                  <Icon size={19} aria-hidden="true" />
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </span>
              ))}
            </div>
          </section>

          <section className="dashboard-panel activity-panel" aria-label="Recent activity">
            <div className="dashboard-panel-heading">
              <div>
                <span className="eyebrow">Recent</span>
                <h2>Activity</h2>
              </div>
              <span className="dashboard-icon-chip" aria-hidden="true">
                <Activity size={19} />
              </span>
            </div>

            <div className="activity-list">
              {selectedChild.activity.map(({ id, title, detail, time, Icon }) => (
                <article className="activity-item" key={id}>
                  <span aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <p>{detail}</p>
                  </div>
                  <time>{time}</time>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

function App() {
  const [view, setView] = useState<ViewMode>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('view') === 'parent' ? 'parent' : 'kid'
  })
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null)
  const [parentAccount, setParentAccount] = useState<ParentAccount | null>(null)
  const [children, setChildren] = useState<ParentChild[]>(() => [
    ...loadCreatedKidAccounts(),
    ...parentDashboardChildren,
  ])

  function handleViewChange(nextView: ViewMode) {
    const url = new URL(window.location.href)

    if (nextView === 'parent') {
      url.searchParams.set('view', 'parent')
    } else {
      url.searchParams.delete('view')
    }

    window.history.replaceState(null, '', url)
    setView(nextView)
  }

  function handleKidLogin(username: string, password: string) {
    const cleanUsername = username.trim().toLowerCase()
    const matchingChild = children.find(
      (child) => child.username.toLowerCase() === cleanUsername && child.password === password,
    )

    if (!matchingChild) {
      return false
    }

    handleViewChange('kid')
    setStudentProfile({
      childId: matchingChild.id,
    })

    return true
  }

  function handleKidSignOut() {
    setStudentProfile(null)
    handleViewChange('kid')
  }

  function handleParentLogin(email: string, password: string) {
    const isDemoParent =
      email.trim().toLowerCase() === demoParentAccount.email &&
      password === demoParentAccount.password

    if (isDemoParent) {
      setParentAccount({
        email: demoParentAccount.email,
        name: demoParentAccount.name,
      })
    }

    return isDemoParent
  }

  function handleParentSignOut() {
    setParentAccount(null)
    handleViewChange('parent')
  }

  function handleCreateChild(child: ParentChild) {
    setChildren((current) => {
      const nextChildren = [child, ...current]
      saveCreatedKidAccounts(nextChildren)
      return nextChildren
    })
  }

  function handleDeleteChild(childId: string) {
    setChildren((current) => {
      const childToDelete = current.find((child) => child.id === childId)

      if (!childToDelete || !isCreatedKidAccount(childToDelete)) {
        return current
      }

      const nextChildren = current.filter((child) => child.id !== childId)
      saveCreatedKidAccounts(nextChildren)
      return nextChildren
    })

    setStudentProfile((current) => (current?.childId === childId ? null : current))
  }

  function handleSelectAvatar(childId: string, avatarId: string) {
    const selectedAvatar = getAvatarById(avatarId)

    setChildren((current) => {
      const nextChildren = current.map((child) => {
        if (child.id !== childId || !isCreatedKidAccount(child)) {
          return child
        }

        return {
          ...child,
          avatarId: selectedAvatar.id,
          avatarSelected: true,
          activity: [
            {
              id: `${child.username}-avatar-${Date.now()}`,
              title: `Chose ${selectedAvatar.name}`,
              detail: `Avatar set as ${selectedAvatar.title.toLowerCase()}.`,
              time: 'Just now',
              Icon: PawPrint,
            },
            ...child.activity,
          ],
        }
      })

      saveCreatedKidAccounts(nextChildren)
      return nextChildren
    })
  }

  const signedInChild = studentProfile
    ? children.find((child) => child.id === studentProfile.childId) ?? null
    : null

  if (view === 'parent') {
    return parentAccount ? (
      <ParentDashboard
        account={parentAccount}
        children={children}
        onCreateChild={handleCreateChild}
        onDeleteChild={handleDeleteChild}
        onViewChange={handleViewChange}
        onSignOut={handleParentSignOut}
      />
    ) : (
      <ParentLoginPortal onViewChange={handleViewChange} onLogin={handleParentLogin} />
    )
  }

  if (signedInChild && !signedInChild.avatarSelected) {
    return (
      <AvatarWelcomeScreen
        child={signedInChild}
        onAvatarSelect={handleSelectAvatar}
        onViewChange={handleViewChange}
        onSignOut={handleKidSignOut}
      />
    )
  }

  return signedInChild ? (
    <KidMapScreen
      child={signedInChild}
      onViewChange={handleViewChange}
      onSignOut={handleKidSignOut}
    />
  ) : (
    <KidLoginPortal onViewChange={handleViewChange} onLogin={handleKidLogin} />
  )
}

export default App
