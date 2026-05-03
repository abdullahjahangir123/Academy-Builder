import { Router } from "express";
import { db } from "@workspace/db";
import { instituteInfoTable } from "@workspace/db";

const router = Router();

router.post("/chat", async (req, res) => {
  const message = String(req.body?.message ?? "").trim().toLowerCase();
  const [info] = await db.select().from(instituteInfoTable).limit(1);

  const phone = info?.phone ?? "contact our office";
  const address = info?.address ?? "AI Academy campus";
  const hours = info?.hours ?? "Monday to Saturday, 9:00 AM to 7:00 PM";

  let reply = `I'm not sure about that. Please call us at ${phone} or visit our Contact page for more information.`;

  if (/(hello|hi|assalam|salam)/.test(message)) {
    reply = "Assalam-o-Alaikum! Welcome to AI Academy. I'm here to help you. You can ask me about our courses, fees, location, or admission process.";
  } else if (/(course|courses|offer)/.test(message)) {
    reply = "We offer 6 courses: Web Development (6 months, Rs.25,000), Data Science (4 months, Rs.20,000), UI/UX Design (3 months, Rs.15,000), Digital Marketing (2 months, Rs.12,000), Mobile App Development (5 months, Rs.22,000), and AI & Machine Learning (6 months, Rs.30,000). Which one interests you?";
  } else if (/(address|location|where)/.test(message)) {
    reply = `AI Academy is located at ${address}. You can also reach us at ${phone}.`;
  } else if (/(enroll|admission|register)/.test(message)) {
    reply = 'Enrollment is simple! Click "Enroll Now" on the homepage or visit our Courses page. You can also call us directly for in-person admission.';
  } else if (/(timing|hours|open|time)/.test(message)) {
    reply = `We are open ${hours}. Sunday classes available for some courses.`;
  } else if (/(price|fee|cost|payment)/.test(message)) {
    reply = "Our courses range from Rs.12,000 to Rs.30,000 depending on duration. We also offer installment payment plans. Contact us for details.";
  }

  res.json({ reply });
});

export default router;
