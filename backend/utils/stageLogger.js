function sanitizeForLog (value) {
	if (Array.isArray(value) && value.length > 10 && typeof value[0] === "number") {
		const preview = value.slice(0, 4).map((n) => Number(n.toFixed(4)));
		return `Vector(${value.length}) [${preview.join(", ")}, ...]`;
	}
	if (Array.isArray(value)) {
		return value.map(sanitizeForLog);
	}
	if (value && typeof value === "object" && !(value instanceof Date)) {
		const clean = {};
		for (const [k, v] of Object.entries(value)) {
			clean[k] = sanitizeForLog(v);
		}
		return clean;
	}
	return value;
}

export function logStageInput (stage, data) {
	const ts = new Date().toISOString();
	console.log (`\n[${ts}] >>> [${stage}] INPUT:`);
	console.log (JSON.stringify(sanitizeForLog(data), null, 2));
}

export function logStageOutput (stage, data) {
	const ts = new Date().toISOString();
	console.log (`[${ts}] <<< [${stage}] OUTPUT:`);
	console.log (JSON.stringify(sanitizeForLog(data), null, 2));
}

export function logStageError (stage, err) {
	const ts = new Date().toISOString();
	console.error (`[${ts}] !!! [${stage}] ERROR: ${err.message}`);
}
