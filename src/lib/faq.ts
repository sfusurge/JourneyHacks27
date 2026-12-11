// The FAQ design has five question planets. Replace the draft copy in each one before publishing.
// Figma frame 39 shows the packing list in the blue planet, which is the one open by default.
// Light blue and purple come from Figma frame 1577:2.
export const faqItems = {
	gold: {
		question: 'I don’t code, can I still participate?',
		answer:
			'Great projects are more than just coding. We welcome all kinds of programmers, entrepreneurs, designers and everyone. If you run into any problems or questions, mentors are always there to help. There will also be workshops for beginners on how to start their first project!'
	},
	orange: {
		question: 'How much experience do I need to participate at JourneyHacks?',
		answer:
			'JourneyHacks is beginner-friendly and for the curious. It’s the perfect place to start your first tech project. We’ll have mentors and workshops to guide you, so come eager to learn, and you’ll leave with new skills, knowledge, and the confidence to keep building.'
	},
	blue: {
		question: 'What should I bring?',
		intro: 'We recommend the following',
		checklist: [
			'Your laptop, charger, and any other tech essentials',
			'An ID and your QR code for registration',
			'A water bottle to stay hydrated',
			'A notebook for jotting down ideas'
		],
		answer:
			'Unlike StormHacks, we will not be providing hardware, so please bring those materials if you wish to work on a hardware project.'
	},
	lightBlue: {
		question: 'How many people can I have in a team?',
		answer:
			"We ask you to have no more than 4 people in a team. It's the ideal size to ensure everyone can contribute significantly and collaborate effectively."
	},
	purple: {
		question: 'What can I do if I don’t have a team?',
		answer:
			"No worries at all! JourneyHacks is a fantastic place to meet new people and form teams. We'll have a team formation session after the opening presentation, so stay after to mingle and find your perfect match of skills and interests. Alternatively, we will also have a team formation channel on our Discord."
	}
};
