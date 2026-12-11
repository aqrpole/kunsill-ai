export const intakeMessages = Object.freeze ({
	ack: {
	en: "Your request has been received and logged. Our system is reviewing it and you will receive an update shortly.",
	mt: "It-talba tiegħek ġiet riċevuta u rreġistrata. Is-sistema tagħna qed tirrevediha u dalwaqt tirċievi aġġornament.",
	},
	channelLogged: {
		web      : "Web request logged",
		walkin   : "Walk-in request logged",
		phone    : "Phone request logged",
		whatsapp : "WhatsApp request logged",
		messenger: "Messenger request logged",
		email    : "Email request logged",
	},
	validation: {
		messageRequired: "Citizen message is required.",
	},
});

export function getAckMessage (language = "en") {
	return (
		intakeMessages.ack[language] ||
		intakeMessages.ack.en
	);
}

export function getChannelLoggedMessage (channel) {
	return intakeMessages.channelLogged[channel] || "Request logged";
}
