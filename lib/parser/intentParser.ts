import { ExpenseCategory, LanguageCode, ParsedIntentType, ProposedTransaction } from '@/types';

// Normalized category mapping
const CATEGORY_MAP: Record<string, ExpenseCategory> = {
  milk: 'milk_ingredients',
  dairy: 'milk_ingredients',
  curd: 'milk_ingredients',
  sugar: 'milk_ingredients',
  tea: 'stock_purchase',
  coffee: 'stock_purchase',
  biscuit: 'stock_purchase',
  stock: 'stock_purchase',
  goods: 'stock_purchase',
  transport: 'transport',
  auto: 'transport',
  petrol: 'transport',
  diesel: 'transport',
  fare: 'transport',
  electric: 'electricity',
  power: 'electricity',
  current: 'electricity',
  bill: 'electricity',
  rent: 'rent',
  room: 'rent',
  shop: 'rent',
  salary: 'salary',
  worker: 'salary',
  wages: 'salary',
  gas: 'miscellaneous',
  cup: 'stock_purchase',
  cups: 'stock_purchase',
};

// Known common customer names for fallback
const KNOWN_CUSTOMERS = ['ravi', 'suresh', 'lakshmi', 'anand', 'rajesh', 'ramesh', 'priya', 'venkat', 'kumar', 'anil'];

// Extract number from English/Telugu/Hindi digits
export function extractAmount(text: string): number | null {
  // Convert Eastern Arabic / Devanagari / Telugu digits to standard ASCII if present
  const devanagariDigits: Record<string, string> = {
    '०':'0', '१':'1', '२':'2', '३':'3', '४':'4', '५':'5', '६':'6', '७':'7', '८':'8', '९':'9',
  };
  const teluguDigits: Record<string, string> = {
    '౦':'0', '౧':'1', '౨':'2', '౩':'3', '౪':'4', '౫':'5', '౬':'6', '౭':'7', '౮':'8', '౯':'9',
  };

  let normalized = text;
  for (const [k, v] of Object.entries(devanagariDigits)) {
    normalized = normalized.replaceAll(k, v);
  }
  for (const [k, v] of Object.entries(teluguDigits)) {
    normalized = normalized.replaceAll(k, v);
  }

  // Look for patterns like ₹ 500, 500 rupees, 500 rs, 500/-, 500 రూపాయలు, 500 रुपये, or just 500
  const match = normalized.match(/(?:(?:₹|rs\.?|rupees|రూపాయలు|రూపాయల|रुपये|रुपया)\s*)?(\d+(?:\.\d+)?)(?:\s*(?:₹|rs\.?|rupees|రూపాయలు|రూపాయల|रुपये|रुपया|\/-))?/i);
  if (match && match[1]) {
    const val = parseFloat(match[1]);
    return isNaN(val) ? null : val;
  }
  return null;
}

// Extract quantity and unit
export function extractQuantityAndUnit(text: string): { quantity: number; unit: string } | null {
  const match = text.match(/(\d+(?:\.\d+)?)\s*(litres?|liters?|ltr|లీటర్ల?|लीटर|kg|kgs|కిలో|किलो|packets?|packs?|ప్యాకెట్|पैकेट|pieces?|cups?|పిసెస్?|పీస్)/i);
  if (match) {
    const qty = parseFloat(match[1]);
    let rawUnit = match[2].toLowerCase();
    let unit = 'units';
    if (rawUnit.includes('lit') || rawUnit.includes('లీటర్') || rawUnit.includes('लीटर')) unit = 'litres';
    else if (rawUnit.includes('kg') || rawUnit.includes('కిలో') || rawUnit.includes('किलो')) unit = 'kg';
    else if (rawUnit.includes('pack') || rawUnit.includes('ప్యాకెట్') || rawUnit.includes('पैकेट')) unit = 'packets';
    else if (rawUnit.includes('piece') || rawUnit.includes('cup') || rawUnit.includes('పీస్')) unit = 'pieces';
    return { quantity: qty, unit };
  }
  return null;
}

// Clean and tokenize sub-phrases
export function splitUtterances(input: string): string[] {
  // Normalize whitespace
  let clean = input.trim();
  // Split on commas, periods, semicolons, 'and', Telugu 'మరియు', Hindi 'और' / 'तथा'
  const parts = clean.split(/[,;\n]+|\b(?:and|aur|మరియు|तथा|और)\b/i);
  return parts.map((p) => p.trim()).filter((p) => p.length > 0);
}

// Determine intent for a single statement
export function parseSingleStatement(phrase: string, defaultLanguage: LanguageCode = 'te'): ProposedTransaction | { isQuery: true; queryType: string; target?: string } {
  const lower = phrase.toLowerCase();

  // 1. QUERY DETECTION
  // Daily summary / How did I do today?
  if (
    /how\s*(did\s*i\s*do|was\s*today|much\s*profit|much\s*net)/i.test(lower) ||
    /ఈరోజు\s*(ఎలా\s*ఉంది|లాభం|మొత్తం)/i.test(lower) ||
    /आज\s*(कैसा\s*रहा|मुनाफा|हिसाब)/i.test(lower)
  ) {
    return { isQuery: true, queryType: 'daily_performance' };
  }
  // How much sales today?
  if (
    /how\s*much.*(sell|sold|sale)/i.test(lower) ||
    /(ఎంత|ఎన్ని).*(అమ్మకాలు|సేల్స్)/i.test(lower) ||
    /(कितनी|कितना).*(बिक्री|सेल)/i.test(lower)
  ) {
    return { isQuery: true, queryType: 'today_sales' };
  }
  // How much spent / expenses today?
  if (
    /how\s*much.*(spend|spent|expense)/i.test(lower) ||
    /(ఎంత|ఖర్చు).*(ఖర్చు)/i.test(lower) ||
    /(कितना).*(खर्च)/i.test(lower)
  ) {
    return { isQuery: true, queryType: 'today_expenses' };
  }
  // Who owes me money / pending credit
  if (
    /who\s*owes|pending\s*credit|who\s*owes\s*me\s*the\s*most/i.test(lower) ||
    /ఎవరు.*(అప్పు|బాకీ)/i.test(lower) ||
    /किस.*(उधार|बाकी)/i.test(lower)
  ) {
    return { isQuery: true, queryType: 'pending_credit' };
  }
  // Customer balance query (e.g. "Show Ravi's balance", "How much does Ravi owe?", "How much did Ravi pay?")
  const custQueryMatch = lower.match(/(?:show|what\s*is|how\s*much.*(?:owe|balance|due|pay|paid))\s*([a-z\u0C00-\u0C7F\u0900-\u097F]+)/i);
  if (custQueryMatch && !/sale|expense|spent|stock|milk|sugar/i.test(custQueryMatch[1])) {
    return { isQuery: true, queryType: 'customer_balance', target: custQueryMatch[1].trim() };
  }
  // Stock queries (e.g. "What stock is low?", "How much milk is left?", "Show low stock")
  if (/low\s*stock|stock\s*is\s*low|తక్కువ\s*స్టాక్|कम\s*स्टॉक/i.test(lower)) {
    return { isQuery: true, queryType: 'low_stock' };
  }
  if (/how\s*much\s*([a-z]+)\s*(is\s*left|left|remaining)/i.test(lower) || /ఎంత\s*([a-z\u0C00-\u0C7F]+)\s*మిగిలి/i.test(lower)) {
    const itemMatch = lower.match(/how\s*much\s*([a-z]+)\s*(?:is\s*left|left|remaining)/i);
    return { isQuery: true, queryType: 'item_stock', target: itemMatch ? itemMatch[1].trim() : undefined };
  }
  if (/how\s*were\s*sales\s*this\s*week|weekly\s*sales/i.test(lower)) {
    return { isQuery: true, queryType: 'weekly_sales' };
  }

  // 2. STOCK INCREASE (e.g., "Add 10 litres of milk", "Bought 5 kg sugar", "Add 20 biscuit packets")
  if (
    /(?:add|bought|purchased|తీసుకున్నా|జోడించు|जोड़ो|खरीदा)\s*.*(?:litre|kg|packet|pack|cup|piece|milk|sugar|tea|biscuit)/i.test(lower) ||
    /(?:litre|kg|packet|pack|cup|piece).*(?:add|bought|purchased|జోడించు|जोड़ो)/i.test(lower)
  ) {
    const qtyUnit = extractQuantityAndUnit(lower);
    let itemName = 'Inventory Item';
    if (/milk|పాలు|दूध/i.test(lower)) itemName = 'Milk';
    else if (/sugar|చక్కెర|चीनी/i.test(lower)) itemName = 'Sugar';
    else if (/tea|టీ|చాయ్/i.test(lower)) itemName = 'Tea powder';
    else if (/biscuit|బిస్కెట్|बिस्कुट/i.test(lower)) itemName = 'Biscuits';
    else if (/cup|కప్పు|कप/i.test(lower)) itemName = 'Paper cups';

    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'stock_in',
      quantity: qtyUnit?.quantity,
      unit: qtyUnit?.unit || 'units',
      item: itemName,
      description: `Stock added: ${qtyUnit?.quantity || ''} ${qtyUnit?.unit || ''} ${itemName}`.trim(),
      confidence: 0.9,
      validationStatus: qtyUnit?.quantity ? 'valid' : 'needs_clarification',
      clarificationPrompt: qtyUnit?.quantity ? undefined : 'How much quantity did you add?',
    };
  }

  // 3. STOCK DECREASE (e.g. "Reduce 2 packets", "3 kg rice sold", "Used 2 litres of milk")
  if (
    /(?:reduce|decrease|used|sold|తగ్గించు|వాడాను|कम\s*करो|इस्तेमाल)/i.test(lower) &&
    /(?:litre|kg|packet|pack|cup|piece|milk|sugar|tea|biscuit|rice)/i.test(lower)
  ) {
    const qtyUnit = extractQuantityAndUnit(lower);
    let itemName = 'Inventory Item';
    if (/milk|పాలు|दूध/i.test(lower)) itemName = 'Milk';
    else if (/sugar|చక్కెర|चीनी/i.test(lower)) itemName = 'Sugar';
    else if (/tea|టీ|చాయ్/i.test(lower)) itemName = 'Tea powder';
    else if (/biscuit|బిస్కెట్|बिस्कुट/i.test(lower)) itemName = 'Biscuits';
    else if (/cup|కప్పు|कप/i.test(lower)) itemName = 'Paper cups';
    else if (/rice|బియ్యం|चावल/i.test(lower)) itemName = 'Rice';

    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'stock_out',
      quantity: qtyUnit?.quantity,
      unit: qtyUnit?.unit || 'units',
      item: itemName,
      description: `Stock reduced: ${qtyUnit?.quantity || ''} ${qtyUnit?.unit || ''} ${itemName}`.trim(),
      confidence: 0.9,
      validationStatus: qtyUnit?.quantity ? 'valid' : 'needs_clarification',
      clarificationPrompt: qtyUnit?.quantity ? undefined : 'How much quantity was used or reduced?',
    };
  }

  // 4. REPAYMENT (e.g. "Ravi paid me 100", "Ravi returned 100", "Received 100 from Ravi", "రవి 100 తిరిగి ఇచ్చాడు", "रवि ने 100 वापस दिए")
  if (
    /(?:paid\s*me|returned|received.*from|తిరిగి\s*ఇచ్చాడు|వాపస్\s*దియే|वापस\s*दिए|से\s*मिले)/i.test(lower) ||
    (/(?:paid|ఇచ్చాడు|दिया)/i.test(lower) && !/sales?|అమ్మకాలు|बिक्री/i.test(lower) && /(?:ravi|suresh|lakshmi|anand|[a-z]+)\s*(?:paid|returned|gave)/i.test(lower))
  ) {
    const amount = extractAmount(lower);
    // Find customer name
    let customerName = extractCustomerName(phrase);
    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'repayment',
      amount: amount || undefined,
      customer: customerName,
      description: `Repayment received from ${customerName || 'customer'}`,
      confidence: 0.92,
      validationStatus: (amount && customerName) ? 'valid' : 'needs_clarification',
      clarificationPrompt: !amount
        ? `I heard a repayment from ${customerName || 'customer'}. What was the amount?`
        : !customerName
        ? `I heard repayment of ₹${amount}. Which customer paid?`
        : undefined,
    };
  }

  // 5. CUSTOMER CREDIT (e.g. "Ravi owes me 200", "Ravi took goods worth 200", "Give Ravi 200 credit", "రవి 200 అప్పు", "రవి కి 200 credit ఇచ్చాను", "रवि को 200 उधार")
  if (
    /owes\s*me|took\s*goods|give.*credit|credit.*ఇచ్చాను|అప్పు|ఉధార్|उधार|బాకీ|बाकी/i.test(lower) ||
    (/(?:credit|khata|खाता)/i.test(lower) && !/sale|expense/i.test(lower))
  ) {
    const amount = extractAmount(lower);
    const customerName = extractCustomerName(phrase);
    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'credit',
      amount: amount || undefined,
      customer: customerName,
      description: `Credit given to ${customerName || 'customer'}`,
      confidence: 0.95,
      validationStatus: (amount && customerName) ? 'valid' : 'needs_clarification',
      clarificationPrompt: !amount
        ? `I heard credit for ${customerName || 'customer'}. What is the credit amount?`
        : !customerName
        ? `I heard credit of ₹${amount}. Which customer owes this?`
        : undefined,
    };
  }

  // 6. EXPENSE (e.g. "Spent 100 on milk", "I paid 50 for transport", "100 expenses", "పాలు కోసం 100 ఖర్చు", "दूध के लिए 100 खर्च")
  if (
    /spent|expense|expenses|paid\s*\d+\s*for|cost|ఖర్చు|కోసం.*ఖర్చు|खर्च|के\s*लिए.*खर्च/i.test(lower) ||
    /on\s*(?:milk|transport|auto|petrol|diesel|electricity|rent|sugar|tea)/i.test(lower)
  ) {
    const amount = extractAmount(lower);
    // Determine category
    let category: ExpenseCategory = 'miscellaneous';
    for (const [key, cat] of Object.entries(CATEGORY_MAP)) {
      if (lower.includes(key)) {
        category = cat;
        break;
      }
    }
    if (/పాలు|दूध/i.test(lower)) category = 'milk_ingredients';
    if (/చక్కెర|चीनी/i.test(lower)) category = 'milk_ingredients';
    if (/టీ|चाय/i.test(lower)) category = 'stock_purchase';
    if (/కరెంట్|बिजली/i.test(lower)) category = 'electricity';
    if (/అద్దె|किराया/i.test(lower)) category = 'rent';
    if (/జీతం|वेतन/i.test(lower)) category = 'salary';

    const desc = extractExpenseDescription(phrase, category);

    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'expense',
      amount: amount || undefined,
      category,
      description: desc,
      confidence: 0.95,
      validationStatus: amount ? 'valid' : 'needs_clarification',
      clarificationPrompt: amount ? undefined : 'What was the expense amount?',
    };
  }

  // 7. SALE (e.g. "Today sales 500", "I sold 500 today", "500 rupees sales", "ఈరోజు 500 అమ్మకాలు", "आज 500 बिक्री हुई")
  if (
    /sale|sales|sold|earnings?|earning|income|అమ్మకాలు|అమ్మకం|సేల్స్|బిక్రీ|बिक्री|सेल|కమాయీ/i.test(lower) ||
    (/^today\s*\d+/i.test(lower) && !/expense|owe|spent/i.test(lower))
  ) {
    const amount = extractAmount(lower);
    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'sale',
      amount: amount || undefined,
      description: 'Daily sales recorded',
      confidence: 0.95,
      validationStatus: amount ? 'valid' : 'needs_clarification',
      clarificationPrompt: amount ? undefined : 'What was the sales amount?',
    };
  }

  // Fallback if number alone with no other context or ambiguous
  const loneAmount = extractAmount(lower);
  if (loneAmount) {
    return {
      id: 'prop_' + Math.random().toString(36).substring(2, 9),
      intent: 'unknown',
      amount: loneAmount,
      description: phrase,
      confidence: 0.4,
      validationStatus: 'needs_clarification',
      clarificationPrompt: `I heard ₹${loneAmount}. Was this a sale, an expense, or customer credit?`,
    };
  }

  return {
    id: 'prop_' + Math.random().toString(36).substring(2, 9),
    intent: 'unknown',
    description: phrase,
    confidence: 0.2,
    validationStatus: 'invalid',
    clarificationPrompt: "I didn't quite catch that. You can say 'Today 500 sales', 'Spent 100 on milk', or 'Ravi owes me 200'.",
  };
}

// Extract customer name helper
function extractCustomerName(phrase: string): string | undefined {
  // Check known customers first
  const lower = phrase.toLowerCase();
  for (const name of KNOWN_CUSTOMERS) {
    const reg = new RegExp(`\\b${name}\\b`, 'i');
    if (reg.test(lower)) {
      return name.charAt(0).toUpperCase() + name.slice(1);
    }
  }

  // Telugu patterns: "రవి కి 200", "రవి 200 అప్పు"
  const teluguMatch = phrase.match(/([^\x00-\x7F\s]+)\s*(?:కి|నుండి|దగ్గర)?\s*\d+/);
  if (teluguMatch && !/ఈరోజు|ఖర్చు|పాలు|అమ్మకాలు/.test(teluguMatch[1])) {
    return teluguMatch[1];
  }

  // Hindi patterns: "रवि को 200", "रवि ने 100"
  const hindiMatch = phrase.match(/([^\x00-\x7F\s]+)\s*(?:को|ने|से)?\s*\d+/);
  if (hindiMatch && !/आज|खर्च|दूध|बिक्री/.test(hindiMatch[1])) {
    return hindiMatch[1];
  }

  // English patterns: "Give Ravi 200", "Ravi owes", "from Ravi"
  const englishMatch = phrase.match(/(?:give|to|from)?\s*([A-Z][a-z]+)\s*(?:owes|took|paid|returned|\d+)/);
  if (englishMatch && !/Today|Sales|Expense|Spent|Milk|Sugar/i.test(englishMatch[1])) {
    return englishMatch[1];
  }

  const nameBeforeOwes = phrase.match(/([A-Za-z]+)\s+owes/i);
  if (nameBeforeOwes && !/Today|Who|Customer/i.test(nameBeforeOwes[1])) {
    return nameBeforeOwes[1].charAt(0).toUpperCase() + nameBeforeOwes[1].slice(1);
  }

  const nameBeforePaid = phrase.match(/([A-Za-z]+)\s+paid/i);
  if (nameBeforePaid && !/Today|I|Who/i.test(nameBeforePaid[1])) {
    return nameBeforePaid[1].charAt(0).toUpperCase() + nameBeforePaid[1].slice(1);
  }

  return undefined;
}

// Extract clean expense description
function extractExpenseDescription(phrase: string, category: ExpenseCategory): string {
  if (category === 'milk_ingredients') return 'Milk / Ingredients';
  if (category === 'transport') return 'Transport expense';
  if (category === 'electricity') return 'Electricity / Power bill';
  if (category === 'rent') return 'Shop rent';
  if (category === 'salary') return 'Salary / Wages';
  if (category === 'stock_purchase') return 'Stock inventory purchase';

  // Extract after "on" or "for"
  const match = phrase.match(/(?:on|for|కోసం|కే لیے)\s+([a-zA-Z\s]+)/i);
  if (match) {
    return match[1].trim();
  }
  return 'General expense';
}

// Master parser that handles single or multiple utterances in one sentence!
export function parseUtterance(rawTranscript: string, language: LanguageCode = 'te'): {
  proposals: ProposedTransaction[];
  query?: { queryType: string; target?: string };
  overallStatus: 'ready' | 'needs_clarification' | 'unrecognized';
  clarificationMessage?: string;
} {
  const chunks = splitUtterances(rawTranscript);
  const proposals: ProposedTransaction[] = [];
  let queryResult: { queryType: string; target?: string } | undefined = undefined;

  for (const chunk of chunks) {
    const res = parseSingleStatement(chunk, language);
    if ('isQuery' in res && res.isQuery) {
      queryResult = { queryType: res.queryType, target: res.target };
    } else if ('intent' in res) {
      proposals.push(res as ProposedTransaction);
    }
  }

  if (queryResult) {
    return {
      proposals: [],
      query: queryResult,
      overallStatus: 'ready',
    };
  }

  if (proposals.length === 0) {
    return {
      proposals: [],
      overallStatus: 'unrecognized',
      clarificationMessage: "I didn't quite catch that. Try saying: 'Today 500 sales, 100 expenses, Ravi owes me 200'",
    };
  }

  const needsClarification = proposals.find((p) => p.validationStatus === 'needs_clarification');
  if (needsClarification) {
    return {
      proposals,
      overallStatus: 'needs_clarification',
      clarificationMessage: needsClarification.clarificationPrompt,
    };
  }

  const allInvalid = proposals.every((p) => p.validationStatus === 'invalid');
  if (allInvalid) {
    return {
      proposals,
      overallStatus: 'unrecognized',
      clarificationMessage: proposals[0].clarificationPrompt || 'Could you repeat that clearly?',
    };
  }

  return {
    proposals: proposals.filter((p) => p.validationStatus === 'valid'),
    overallStatus: 'ready',
  };
}
