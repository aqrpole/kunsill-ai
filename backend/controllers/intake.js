import { createCitizenCase }       from "../services/intakeService.js";
import { getChannelLoggedMessage } from "../utils/messageConstant.js";

function extractBaseFields(body) {
  return {
    council: body.council,
    citizenName: body.citizenName || body.citizen_name,
    contact: body.contact,
    message: body.message,
  };
}

export async function handleWebIntake (req, res) {
	console.log ("-----------in----------", req.body);
	try {
	const result = await createCitizenCase ({
		...extractBaseFields (req.body),
		channel: "web",
	});
	console.log ("-----------out----------", result);
	res.status (200).json ({ message: getChannelLoggedMessage ("web"), ...result });
	}
	catch (error) {
		console.error (error);
		return res.status (500).json({
			success: false,
			message: "Internal Server Error handleWebIntake",
		});
	}
}

export async function handleWalkinIntake(req, res) {
  const staffId = req.body.staffId || req.body.staff_id;
  const result = await createCitizenCase({
    ...extractBaseFields(req.body),
    channel: "walkin",
    externalRef: staffId ? `counterStaff:${staffId}` : "counterWalkin",
  });
  res.status(200).json({ message: "Walk-in request logged", ...result });
}

export async function handlePhoneIntake(req, res) {
  const callDuration = req.body.callDuration || req.body.call_duration;
  const result = await createCitizenCase({
    ...extractBaseFields(req.body),
    channel: "phone",
    externalRef: callDuration ? `callSec:${callDuration}` : "phoneLog",
  });
  res.status(200).json({ message: "Phone request logged", ...result });
}

export async function handleEmailIntake(req, res) {
  const { from, subject, body, message, messageId, message_id } = req.body;
  const textBody = body || message || "";
  const combined = subject ? `[Subject: ${subject}] ${textBody}` : textBody;

  const result = await createCitizenCase({
    council: req.body.council,
    channel: "email",
    citizenName: req.body.citizenName || req.body.citizen_name || from,
    contact: from || req.body.contact,
    message: combined,
    externalRef: messageId || message_id || null,
  });
  res.status(200).json({ message: "Email request logged", ...result });
}
