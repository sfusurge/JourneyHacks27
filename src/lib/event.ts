export const event = {
	name: 'JourneyHacks 2027',
	organizer: 'SFU Surge',
	applicationLinks: {
		hacker: 'https://portal.sfusurge.com/',
		mentor:
			'https://docs.google.com/forms/d/e/1FAIpQLSe4C62Wl61O55CBHij02KhL5s7FEP9vuCMdIyaY3ikQJY1yAQ/viewform?usp=header'
	}
};

export type ScheduleItem = {
	id: string;
	time: string;
	title: string;
	category: 'Main' | 'Workshop';
	location?: string;
	presenter?: string;
};

// Reference from the Final Website Figma page. Confirm dates and copy before publishing.
export const figmaEventDraft = {
	date: '2027-01-09',
	venue: 'Simon Fraser University - Burnaby campus',
	timeZone: 'America/Vancouver',
	applicationsOpen: '2026-12-09',
	// The Apply mockup shows these as deadlines at 11:59 PM: "By Dec. 20th @ 11:59PM".
	applicationLabelDates: {
		hacker: '2027-01-02',
		mentor: '2027-01-02'
	},
	description:
		'JourneyHacks is a 12-hour hackathon where new hackers and project creators come together to learn, connect, and kick-start strong project ideas. It’s designed to help participants build the foundation of a project within 12 hours, not just as a one-time event, but as a launch point to continue developing meaningful projects beyond the hackathon.',
	schedule: [
		{ id: 'check-in', time: '08:00', title: 'Check-in', category: 'Main', location: 'Boardroom' },
		{
			id: 'opening',
			time: '09:00',
			title: 'Opening ceremony & team formation',
			category: 'Main',
			location: 'Ballroom'
		},
		{
			id: 'git',
			time: '10:10',
			title: 'Intro to Git',
			category: 'Workshop',
			location: 'Ballroom',
			presenter: 'Aaron'
		},
		{
			id: 'ai',
			time: '11:00',
			title: 'Intro to AI + web apps',
			category: 'Workshop',
			location: 'Ballroom',
			presenter: 'Martin'
		},
		{
			id: 'figma',
			time: '11:45',
			title: 'Intro to Figma',
			category: 'Workshop',
			location: 'Ballroom',
			presenter: 'Winnie'
		},
		{ id: 'lunch', time: '12:00', title: 'Lunch', category: 'Main', location: '2nd floor' },
		{ id: 'devpost-deadline', time: '14:00', title: 'Devpost deadline', category: 'Main' },
		{
			id: 'pitching',
			time: '15:00',
			title: 'Intro to pitching',
			category: 'Workshop',
			location: 'Ballroom',
			presenter: 'Bass'
		},
		{ id: 'hacking-end', time: '18:00', title: 'Hacking ends', category: 'Main' },
		{ id: 'judging', time: '18:30', title: 'Judging', category: 'Main', location: 'Cafeteria' },
		{
			id: 'closing',
			time: '20:00',
			title: 'Closing ceremony',
			category: 'Main',
			location: 'Ballroom'
		}
	] satisfies ScheduleItem[]
} as const;
