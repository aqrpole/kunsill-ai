/* intake service just takes the user message and saves it
 */

import { withTransaction } from "../config/dbConfig.js";
import { generateCaseId }  from "../utils/idGenerator.js";
import { detectLanguage }  from "../utils/languageDetector.js";
import {
  resolveCouncilCode,
  getMaltaDateKey,
  getNextDailySeq,
} from "../models/counter.js";
import { insertCase }      from "../models/case.js";
import { addHistoryEntry } from "../models/caseHistory.js";

import { intakeMessages,
  getAckMessage,}          from "../utils/messageConstant.js";

export async function createCitizenCase ({
	council,
	channel,
	citizenName,
	contact,
	message,
	externalRef = null,
}) {
	const cleanMessage = typeof message === "string" ? message.trim() : "";

	if (!cleanMessage) {
		const err = new Error (intakeMessages.validation.messageRequired);
		err.status = 400;
		throw err;
	}

	const resolvedCouncil = council || "Santa Lucija";
	const councilCode     = resolveCouncilCode(resolvedCouncil);
	const resolvedName    = (citizenName || "").trim() || "Anonymous";
	const resolvedContact = (contact || "").trim() || "Not provided";
	const langMeta        = detectLanguage(cleanMessage, { maxChars: 300 });
	const now             = new Date();
	const dateKey         = getMaltaDateKey (now);

	const savedCase = await withTransaction (async (client) => {
		const dailySeq = await getNextDailySeq (client, councilCode, dateKey);
		const caseId = generateCaseId ({
			council: resolvedCouncil,
			channel,
			dailySeq,
			date: now,
		});

		const created = await insertCase(client, {
			id: caseId,
			councilCode,
			council: resolvedCouncil,
			channel,
			citizenName: resolvedName,
			contact: resolvedContact,
			message: cleanMessage,
			language: langMeta.language,
			languageMeta: langMeta,
			externalRef,
		});

		await addHistoryEntry(client, {
			caseId: created.id,
			fromStatus: null,
			toStatus: "NEW",
			actorType: "CITIZEN",
			actorName: resolvedName,
			entryType: "SUBMISSION",
			message: cleanMessage,
			metadata: { channel, language: langMeta.language },
		});

		return created;
	});

	return {
		case: savedCase,
		"ack": getAckMessage (langMeta.language),
	};
}
