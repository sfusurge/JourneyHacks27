// The FAQ design has three question planets. Replace the draft copy in each one before publishing.
// Figma frame 39 shows the packing list in the blue planet, which is the one open by default.
export const faqItems = {
	gold: {
		question: 'Do I need experience?',
		answer:
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'
	},
	orange: {
		question: 'Can I come without a team?',
		answer:
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum.'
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
			'Unlike StormHack, we will not be providing hardware, so please bring those materials if you wish to work on a hardware project.'
	}
};
