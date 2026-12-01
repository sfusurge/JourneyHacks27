export const event = {
	name: 'JourneyHacks 2027',
	organizer: 'SFU Surge',
	// TODO: Get the live hacker and mentor application URLs from the organizers.
	applicationLinks: {
		hacker: '',
		mentor: ''
	}
};

// Reference from the Final Website Figma page. Confirm dates and copy before publishing.
export const figmaEventDraft = {
	date: '2027-01-09',
	venue: 'Simon Fraser University, Burnaby campus',
	timeZone: 'America/Vancouver',
	applicationsOpen: '2026-12-09',
	// The Apply mockup shows these dates without clarifying whether they are deadlines.
	applicationLabelDates: {
		mentor: '2026-12-20',
		hacker: '2026-12-21'
	},
	description:
		'JourneyHacks is a 12-hour hackathon where new learners and project creators come together to learn, connect, and kick-start strong project ideas.',
	schedule: [
		{ id: 'check-in', time: '08:30', title: 'Check in' },
		{ id: 'opening', time: '09:00', title: 'Opening ceremony' },
		{ id: 'git', time: '10:00', title: 'Intro to Git workshop' },
		{ id: 'web-dev', time: '11:30', title: 'Intro to web dev workshop' },
		{ id: 'lunch', time: '12:00', title: 'Lunch' },
		{ id: 'figma-first', time: '14:30', title: 'Intro to Figma workshop' },
		{ id: 'product', time: '15:00', title: 'Intro to product management workshop' },
		{ id: 'figma-second', time: '16:00', title: 'Intro to Figma workshop' },
		{ id: 'judging-first', time: '17:00', title: 'Judging' },
		{ id: 'judging-second', time: '18:30', title: 'Judging' },
		{ id: 'closing', time: '20:00', title: 'Closing ceremony' }
	]
} as const;
