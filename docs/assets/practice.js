document.addEventListener('site-open', () => {
  const get = id => document.getElementById(id)
  const checks = [
    ['Is a writer or creator credited?', 'Writer or creator'],
    ['Is a publication or update date shown?', 'Date'],
    ['Is a specific source given?', 'Source'],
    ['Is something being sold?', 'For sale']
  ]
  // Only the current example is assessed. There is no cumulative result.
  const examples = [
    {
      kind: 'Health page', publication: 'Quillpebble Pages',
      title: 'A first visit to the clinic',
      byline: 'By the Quillpebble editorial team · Updated 15 June 2026',
      excerpt: 'This illustrated tour starts at reception and follows the signs through the building.',
      evidence: 'Source — The Quillpebble Visitor Handbook, page 6.',
      answers: [true, true, true, false],
      reason: 'The editors, date and handbook are all named, and there’s no offer to buy anything.'
    },
    {
      kind: 'Video description', publication: 'Mossbell Minute',
      title: 'How a health story reaches your screen',
      excerpt: 'A look inside a busy newsroom, from the first idea to the final headline.',
      sale: 'Order a printed newsroom map for ₹35.',
      answers: [false, false, false, true],
      reason: 'There’s a price for the map, but no creator, date or source is listed.'
    },
    {
      kind: 'Chatbot answer', publication: 'Thimblefern Chat',
      title: 'Where did this waiting room map come from?',
      excerpt: 'I used the floor plan on page 4 of the Nettlemoon Building Guide.',
      answers: [false, false, true, false],
      reason: 'The guide is a source you could look up, even though the reply gives no author or date.'
    },
    {
      kind: 'Health page', publication: 'Apricot Spindle Journal',
      title: 'A day at a teaching clinic',
      byline: 'Photos and words by the Spindle photo desk',
      excerpt: 'A photo diary of the signs and lettering in a clinic corridor.',
      sale: 'Buy the complete photo book in our shop.',
      answers: [true, false, false, true],
      reason: 'The photo desk takes credit and offers a book for sale, but gives no date or source.'
    },
    {
      kind: 'Video description', publication: 'Paperfinch Lantern',
      title: 'A medical library after closing time',
      byline: 'Published 3 August 2026',
      excerpt: 'A short film tracing the route of a book from the returns desk to the archive.',
      evidence: 'Based on the Paperfinch Library Directory, chapter 2.',
      answers: [false, true, true, false],
      reason: 'The upload date and directory are clear, but the description doesn’t name the filmmaker.'
    },
    {
      kind: 'Chatbot answer', publication: 'Tinmeadow Answers',
      title: 'How was the clinic timetable designed?',
      byline: 'Reply posted 9 September 2026',
      excerpt: 'I’ve seen lots of similar timetables online. This one groups the rooms by floor.',
      sale: 'Upgrade to the paid plan for more layouts.',
      answers: [false, true, false, true],
      reason: 'The date and paid offer are visible, but “online” gives you no particular source to find.'
    },
    {
      kind: 'Health page', publication: 'Dapplewick Desk',
      title: 'The changing shape of a patient leaflet',
      byline: 'Written by the Dapplewick archive team · Reviewed 18 October 2026',
      excerpt: 'Our display brings together folded leaflets, large-print editions and pocket cards from different decades.',
      answers: [true, true, false, false],
      reason: 'The team and review date are given, but there’s no reference to a specific collection.'
    },
    {
      kind: 'Video description', publication: 'Copperquilt Studio Notes',
      title: 'Who designs a waiting room poster?',
      byline: 'Made by the Copperquilt design crew · Published 27 November 2026',
      excerpt: 'Behind the scenes with the people choosing letters and spacing for a clinic poster.',
      evidence: 'Reference — Copperquilt Print Manual, section 3.',
      sale: 'Order a set of prints for ₹80.',
      answers: [true, true, true, true],
      reason: 'A named team, date and manual can appear alongside a sales offer.'
    }
  ]
  let position = 0

  const fields = checks.map(([question, label], i) => {
    const group = document.createElement('fieldset')
    const legend = document.createElement('legend')
    legend.textContent = question
    group.append(legend)
    const choices = document.createElement('div')
    choices.className = 'choices'
    for (const answer of ['Yes', 'No']) {
      const option = document.createElement('label')
      const radio = document.createElement('input')
      radio.type = 'radio'
      radio.name = 'source-' + i
      radio.value = answer
      radio.autocomplete = 'off'
      const text = document.createElement('span')
      text.textContent = answer
      option.append(radio, text)
      choices.append(option)
    }
    group.append(choices)
    get('fields').append(group)
    return group
  })

  function render() {
    const example = examples[position]
    get('sample-heading').textContent = 'Example ' + (position + 1) + ' of ' + examples.length
    for (const key of ['kind', 'publication', 'byline', 'excerpt', 'evidence', 'sale']) {
      get(key).textContent = example[key] || ''
    }
    get('sample-title').textContent = example.title
    get('feedback').hidden = true
    get('checks').hidden = false
    get('key').replaceChildren()
    get('reason').textContent = get('spotted').textContent = ''
    get('choose-answer').textContent = ''
    document.querySelectorAll('.choices input').forEach(radio => { radio.checked = false })
    if (position) {
      get('sample-heading').focus({ preventScroll: true })
      get('exercise').scrollIntoView({ block: 'start' })
    }
  }

  get('reveal').addEventListener('click', () => {
    const example = examples[position]
    const selections = fields.map(field => field.querySelector('input:checked'))
    const missing = selections.findIndex(item => !item)
    if (missing !== -1) {
      get('choose-answer').textContent = 'Choose Yes or No for each of the four questions.'
      fields[missing].querySelector('input').focus()
      return
    }
    let count = 0
    example.answers.forEach((answer, i) => {
      const correct = answer ? 'Yes' : 'No'
      const match = selections[i].value === correct
      if (match) count++
      const line = document.createElement('div')
      const term = document.createElement('dt')
      term.textContent = checks[i][1]
      const result = document.createElement('dd')
      result.textContent = correct
      const choice = document.createElement('span')
      choice.textContent = match ? 'Spotted' : 'You chose ' + selections[i].value
      choice.className = match ? 'matched' : ''
      result.append(choice)
      line.append(term, result)
      get('key').append(line)
    })
    get('spotted').textContent = 'You spotted ' + count + ' of 4 checks.'
    get('reason').textContent = example.reason
    get('checks').hidden = true
    get('feedback').hidden = false
    get('advance').querySelector('span').textContent = position === examples.length - 1 ? 'Finish' : 'Next example'
    get('spotted').focus()
  })
  get('fields').addEventListener('change', () => { get('choose-answer').textContent = '' })
  get('advance').addEventListener('click', () => {
    position++
    if (position === examples.length) {
      get('exercise').hidden = true
      get('done').hidden = false
      get('done-title').focus()
      return
    }
    render()
  })
  render()
}, { once: true })
