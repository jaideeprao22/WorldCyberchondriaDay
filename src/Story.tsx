import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, CircleAlert,
  Menu, Pause, PenLine, Play, X,
} from 'lucide-react'

const personal = 'https://jaideeprao.com/'

// Concentric loops passing through a common centre, echoed by the luminous fibre.
function Emblem() {
  return <svg aria-hidden="true" className="emblem" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.45">
    {[-60, -30, 0, 30, 60, 90].map(angle =>
      <ellipse key={angle} cx="24" cy="24" rx="22" ry="11.6" transform={`rotate(${angle} 24 24)`} />
    )}
    <circle cx="24" cy="24" r="2.5" fill="currentColor" stroke="none" />
  </svg>
}

function Brand({root}: {root:string}) {
  return <a href={root} aria-label="WCD — World Cyberchondria Day home" className="brand"><Emblem/><span>WCD</span></a>
}

export function renderHeader(page: string, root: string) {
  const links = [
    ['about', 'About the day', (page === 'home' ? '' : root) + '#meaning'],
    ['class', 'Class activity', root + 'class/'],
    ['practice', 'Practice', root + 'practice/'],
    ['print', 'Print kit', root + 'print/']
  ]
  return renderToStaticMarkup(
    <header className="site-header">
      <div className="mast wrap">
        <Brand root={root}/>
        <button type="button" className="menu-btn clean" aria-controls="navigation" aria-expanded="false">
          <span>Menu</span><Menu className="i-menu" aria-hidden="true"/><X className="i-close" aria-hidden="true"/>
        </button>
        <nav id="navigation" aria-label="Main navigation">
          <a className="nav-shortcut" href={page === 'note' ? root : root + 'note/'}>{page === 'note' ? 'Back to the day' : 'Write my note'}</a>
          {links.map(([id,label,href]) => <a key={id} href={href} aria-current={page === id ? 'page' : undefined}>{label}</a>)}
        </nav>
        <div className="mast-actions">
          <a className="header-action" href={page === 'note' ? root : root + 'note/'}>
            {page === 'note' ? 'Back to the day' : 'Write my note'} <ArrowUpRight aria-hidden="true" size={17}/>
          </a>
          {page === 'home' && (
            <button id="motion" type="button" className="frost" aria-pressed="false" aria-label="Pause background motion">
              <Pause className="i-pause" size={17} fill="currentColor" aria-hidden="true"/>
              <Play className="i-play" size={17} fill="currentColor" aria-hidden="true"/>
              <span className="sr-only">Pause background motion</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export function renderFooter(root:string) {
  return renderToStaticMarkup(
    <footer className="footer">
      <div className="wrap">
        <div className="footline">
          <Brand root={root}/>
          <nav aria-label="Site">
            <a href={root + 'privacy/'}>Privacy</a>
            <a href={personal}>Dr. Rao’s home</a>
            <a href={personal}>Research</a>
            <a href={personal}>Contact</a>
            <a href="#top">Back to top <ArrowUp aria-hidden="true" size={16}/></a>
          </nav>
        </div>
        <div className="fineprint">
          <p>For information only. A doctor’s advice comes first.</p>
          <p>© 2026 Dr. Jaideep Rao M. <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a></p>
        </div>
      </div>
    </footer>
  )
}

function Title() {
  return <h1 className="display">World <span>Cyberchondria</span> Day<span className="period">.</span></h1>
}

function DateBadge({before = false}) {
  return <p className="date-badge"><i aria-hidden="true" />{before ? 'Opens on 31 December 2026' : <><span>31 December</span><span className="date-split" aria-hidden="true"/><span>Every year</span></>}</p>
}

export function renderOpening() {
  return renderToStaticMarkup(
    <main id="opening" className="cover">
      <div className="cover-art" aria-hidden="true"/>
      <div className="wrap">
        <div className="opening-mark"><Emblem /></div>
        <div className="cover-body">
          <DateBadge before/>
          <Title/>
          <p className="founder-name">Dr. Jaideep Rao M.</p>
        </div>
      </div>
    </main>
  )
}

function ScrollArtwork() {
  return <div id="artwork" className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
    <div className="atmosphere"/>
    <div className="sculpture">
      <picture>
        <source media="(max-width: 47.5rem)" srcSet="./assets/art/question-sm.webp" />
        <img src="./assets/art/question.webp" alt="" fetchPriority="high" width="1024" height="1024" />
      </picture>
      <canvas data-frames="./assets/art/frames.webp" data-small-frames="./assets/art/frames-sm.webp" />
      <video id="sequence" width="1024" height="1024" muted playsInline disablePictureInPicture
        tabIndex={-1} preload="auto" data-film="./assets/art/sequence.mp4"
        data-compact="./assets/art/sequence-sm.mp4" />
    </div>
  </div>
}

function Hero() {
  return <section id="day" className="story-scene hero relative flex flex-col" aria-label="World Cyberchondria Day">
    <div className="hero-inner wrap flex flex-col justify-end">
      <div className="hero-copy">
        <DateBadge/>
        <Title/>
        <p className="motto">Search for health, leave the fear.</p>
      </div>
      <div className="hero-edge flex items-end justify-between">
        <a href="#meaning" className="continue-link inline-flex items-center">
          <span className="arrow-circle"><ArrowDown aria-hidden="true" size={19}/></span>
          <span>Scroll to explore</span>
        </a>
        <a href="#why" className="founder-card frost flex items-center">
          <img className="founder-art" src="./assets/art/emblem-sm.webp" width="64" height="64" alt="" />
          <span className="founder-text"><small>Founded by</small>Dr. Jaideep Rao M.</span>
          <ArrowUpRight aria-hidden="true" size={19}/>
        </a>
      </div>
    </div>
  </section>
}

function Declaration({full = false}) {
  return <p className="declaration" data-declaration={full ? 'Founding declaration on Zenodo · doi.org/10.5281/zenodo.25775018' : 'Founding declaration'}>
    Founding declaration: published on 31 December 2026
  </p>
}

function Citation({n}: {n:number}) {
  return <a className="cite" href={'#source-' + n} aria-label={'[' + n + '] Source ' + n}>[{n}]</a>
}

function Intro({label, children}: {label: string, children: React.ReactNode}) {
  return <div className="rise"><p className="scene-label">{label}</p><h2>{children}</h2></div>
}

function Details({label, children, id}: {label: string, children: React.ReactNode, id?:string}) {
  return <details className="reading" id={id}>
    <summary>{label} <ChevronDown size={21} aria-hidden="true"/></summary>
    <div className="reading-body prose">{children}</div>
  </details>
}

function Meaning() {
  return <section className="story-scene chapter" id="meaning">
    <div className="wrap">
      <div className="chapter-body">
        <Intro label="About the day">What is <span>cyberchondria?</span></Intro>
        <div className="prose rise">
          <p className="lead">Cyberchondria is searching online about health again and again, in a way that leaves you more worried <Citation n={1}/>.</p>
          <p>You look up a headache, read about a brain tumour, and keep searching for a page that will calm you down.</p>
          <p>Looking up health information is useful, and most people who do it never develop cyberchondria <Citation n={1}/>. It is closely linked with health anxiety <Citation n={2}/>, which means worrying so much about illness that the worry starts to take over your life <Citation n={3}/>.</p>
        </div>
        <div className="rise">
          <Details label="Help is available">
            <p>In a trial of 82 people with severe health anxiety, those given an online course of talking therapy (cognitive behavioural therapy) improved more in their cyberchondria than a comparison group <Citation n={4}/>. If health worries are stopping you from living normally, tell a doctor. In India you can also call Tele MANAS, the government’s free mental health helpline, on 14416 at any hour <Citation n={5}/>.</p>
          </Details>
          <a className="text-link" href="#action">One action for 31 December <ArrowDown size={18} aria-hidden="true"/></a>
        </div>
      </div>
    </div>
  </section>
}

function TakeAction() {
  return <section className="story-scene chapter action" id="action">
    <div className="wrap">
      <div className="chapter-body">
        <Intro label="One action for 31 December">Write down the one health worry you searched again and again this year.</Intro>
        <div className="prose rise">
          <p className="lead">In the first week of January, show the note to a doctor or health worker.</p>
          <a className="btn dark" href="note/"><PenLine size={18} aria-hidden="true"/> Write my note <ArrowUpRight size={17} aria-hidden="true"/></a>
        </div>
        <p className="advisory frost rise"><CircleAlert size={21} aria-hidden="true"/><span><strong>Some symptoms need care today.</strong> See a doctor straight away if a symptom is severe or getting worse. For chest pain, trouble breathing, sudden weakness on one side of the body, heavy bleeding or fainting, call emergency services at once (112 in India).</span></p>
        <div className="rise">
          <Details id="self-check" label="Optional self-check · Check yourself once.">
            <p>If you are 18 or older, PAUSE, a free app I made, has a self-check for cyberchondria. It asks 12 questions from a published scale, the CSS-12 <Citation n={6}/>.</p>
            <p>The app opens in your browser. Tap <strong>Get Started</strong>, then <strong>Cyberchondria</strong>, then <strong>Start Cyberchondria Assessment</strong>. You can see your result without signing in, and your score then stays on your own device.</p>
            <p>The result is a guide, not a diagnosis. Take it to a doctor or health worker with your written note. Do the check once on the day, because checking again and again is the habit we want to leave behind.</p>
            <p><strong>Feeling unwell?</strong> The self-check cannot tell you what is causing a symptom. If a symptom is severe or getting worse, see a doctor straight away.</p>
            <a className="btn outline" href="https://pause.jaideeprao.com/" rel="noopener noreferrer" target="_blank">Open the PAUSE app <ArrowUpRight aria-hidden="true" size={18}/></a>
          </Details>
        </div>
      </div>
    </div>
  </section>
}

const groups = [
  ['Patients', 'Bring the note', 'A worry written on paper is easier to explain. Your doctor can answer the question that has been bothering you.'],
  ['Parents', 'Ask and listen', 'Ask your child what they searched and what frightened them. Hear the whole story before you correct it.'],
  ['Students', 'Check who wrote it', 'Before you believe a health page, a video or a chatbot’s answer, look for who wrote it and when. Take what still worries you to a doctor.'],
  ['Doctors and nurses', 'Ask one more question', 'Ask worried patients, “What did you read online about this?” Then you can clear up the fear in the same visit.']
]
function Together() {
  return <section className="story-scene chapter" id="helps">
    <div className="wrap">
      <div className="chapter-body">
        <Intro label="Who it helps">Something for each of us to do.</Intro>
        <div className="group-list frost rise">
          {groups.map(([who, what, how]) => <section key={who} className="group-row">
            <p className="group-name">{who}</p>
            <div><h3>{what}</h3><p>{how}</p>
              {who === 'Students' && <a href="practice/" className="text-link">Practise checking a source <ArrowRight size={17} aria-hidden="true"/></a>}
            </div>
          </section>)}
        </div>
      </div>
    </div>
  </section>
}

function Classroom() {
  return <section className="story-scene chapter learning" id="activity">
    <div className="wrap">
      <div className="chapter-body">
        <Intro label="A five-minute class activity">Pause, Check, Ask.</Intro>
        <div className="prose rise">
          <p>Any college can run this free of charge, on the day or in any class. You need paper and one phone for every two students.</p>
          <p>Teachers, read out this example: “I have a headache, and a website says it could be a brain tumour.” Use the example for the whole activity, and never ask students to share their own health worries.</p>
          <div className="actions">
            <a className="btn dark" href="class/">Run the activity <ArrowUpRight size={18} aria-hidden="true"/></a>
            <a className="btn outline" href="print/">Get the print kit <ArrowRight size={18} aria-hidden="true"/></a>
          </div>
        </div>
        <div className="rise">
          <Details label="The three steps">
            <p><strong>Pause · 1 minute</strong><br/>Each student writes the worry in the example as one sentence.</p>
            <p><strong>Check · 2 minutes</strong><br/>In pairs, students open one health page about headaches. They find who wrote it and when.</p>
            <p><strong>Ask · 2 minutes</strong><br/>Each student writes the question they would take to a doctor or health worker.</p>
            <p><strong>End with this.</strong> Severe symptoms need care at once, without any pause. For chest pain, trouble breathing, sudden weakness on one side of the body, heavy bleeding or fainting, call emergency services (112 in India).</p>
          </Details>
          <Details id="join" label="Join in · Observe it freely.">
            <p>World Cyberchondria Day is open to everyone, in every country, free of charge. You are welcome to use the name, translate this page and plan your own event. Please credit the founder and link to this page.</p>
            <p><strong>Colleges and schools · 31 December 2027</strong><br/>Add the day to your calendar now. If you are closed on 31 December, use the last working day before it. Run the <a href="class/">five-minute class activity</a>, and let students bring their questions.</p>
            <p><strong>Clinics and hospitals · 31 December 2027</strong><br/>Keep a question box in the waiting room and have a doctor answer the questions. Keep a few minutes in each visit for what the patient has read online.</p>
            <p>Tell me what you did through the <a href={personal}>contact page</a>.</p>
          </Details>
        </div>
      </div>
    </div>
  </section>
}

function Founder({sources}: {sources:string}) {
  return <section className="story-scene chapter origin" id="why">
    <div className="wrap">
      <div className="chapter-body">
        <Intro label="Why I started it">What 100 students told us.</Intro>
        <div className="prose rise">
          <p>In January 2026, my colleagues and I asked 100 medical students in Telangana how they search for health information. We asked the same students again in April. Both times, the students who searched more often had higher cyberchondria scores <Citation n={7}/>.</p>
          <p>This was India’s first longitudinal study of cyberchondria, one that follows the same people over time (to our knowledge, December 2026).</p>
          <p>In January, 81 of the 100 were already using AI tools for health information <Citation n={8}/>. They are training to be doctors. Families at home read the same pages and ask the same chatbots. I started this day for them.</p>
        </div>
        <div className="signature rise">
          <p><strong>Dr. Jaideep Rao M.</strong>, MBBS, MD Community Medicine<br/>Founder, World Cyberchondria Day<br/>Director, Clinoble Innovations<br/>Assistant Professor, Community Medicine, MNR Medical College &amp; Hospital, Sangareddy, Telangana, India</p>
          <div className="actions">
            <a href="https://www.instagram.com/drjaideeprao" rel="noreferrer">Instagram <ArrowUpRight aria-hidden="true" size={16}/></a>
            <a href="https://linkedin.com/in/jaideepraom/" rel="noreferrer">LinkedIn <ArrowUpRight aria-hidden="true" size={16}/></a>
          </div>
        </div>
        <div className="rise">
          <Declaration full/>
          <p className="independent">World Cyberchondria Day is an independent initiative of its founder.</p>
          <Details id="sources" label="Sources">
            <div dangerouslySetInnerHTML={{__html: sources}}/>
          </Details>
        </div>
      </div>
    </div>
  </section>
}

export function renderHome(sources: string) {
  return renderToStaticMarkup(<>
    <ScrollArtwork/>
    <main id="main" className="story relative" tabIndex={-1}>
      <Hero/>
      <div className="passage" aria-hidden="true"/>
      <div className="interlude wrap flex items-center">
        <div className="rise">
          <p>A day to stop searching the same health worry again and again, and take it to someone who can help.</p>
          <p className="first-observed">The World’s First Awareness Day for Cyberchondria <small>(to our knowledge, December 2026)</small></p>
          <p className="first-observed">First observed 31 December 2026.</p>
          <Declaration/>
        </div>
      </div>
      <Meaning/>
      <TakeAction/>
      <Together/>
      <Classroom/>
      <Founder sources={sources}/>
    </main>
  </>)
}
