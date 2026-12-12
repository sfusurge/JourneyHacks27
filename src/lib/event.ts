export const event = {
	name: 'JourneyHacks 2027',
	organizer: 'SFU Surge',
	// TODO: Get the live mentor application URL from the organizers.
	applicationLinks: {
		hacker: 'https://portal.sfusurge.com/',
		mentor: ''
	}
};

// Reference from the Final Website Figma page. Confirm dates and copy before publishing.
export const figmaEventDraft = {
	date: '2027-01-09',
	venue: 'Simon Fraser University, Burnaby campus',
	timeZone: 'America/Vancouver',
	applicationsOpen: '2026-12-09',
	// The Apply mockup shows these as deadlines at 11:59 PM: "By Dec. 20th @ 11:59PM".
	applicationLabelDates: {
		hacker: '2026-12-20',
		mentor: '2026-12-21'
	},
	description:
		'JourneyHacks is a 12-hour hackathon where new hackers and project creators come together to learn, connect, and kick-start strong project ideas. It’s designed to help participants build the foundation of a project within 12 hours, not just as a one-time event, but as a launch point to continue developing meaningful projects beyond the hackathon.',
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
