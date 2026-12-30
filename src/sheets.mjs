import makeQR from 'qrcode-generator'
import { icon } from './icons.mjs'

export function qrCode(address) {
  const qr = makeQR(0, 'M')
  qr.addData(address)
  qr.make()
  const size = qr.getModuleCount()
  const dimension = size + 8
  const dots = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr.isDark(y, x)) dots.push(`M${x+4} ${y+4}h1v1h-1z`)
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dimension} ${dimension}" shape-rendering="crispEdges">
  <rect width="100%" height="100%" fill="white"/>
  <path d="${dots.join('')}"/>
</svg>\n`
}

const mark = '<img class="sheet-mark" src="../assets/mark.svg" alt="">'
const masthead = `<div class="sheet-bar">
  <span>${mark} World Cyberchondria Day</span><span>31 December</span>
</div>`
const credit = `<div class="sheet-credit">
  <div>
    <a href="{{address}}">{{displayAddress}}/</a>
    <p>Dr. Jaideep Rao M. &nbsp; · &nbsp; CC BY 4.0</p>
  </div>
  <img src="../assets/visit.svg" alt="QR code for World Cyberchondria Day">
</div>`
const care = `<div class="sheet-care"><strong>Some symptoms need care today.</strong>
  See a doctor straight away if a symptom is severe or getting worse. For chest pain, trouble breathing, sudden weakness on one side of the body, heavy bleeding or fainting, call emergency services at once (112 in India).</div>`
const end = `<div class="sheet-care"><strong>Severe symptoms need care at once, without any pause.</strong>
  For chest pain, trouble breathing, sudden weakness on one side of the body, heavy bleeding or fainting, call emergency services (112 in India).</div>`
const example = '“I have a headache, and a website says it could be a brain tumour.”'
// The final paper bird rendered as fine lines for black-and-white printers.
const bird = `<svg class="paper-bird" viewBox="0 0 150 165" aria-hidden="true" fill="none" stroke-linejoin="round">
  <g stroke="#af7024">
    <ellipse cx="76" cy="81" rx="57" ry="61" stroke-dasharray="1 3"/>
    <path d="M5 149C21 115 96 111 129 70C172 18 50 52 20 97C-11 143 114 97 144 37" stroke-width="1.4"/>
  </g>
  <g stroke="#12444e" stroke-width="1.8" fill="white">
    <path d="M65 99 98 8 93 85 80 117Z"/>
    <path d="M67 94 53 130 26 150 39 113 5 120 53 84Z"/>
    <path d="M69 95 83 109 122 44 147 56 126 59 103 111 80 117Z"/>
    <path d="M9 14 93 80 80 117 58 92Z"/>
    <path d="M53 130 65 93 80 117Z"/>
    <path d="M80 117 9 14 72 76Z" fill="#e6f1f0"/>
    <path d="M83 109 126 59 103 111 80 117Z" fill="#d1e4e3"/>
    <path d="M26 150 65 93 39 113Z"/>
    <path d="M122 44 126 59 M98 8 84 73" fill="none"/>
  </g>
  <path d="M5 149C21 115 96 111 129 70" stroke="#b27626" stroke-width="2"/>
  <circle cx="71" cy="107" r="3.7" fill="#ae6412"/>
</svg>`

const college = `
  <div class="sheet-bar"><span>${mark} 31 December</span><span>Every year</span></div>
  <div class="poster-type">
    <h3>World<br>Cyberchondria<br>Day<span>.</span></h3>
    ${bird}
  </div>
  <p class="poster-line">Search for health, <em>leave the fear.</em></p>
  <p class="print-meaning">Cyberchondria is searching online about health again and again, in a way that leaves you more worried.</p>
  <div class="poster-action">
    <h4 class="sheet-label">One action for 31 December</h4>
    <p>Write down the one health worry you searched again and again this year. In the first week of January, show the note to a doctor or health worker.</p>
  </div>
  ${care}${credit}`
const waiting = `
  ${masthead}
  <h3>“What did you <em>read online</em> about this?”</h3>
  <p class="notice-copy">A worry written on paper is easier to explain. Your doctor can answer the question that has been bothering you.</p>
  <div class="notice-step">
    <h4>Bring the note</h4>
    <p>Write down the one health worry you searched again and again this year. In the first week of January, show the note to a doctor or health worker.</p>
  </div>
  <div class="notice-step">
    <h4>Ask a question</h4>
    <p>If the clinic has a question box, leave a question on a slip. Leave off your name and contact details.</p>
  </div>
  ${care}${credit}`
const lines = count => '<div class="write-lines" aria-hidden="true">' + '<i></i>'.repeat(count) + '</div>'
const slip = `<div class="slip">
  <div class="slip-top">${mark} World Cyberchondria Day</div>
  <h3>My question for the doctor</h3>
  <p>Leave off your name and contact details.</p>
  <h4>What did you read online about this?</h4>
  ${lines(2)}
  <h4>What would you like to ask?</h4>
  ${lines(3)}
  <p class="slip-care">Severe symptoms need care at once, without any pause.</p>
  <div class="slip-address"><a href="{{address}}">{{displayAddress}}/</a>
  <p>Dr. Jaideep Rao M. &nbsp; · &nbsp; CC BY 4.0</p></div>
</div>`
const activityHeading = label => `${masthead}
  <div class="activity-heading"><p class="sheet-label">${label} &nbsp; / &nbsp; 5 minutes</p>
  <h3>Pause, Check, <em>Ask.</em></h3></div>`
const worksheet = `
  ${activityHeading('Student worksheet')}
  <div class="example-worry">
    <p class="sheet-label">Example worry</p>
    <blockquote>${example}</blockquote>
    <p>Use this example only. Keep your own health worries private.</p>
  </div>
  <div class="write-step">
    <h4>Pause <span>1 minute</span></h4>
    <p>Write the worry in the example as one sentence.</p>
    ${lines(2)}
  </div>
  <div class="write-step">
    <h4>Check <span>2 minutes</span></h4>
    <p>In pairs, look at the health page about headaches.</p>
    <div class="check-line">Who wrote it? <i></i></div>
    <div class="check-line">When? <i></i></div>
  </div>
  <div class="write-step">
    <h4>Ask <span>2 minutes</span></h4>
    <p>Write the question you would take to a doctor or health worker.</p>
    ${lines(2)}
  </div>
  ${end}${credit}`
const teacher = `
  ${activityHeading('Teacher’s guide')}
  <div class="notice-step">
    <h4>Before class</h4>
    <p>Any college can run this free of charge, on the day or in any class. You need paper and one phone for every two students. Have a health page about headaches ready. For an offline class, bring a saved or printed copy.</p>
  </div>
  <div class="example-worry">
    <p class="sheet-label">Read this example aloud</p>
    <blockquote>${example}</blockquote>
    <p>Use the example for the whole activity, and <strong>never ask students to share their own health worries.</strong></p>
  </div>
  <div class="teach-step">
    <h4>Pause <span>1 minute</span></h4>
    <p>Each student writes the worry in the example as one sentence.</p>
  </div>
  <div class="teach-step">
    <h4>Check <span>2 minutes</span></h4>
    <p>In pairs, students open one health page about headaches. They find who wrote it and when.</p>
  </div>
  <div class="teach-step">
    <h4>Ask <span>2 minutes</span></h4>
    <p>Each student writes the question they would take to a doctor or health worker.</p>
  </div>
  <div class="read-end"><h4 class="sheet-label">End with this</h4>${end}</div>${credit}`

const kit = [
  ['poster', 'College poster', college],
  ['clinic', 'Waiting room notice', waiting],
  ['slips', 'Question slips · 4 per page', slip.repeat(4)],
  ['worksheet', 'Student worksheet', worksheet],
  ['guide', 'Teacher’s guide', teacher]
]
export const choices = kit.map(([id, title], i) =>
  `<button type="button" data-sheet="${id}" aria-pressed="${!i}"><span aria-hidden="true">0${i + 1}</span><span>${title}</span>${icon('arrow')}</button>`
).join('\n')
export const sheets = kit.map(([id, title, body], i) =>
  `<article aria-label="${title}" class="sheet ${id}${i ? '' : ' current'}" data-key="${id}">${body}</article>`
).join('\n')
