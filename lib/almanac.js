// Indexed by the traditional Heavenly Stem sequence, beginning with Jia Wood.
export const masters = [
  {
    name: 'The Cedar',
    description: 'A cedar keeps the line of its trunk even as its branches spread. Jia Wood evokes the patience to build something tall and the conviction to give it a direction.',
    theme: 'Give a careful disagreement a public form. A sketch, essay or working model can show exactly what you would change.',
  },
  {
    name: 'The Vine',
    description: 'A vine feels its way around the lattice and finds light through a narrow opening. Yi Wood suggests an eye for connections and a gift for working with the shape of a situation.',
    theme: 'Pass on a skill you usually practise alone. A shared meal or a small workshop gives quiet expertise an audience.',
  },
  {
    name: 'The Sun',
    description: 'Sunlight makes a whole landscape visible at once. Bing Fire brings to mind the person who sees the broad outline and helps everyone else find their bearings.',
    theme: 'Share the lead on one undertaking. Agree on who gets the last word before enthusiasm draws everyone to the same task.',
  },
  {
    name: 'The Lantern',
    description: 'A lantern lights the next few steps for the person beside it. Ding Fire captures a close, sustained kind of attention, the kind that helps someone finish telling a difficult story.',
    theme: 'Find a peer who cares about the same detail you do. A regular exchange of unfinished work may be more revealing than a polished presentation.',
  },
  {
    name: 'The Mountain',
    description: 'A ridgeline gives travellers a point of reference long before they reach it. Wu Earth suggests steadiness, a long memory and the ability to hold a place for others.',
    theme: 'Return to a trusted teacher or text. Choose one instruction to practise long enough to see how it changes your work.',
  },
  {
    name: 'The Garden',
    description: 'A gardener learns which patch holds water and where the first frost settles. Ji Earth stands for close observation and the small adjustments that let different things thrive together.',
    theme: 'Follow an unusual line of study. Give it a notebook of its own and try one small experiment with what you discover.',
  },
  {
    name: 'The Blade',
    description: 'A forged blade gives effort a clean edge. Geng Metal speaks to the moment of decision, when a clear cut lets the next piece of work begin.',
    theme: 'Take ownership of a clearly defined duty. Write down the standard you want your work to meet and invite someone to review it.',
  },
  {
    name: 'The Jewel',
    description: 'A jeweller turns a stone to find the face that catches the light. Xin Metal evokes discernment, precision and the grace to leave the final surface uncluttered.',
    theme: 'Rehearse a demanding task while the stakes are small. Establish which feedback helps you sharpen your response under pressure.',
  },
  {
    name: 'The River',
    description: 'A river carries news from places its banks will never meet. Ren Water suggests movement across boundaries and a feel for how distant events can connect.',
    theme: 'Give a recurring commitment a dependable rhythm. Set aside a regular hour for the people and projects already in your care.',
  },
  {
    name: 'The Dew',
    description: 'Dew gathers in places the passing eye overlooks. Gui Water suggests a receptive imagination and the ability to notice a change before it becomes obvious.',
    theme: 'Leave room for a promising invitation. Decide how much time you can spare before pursuing a new collaboration.',
  },
];

export const elementDescriptions = {
  Wood: 'Growth and direction. Wood is the spring shoot reaching for light or the vine finding a path around an obstacle.',
  Fire: 'Warmth and visibility. Fire can illuminate a room at once or keep a single page legible after dusk.',
  Earth: 'Holding and tending. Earth gives roots a place to take and a vessel enough substance to keep its shape.',
  Metal: 'Definition and refinement. Metal evokes the tool that makes a clean cut and the fine edge restored by patient work.',
  Water: 'Movement and listening. Water takes the shape of a basin, seeps through a seam and joins distant places by a common course.',
};

export const guides = {
  bazi: {
    title: 'BaZi Birth Chart Calculator',
    intro: 'Read the Four Pillars of Destiny from your birth date, time and place. Start with the Day Master, then trace how the other seven characters relate to it.',
    heading: 'Reading a Beijing birth chart',
    body: 'For a birth in Beijing on 13 December 1998 at noon, the four pillars are Yang Earth Tiger, Yang Wood Rat, Yang Wood Horse and Yang Metal Horse. Read them from year to hour. The third pair begins with Jia, so Yang Wood is the Day Master. Both the day and hour sit on Horse, which gives Fire a visible presence even though the birth falls in the Rat month of winter.',
    faqs: [
      ['What are the Four Pillars of Destiny?', 'In a Chinese astrology birth chart, the year, month, day and hour each receive a pair of characters. The first is a Heavenly Stem and the second an Earthly Branch. The four pairs give BaZi its name, meaning “eight characters.”'],
      ['Which birth date should I enter?', 'Use the Gregorian date and local clock time recorded at the birthplace. Choose the birth city so the calculator can resolve its time zone and apply the optional solar-time correction.'],
      ['Why can a February birth belong to the previous BaZi year?', 'This calculator changes the year pillar at Lichun, the solar term called Beginning of Spring. The change occurs at a particular instant. A birth earlier that same day can belong to the preceding pillar year.'],
      ['What does true solar time change?', 'Longitude and the equation of time adjust the clock reading toward local apparent solar time. Near the edge of a two-hour branch, the adjustment can change the hour pillar. Near midnight it can also move the local solar date.'],
      ['Can I read my chart without a birth hour?', 'Yes. Select Unknown birth time to see the year, month and day pillars. The hour pillar and decade timeline stay open. If your birthday falls on a solar-term transition, the missing time can leave the year or month uncertain.'],
    ],
  },
  elements: {
    title: 'Five Elements Birth Chart Calculator',
    intro: 'See where Wood, Fire, Earth, Metal and Water appear in your birth chart. Compare the visible characters with the stems held inside each branch.',
    heading: 'Find your Day Master among the ten stems',
    body: 'The Heavenly Stem at the top of the day pillar identifies your Day Master. Each of the five elements has a Yang and a Yin stem. Jia and Yi, for example, both belong to Wood, yet a cedar and a climbing vine offer quite different images of growth.',
    faqs: [
      ['What is my Day Master?', 'It is the Heavenly Stem of your birth day. The Day Master calculator identifies its element and Yin or Yang polarity, which together give one of the ten stems.'],
      ['Can my strongest element differ from my Day Master?', 'Yes. The Day Master comes from a single position. The balance bars summarize characters across the whole chart, so another element can have the largest share.'],
      ['What are hidden stems?', 'An Earthly Branch contains one or more associated Heavenly Stems. For example, the Goat holds Ji Earth, Ding Fire and Yi Wood. Counting those layers gives a different picture from counting visible characters alone.'],
      ['Does every element need a twenty-percent share?', 'There is no target percentage here. The bars describe the distribution under the selected counting method. Season and the relationships among the pillars add context that a percentage cannot capture.'],
      ['What does a missing element mean?', 'A zero in the visible count means that element has no directly displayed stem or branch in the available pillars. Check the hidden-stem view as well. An unknown hour also leaves two characters out of the count.'],
    ],
  },
  forecast: {
    title: '2027 Fire Goat BaZi Forecast',
    intro: 'In 2027 the stem Ding, Yin Fire, sits above Wei, the Goat of Yin Earth. Find the traditional relationship between that small flame and your own Day Master.',
    heading: 'One year, two beginnings',
    body: 'For the 2027 BaZi forecast, the annual pillar changes from Bing Wu to Ding Wei at Lichun on 4 February in China. Lunar New Year follows on 6 February, the first day of the first lunar month. A child born between those two moments can have a Fire Goat year pillar while the lunar calendar is still in its final month.',
    faqs: [
      ['When does the 2027 Fire Goat forecast begin?', 'This chart follows the BaZi convention of beginning the annual pillar at Lichun. In China that solar term arrives on 4 February 2027. Its local clock time depends on the time zone.'],
      ['What does Ding Wei mean?', 'Ding is the fourth Heavenly Stem and carries Yin Fire. Wei is the eighth Earthly Branch, associated with Yin Earth and the Goat. Together they form the 2027 annual Fire Goat pillar.'],
      ['Why do the ten Day Masters have different themes?', 'The Ten Gods compare two stems by element and polarity. Ding Fire nourishes Earth, for example, and Earth receives that relationship as a Resource. Yin and Yang distinguish the two kinds of Resource.'],
      ['Does everyone born in a Goat year share a forecast?', 'A Goat birth year supplies just one branch. The personal preview starts from the stem of your birth day, so two people born in the same Goat year can read different annual themes.'],
      ['How should I use the seasonal highlights?', 'Treat each season as a prompt for observation. At spring’s beginning choose a question, revisit it during summer’s Fire months and keep a short note of what actually changed by autumn.'],
    ],
  },
};
