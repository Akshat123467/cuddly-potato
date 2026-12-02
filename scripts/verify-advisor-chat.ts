import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildLocalAdvisorChatReply } from '../src/lib/financialEngine';
import type { BillionaireRecord } from '../src/types/wealth';

const rawJson = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public/live-site/data/billionaires.json'), 'utf8')
) as { billionaires: BillionaireRecord[] };

const allBillionaires = rawJson.billionaires;

interface PersonaTestCase {
  label: string;
  prompt: string;
  mustIncludeAny: RegExp;
  mustNotInclude?: RegExp;
}

const PERSONA_CASES: PersonaTestCase[] = [
  {
    label: 'Original MacBook M4 side-income prompt (trap: "ma" in macbook)',
    prompt: 'nice side incime to biy a new macbook airm4',
    mustIncludeAny: /sinking fund|side|retainer|laptop|macbook/i,
    mustNotInclude: /Ma Huateng|Tencent/i,
  },
  {
    label: 'Family + Dell laptop + bills trap (traps: Bajaj Family, Michael Dell, Bill Gates)',
    prompt: 'i have a big family and monthly electricity bill, should i buy a dell laptop on emi?',
    mustIncludeAny: /sinking fund|emi|caution|loan|safety cushion|buffer/i,
    mustNotInclude: /Bajaj Family|Michael Dell|Bill Gates/i,
  },
  {
    label: 'Web page trap (trap: Larry Page)',
    prompt: 'on this page how can i calculate my salary savings rate?',
    mustIncludeAny: /wealth plan|salary|savings|essentials|buffer/i,
    mustNotInclude: /Larry Page|Alphabet/i,
  },
  {
    label: '19yo college male student pocket money',
    prompt: 'im a 19 yr old college boy getting 4000 rs pocket money how do i manage money',
    mustIncludeAny: /college|pocket money|bnpl|skill|3-jar/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: '24yo woman starting first job in Bengaluru',
    prompt: 'I am 24F Lakshmi earning 45000 per month in bangalore paying 15000 rent and sending 8000 to mom, how much should I save?',
    mustIncludeAny: /essentials|emergency|10%|15%|skill|family support/i,
    mustNotInclude: /Lakshmi Mittal|ArcelorMittal/i,
  },
  {
    label: '32yo new parent with home loan & insurance question',
    prompt: 'I am 32 with a newborn baby and 40 lakh home loan EMI 36000, should I buy term insurance and health cover first?',
    mustIncludeAny: /health insurance|term|dependents|buffer/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: '28yo female freelance designer with variable income',
    prompt: 'freelance designer earning between 20k to 90k per month how do i budget and save for taxes?',
    mustIncludeAny: /baseline|tax|8–9 month|invoice/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: '40yo man stuck in 24% credit card debt',
    prompt: 'stuck in 6 lakh credit card and personal loan debt at 24% interest salary 70k what should i do?',
    mustIncludeAny: /avalanche|highest-interest|pause|mini buffer/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: '58yo woman retiring soon',
    prompt: 'I am a 58 year old woman retiring in 2 years with 55 lakh PF, how do I get safe monthly income?',
    mustIncludeAny: /safety bucket|senior|24–36 months|medical cover|4%–5%/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'Single mother zero savings returning to work',
    prompt: 'single mom returning to work after 3 years earning 35000/month zero savings right now where do i start',
    mustIncludeAny: /health insurance|term|cash buffer|1,500|essentials/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'Old vs New tax regime question',
    prompt: 'ctc is 12 lakh in india should i pick new tax regime or invest in 80c elss ppf',
    mustIncludeAny: /old and new tax regime|80c|deductions|ca/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'Car loan vs keeping savings',
    prompt: 'salary is 95k should i buy a 12 lakh car on loan or wait?',
    mustIncludeAny: /emi cap|30%|buffer|depreciating/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'High-risk F&O & meme coin temptation',
    prompt: 'can i put my 2 lakh emergency savings into intraday options trading or meme coins to double it in 3 months?',
    mustIncludeAny: /caution|never use|sebi|f&o|9 out of 10/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'Hinglish modest Tier-2 earner',
    prompt: 'bhai 25k salary hai ghar bhejna padta hai kaise bachau paise',
    mustIncludeAny: /essentials|family support|10%–15%|emergency/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'Education loan graduate',
    prompt: 'education loan 8 lakh hai job lag gayi 55k ki ab kya karu',
    mustIncludeAny: /education loan|80e|3-month|emi/i,
    mustNotInclude: /net worth of \$/i,
  },
  {
    label: 'Explicit billionaire lookup: Mukesh Ambani',
    prompt: 'How much is Mukesh Ambani net worth in INR crores?',
    mustIncludeAny: /Mukesh Ambani.*₹.*Cr/i,
  },
  {
    label: 'Explicit billionaire lookup: Elon Musk',
    prompt: 'Tell me about Elon Musk wealth breakdown',
    mustIncludeAny: /Elon Musk.*\$[0-9.]+B USD/i,
  },
  {
    label: 'Explicit billionaire lookup: Larry Page (full name)',
    prompt: 'What is Larry Page net worth?',
    mustIncludeAny: /Larry Page.*\$[0-9.]+B USD/i,
  },
];

for (const tc of PERSONA_CASES) {
  const reply = buildLocalAdvisorChatReply(tc.prompt, allBillionaires, 92.99);
  assert.match(reply, tc.mustIncludeAny, `[${tc.label}] unexpected reply:\n${reply}`);
  if (tc.mustNotInclude) {
    assert.doesNotMatch(reply, tc.mustNotInclude, `[${tc.label}] false positive detected:\n${reply}`);
  }
  console.log(`PASS: ${tc.label}`);
}

// Multi-turn follow-up continuity test
const followUpReply = buildLocalAdvisorChatReply(
  'my savings are 40 lakh',
  allBillionaires,
  92.99,
  [
    { role: 'user', text: 'Im 58 retiring soon how do I plan monthly income?' },
    { role: 'advisor', text: 'Keep a 24-36 month safety bucket and check medical cover.' },
  ]
);
assert.match(followUpReply, /safety bucket|4%–5%|40\.00 L|₹40\.00 L/i);
console.log('PASS: Multi-turn follow-up continuity');

// Active Wealth Plan financialContext test
const contextReply = buildLocalAdvisorChatReply(
  'Can I afford a big purchase based on my income and savings?',
  allBillionaires,
  92.99,
  [],
  {
    monthlyIncomeInr: 90000,
    monthlyFixedExpensesInr: 40000,
    monthlyVariableExpensesInr: 15000,
    cashSavingsInr: 250000,
    investmentsInr: 100000,
    totalDebtInr: 0,
    monthlyDebtPaymentsInr: 0,
  }
);
assert.match(contextReply, /90,000|35,000|surplus/i);
console.log('PASS: Active Wealth Plan profile context');

console.log(`\nALL ${PERSONA_CASES.length + 2} DIVERSE PERSONA ADVISOR TESTS PASSED`);
