export const VALIDATION_RULES = {
	emailRegex: /^[A-Za-z0-9][A-Za-z0-9._+-]*@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/,
	emailMaxLength: 100,
	fullNameRegex: /^[A-Za-z][A-Za-z\s'-]{1,79}$/,
		fullNameMinLength: 2,
		fullNameMaxLength: 80,
		usernameRegex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
		usernameMaxLength: 40,
	};

export const VALIDATION_MESSAGES = {
	invalidFullName:
	"Full name must be 2 to 80 characters and contain only letters, spaces, hyphens, or apostrophes.",
	invalidEmail:
	"Enter a valid email address (e.g. name.surname@gov.mt), maximum 100 characters.",
	invalidUsername: "Generated username did not meet formatting requirements.",
};
