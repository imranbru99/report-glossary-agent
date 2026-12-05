export const SAMPLE_REPORT = `FINDINGS
Mild edema is present at the right base. A 6 mm nodule is described in the left upper lobe. A small pleural effusion is noted. The opacity is smaller than on the prior typed note. The lesion is called benign. Surrounding tissue is described as edematous. A hypodense focus is mentioned and left unchanged by this desk.

IMPRESSION
Mild atelectasis. There is stenosis of the described segment.`;

export const SEEDED_TERMS = [
  {
    word: "edema",
    plain: "swelling from fluid in the tissue the report names",
    note: "Whole word only. edematous stays as written.",
  },
  {
    word: "nodule",
    plain: "a small rounded area the report describes",
    note: "The plural nodules is a different word and stays as written.",
  },
  {
    word: "benign",
    plain: "a word your clinician must interpret",
    note: "Do not expand this into a statement about cancer.",
  },
  {
    word: "effusion",
    plain: "fluid the report says has collected in a space",
    note: "Names the word. Does not measure the fluid.",
  },
  {
    word: "opacity",
    plain: "a patch the report says looks denser than nearby tissue",
    note: "Describes the written word. Does not read the image.",
  },
  {
    word: "lesion",
    plain: "an area the report points out; the word alone does not name a disease",
    note: "Leave disease names that are not in the glossary untouched.",
  },
  {
    word: "atelectasis",
    plain: "a portion of lung the report says is not fully expanded",
    note: "Plain wording for the stored term only.",
  },
  {
    word: "stenosis",
    plain: "a narrowing the report describes",
    note: "Does not grade the narrowing.",
  },
] as const;
