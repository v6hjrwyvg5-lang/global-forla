// Client-safe constants shared by server and client components.

export type Status = "draft" | "reviewed" | "verified";
export type Role = "user" | "editor" | "admin";

export const CATS = [
  { th: "ผักและสมุนไพร", en: "VEGETABLES & HERBS" },
  { th: "ไม้ผล", en: "FRUIT TREES" },
  { th: "ไม้ยืนต้น", en: "TREES" },
  { th: "ไม้ดอก", en: "FLOWERING PLANTS" },
  { th: "ไม้ในบ้าน", en: "HOUSEPLANTS" },
  { th: "พืชไร่", en: "FIELD CROPS" },
] as const;

export const LIGHTS = ["แดดจัด", "แดดรำไร", "แสงกระจาย/ในร่ม"];
export const DIFFS = ["ง่าย", "ปานกลาง", "ต้องใส่ใจ"];

export const STATUS: Record<Status, { label: string; bg: string; fg: string; bd: string; icon: string }> = {
  draft: { label: "ฉบับร่าง", bg: "#DFE3D0", fg: "#1F331D", bd: "#A4AC86", icon: "●" },
  reviewed: { label: "ตรวจแล้ว", bg: "#A4AC86", fg: "#1F331D", bd: "#A4AC86", icon: "●" },
  verified: { label: "ยืนยันแล้ว", bg: "#2D4A2B", fg: "#FAF9F6", bd: "#2D4A2B", icon: "✓" },
};
export const STATUS_KEYS: Status[] = ["draft", "reviewed", "verified"];

export const ROLE_LABEL: Record<Role, string> = { user: "ผู้ใช้", editor: "บรรณาธิการ", admin: "ผู้ดูแลระบบ" };

export const FEATURED = [
  "Mangifera indica", "Durio zibethinus", "Ocimum tenuiflorum", "Nelumbo nucifera",
  "Jasminum sambac", "Monstera deliciosa", "Tectona grandis", "Oryza sativa",
];

export const PIPELINE = [
  ["01", "SOURCE", "บันทึกแหล่งอ้างอิงทุกข้อเท็จจริง"],
  ["02", "NORMALIZE", "ตรวจชื่อวิทยาศาสตร์และ synonym"],
  ["03", "REVIEW", "ผู้ดูแลตรวจและให้สถานะ"],
  ["04", "VERSION", "เก็บประวัติแก้ไข ย้อนกลับได้"],
] as const;

export const GLOSSARY = [
  { th: "ชื่อวิทยาศาสตร์", en: "Scientific name", def: "ชื่อสากลสองส่วน คือสกุลและคำระบุชนิด เขียนเป็นตัวเอียงเสมอ เช่น Mangifera indica" },
  { th: "ชื่อพ้อง", en: "Synonym", def: "ชื่อวิทยาศาสตร์อื่นที่เคยใช้เรียกพืชชนิดเดียวกัน ต้องตรวจให้ตรงกับชื่อที่ยอมรับในปัจจุบัน" },
  { th: "อนุกรมวิธาน", en: "Taxonomy", def: "ระบบจัดลำดับสิ่งมีชีวิตเป็นลำดับขั้น เช่น อาณาจักร วงศ์ สกุล และชนิด" },
  { th: "วงศ์", en: "Family", def: "กลุ่มของสกุลที่มีลักษณะร่วมกัน ชื่อวงศ์พืชมักลงท้ายด้วย -aceae" },
  { th: "สกุล", en: "Genus", def: "กลุ่มของชนิดที่ใกล้ชิดกัน เป็นคำแรกของชื่อวิทยาศาสตร์" },
  { th: "ไม้ล้มลุก", en: "Herbaceous plant", def: "พืชที่ลำต้นอ่อน ไม่มีเนื้อไม้ มักมีอายุสั้น" },
  { th: "ไม้ยืนต้น", en: "Tree", def: "พืชมีเนื้อไม้ ลำต้นเดี่ยวชัดเจน อายุหลายปี" },
  { th: "แดดรำไร", en: "Partial shade", def: "แสงแดดที่ส่องผ่านร่มเงาบางส่วน หรือได้แดดเพียงครึ่งวัน" },
  { th: "แสงกระจาย", en: "Bright indirect light", def: "แสงสว่างที่ไม่โดนแดดส่องตรง เช่น ข้างหน้าต่างที่มีม่านบาง" },
  { th: "ปักชำ", en: "Cutting", def: "การตัดกิ่ง ลำต้น หรือใบไปปักในวัสดุปลูกให้ออกรากเป็นต้นใหม่" },
  { th: "ทาบกิ่ง", en: "Approach grafting", def: "การเชื่อมกิ่งพันธุ์ดีเข้ากับต้นตอ ขณะที่ทั้งสองยังมีรากของตัวเอง" },
  { th: "เสียบยอด", en: "Cleft grafting", def: "การนำยอดพันธุ์ดีไปเสียบบนต้นตอที่ตัดยอดออก ให้เนื้อเยื่อเชื่อมกัน" },
  { th: "ติดตา", en: "Budding", def: "การนำตาจากพันธุ์ดีไปติดบนต้นตอ ให้ตาเจริญเป็นกิ่งใหม่" },
  { th: "ตอนกิ่ง", en: "Air layering", def: "การทำให้กิ่งออกรากขณะยังติดกับต้นแม่ แล้วจึงตัดไปปลูก" },
  { th: "แยกกอ", en: "Division", def: "การแบ่งกอหรือเหง้าที่มีรากออกเป็นหลายส่วนไปปลูกใหม่" },
  { th: "ดินร่วน", en: "Loam", def: "ดินที่มีทราย ทรายแป้ง และดินเหนียวสมดุล ระบายน้ำดีและเก็บความชื้นได้" },
  { th: "ค่า pH ดิน", en: "Soil pH", def: "ค่าความเป็นกรด–ด่างของดิน พืชส่วนใหญ่ชอบช่วง 6–7" },
  { th: "ปุ๋ยคอก", en: "Manure", def: "ปุ๋ยอินทรีย์จากมูลสัตว์ ควรหมักให้ย่อยสลายก่อนใช้" },
  { th: "เชื้อรา", en: "Fungal disease", def: "สาเหตุโรคพืชที่พบบ่อย เช่น ราแป้งและแอนแทรคโนส มักระบาดเมื่อชื้นสูง" },
  { th: "เพลี้ย", en: "Aphids / Hoppers", def: "แมลงปากดูดขนาดเล็ก ดูดน้ำเลี้ยงจากพืชและอาจเป็นพาหะนำโรค" },
];

export const SLOT_RE = /^[a-z0-9][a-z0-9-]{0,80}$/;

/** Card-level summary of a plant — what lists and cards need. */
export type CardData = {
  id: string;
  name_th: string;
  name_en: string;
  sci: string;
  family: string;
  category: string;
  light: string;
  difficulty: string;
  status: Status;
  img?: string; // resolved URL of main image, if uploaded
};

export type Source = { title: string; url?: string };
export type Disease = { name: string; symptoms: string; treatment: string; note?: string | null };

export type Plant = {
  id: string;
  name_th: string;
  name_en: string;
  scientific_name: string;
  family: string;
  category: string;
  light: string;
  difficulty: string;
  origin: string;
  size: string;
  watering_summary: string;
  history: string;
  appearance: string;
  where_found: string;
  how_to_plant: string[];
  care_light: string;
  care_water: string;
  care_soil: string;
  care_fertilizer: string;
  care_temperature: string;
  propagation: string;
  notes: string | null;
  diseases: Disease[];
  verification_status: Status;
  verification_note: string;
  sources: Source[];
  recorded_date: string;
};

/** Fields an editor may change from the admin form. */
export const EDITABLE_TEXT: [keyof Plant, string, "input" | "textarea"][] = [
  ["name_th", "ชื่อไทย", "input"],
  ["name_en", "ชื่ออังกฤษ", "input"],
  ["scientific_name", "ชื่อวิทยาศาสตร์", "input"],
  ["family", "วงศ์", "input"],
  ["category", "หมวด", "input"],
  ["light", "แสง", "input"],
  ["difficulty", "ความยาก", "input"],
  ["size", "ขนาด", "input"],
  ["watering_summary", "น้ำ (สรุป)", "input"],
  ["origin", "ถิ่นกำเนิด", "input"],
  ["history", "ประวัติ", "textarea"],
  ["appearance", "ลักษณะ", "textarea"],
  ["where_found", "แหล่งที่พบ", "textarea"],
  ["care_light", "การดูแล · แสง", "textarea"],
  ["care_water", "การดูแล · น้ำ", "textarea"],
  ["care_soil", "การดูแล · ดิน", "textarea"],
  ["care_fertilizer", "การดูแล · ปุ๋ย", "textarea"],
  ["care_temperature", "การดูแล · อุณหภูมิ", "textarea"],
  ["propagation", "การขยายพันธุ์", "textarea"],
  ["notes", "หมายเหตุและข้อควรระวัง", "textarea"],
];
