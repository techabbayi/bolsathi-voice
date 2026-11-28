import { Storage } from '../repositories/storage';
import { LanguageCode } from '@/types';

export interface QueryExecutionResult {
  spokenText: string;
  displayText: string;
  queryType: string;
  data: Record<string, unknown>;
}

export async function executeBusinessQuery(
  queryType: string,
  target: string | undefined,
  language: LanguageCode = 'te'
): Promise<QueryExecutionResult> {
  const summary = await Storage.getDashboardSummary();
  const customers = await Storage.getCustomers();
  const inventory = await Storage.getInventory();

  // 1. Daily Performance / "How did I do today?" / "What is my net amount today?"
  if (queryType === 'daily_performance') {
    const { todaySales, todayExpenses, netRecorded, pendingCredit } = summary;

    if (language === 'te') {
      const spoken = `ఈరోజు అమ్మకాలు ₹${todaySales.toLocaleString('en-IN')}, ఖర్చులు ₹${todayExpenses.toLocaleString('en-IN')}. రికార్డు చేసిన నికర మొత్తం ₹${netRecorded.toLocaleString('en-IN')}. కస్టమర్ల నుంచి రావలసిన బకాయిలు ₹${pendingCredit.toLocaleString('en-IN')}.`;
      const display = `ఈరోజు అమ్మకాలు: ₹${todaySales.toLocaleString('en-IN')} | ఖర్చులు: ₹${todayExpenses.toLocaleString('en-IN')} | నికర మొత్తం: ₹${netRecorded.toLocaleString('en-IN')}`;
      return { spokenText: spoken, displayText: display, queryType, data: { todaySales, todayExpenses, netRecorded, pendingCredit } };
    }

    if (language === 'hi') {
      const spoken = `आज आपकी कुल बिक्री ₹${todaySales.toLocaleString('en-IN')} और खर्च ₹${todayExpenses.toLocaleString('en-IN')} रहा। दर्ज किया गया शुद्ध हिसाब ₹${netRecorded.toLocaleString('en-IN')} है। ग्राहकों पर ₹${pendingCredit.toLocaleString('en-IN')} बकाया है।`;
      const display = `आज की बिक्री: ₹${todaySales.toLocaleString('en-IN')} | खर्च: ₹${todayExpenses.toLocaleString('en-IN')} | शुद्ध हिसाब: ₹${netRecorded.toLocaleString('en-IN')}`;
      return { spokenText: spoken, displayText: display, queryType, data: { todaySales, todayExpenses, netRecorded, pendingCredit } };
    }

    // Default English
    const spoken = `Today you made ₹${todaySales.toLocaleString('en-IN')} in sales and spent ₹${todayExpenses.toLocaleString('en-IN')}. Your net from recorded sales and expenses is ₹${netRecorded.toLocaleString('en-IN')}. Customers owe you ₹${pendingCredit.toLocaleString('en-IN')}.`;
    const display = `Today's Sales: ₹${todaySales.toLocaleString('en-IN')} | Expenses: ₹${todayExpenses.toLocaleString('en-IN')} | Net recorded: ₹${netRecorded.toLocaleString('en-IN')}`;
    return { spokenText: spoken, displayText: display, queryType, data: { todaySales, todayExpenses, netRecorded, pendingCredit } };
  }

  // 2. Today's Sales
  if (queryType === 'today_sales') {
    const { todaySales } = summary;
    if (language === 'te') {
      return {
        spokenText: `ఈరోజు అమ్మకాలు ₹${todaySales.toLocaleString('en-IN')}.`,
        displayText: `ఈరోజు అమ్మకాలు: ₹${todaySales.toLocaleString('en-IN')}`,
        queryType,
        data: { todaySales },
      };
    }
    if (language === 'hi') {
      return {
        spokenText: `आज आपकी कुल बिक्री ₹${todaySales.toLocaleString('en-IN')} हुई है।`,
        displayText: `आज की बिक्री: ₹${todaySales.toLocaleString('en-IN')}`,
        queryType,
        data: { todaySales },
      };
    }
    return {
      spokenText: `Today's sales are ₹${todaySales.toLocaleString('en-IN')}.`,
      displayText: `Today's Sales: ₹${todaySales.toLocaleString('en-IN')}`,
      queryType,
      data: { todaySales },
    };
  }

  // 3. Today's Expenses
  if (queryType === 'today_expenses') {
    const { todayExpenses } = summary;
    if (language === 'te') {
      return {
        spokenText: `ఈరోజు మొత్తం ఖర్చులు ₹${todayExpenses.toLocaleString('en-IN')}.`,
        displayText: `ఈరోజు ఖర్చులు: ₹${todayExpenses.toLocaleString('en-IN')}`,
        queryType,
        data: { todayExpenses },
      };
    }
    if (language === 'hi') {
      return {
        spokenText: `आज का कुल खर्च ₹${todayExpenses.toLocaleString('en-IN')} है।`,
        displayText: `आज का खर्च: ₹${todayExpenses.toLocaleString('en-IN')}`,
        queryType,
        data: { todayExpenses },
      };
    }
    return {
      spokenText: `Today's expenses are ₹${todayExpenses.toLocaleString('en-IN')}.`,
      displayText: `Today's Expenses: ₹${todayExpenses.toLocaleString('en-IN')}`,
      queryType,
      data: { todayExpenses },
    };
  }

  // 4. Pending credit / Who owes me money?
  if (queryType === 'pending_credit') {
    const topDebtors = [...customers].sort((a, b) => b.balance - a.balance).filter((c) => c.balance > 0);
    const totalDues = summary.pendingCredit;

    if (topDebtors.length === 0) {
      return {
        spokenText: language === 'te' ? 'కస్టమర్ల బకాయిలు ఏమీ లేవు.' : language === 'hi' ? 'किसी ग्राहक पर कोई उधारी नहीं है।' : 'No customers currently owe money.',
        displayText: 'Pending dues: ₹0',
        queryType,
        data: { totalDues: 0 },
      };
    }

    const top = topDebtors[0];
    if (language === 'te') {
      return {
        spokenText: `మొత్తం ₹${totalDues.toLocaleString('en-IN')} బకాయి ఉంది. అత్యధికంగా ${top.name} ₹${top.balance.toLocaleString('en-IN')} చెల్లించాలి.`,
        displayText: `మొత్తం బకాయి: ₹${totalDues.toLocaleString('en-IN')} (అత్యధికం: ${top.name} ₹${top.balance})`,
        queryType,
        data: { totalDues, topDebtor: top },
      };
    }
    if (language === 'hi') {
      return {
        spokenText: `कुल ₹${totalDues.toLocaleString('en-IN')} की उधारी बाकी है। सबसे ज्यादा ${top.name} पर ₹${top.balance.toLocaleString('en-IN')} बाकी है।`,
        displayText: `कुल उधारी: ₹${totalDues.toLocaleString('en-IN')} (सबसे अधिक: ${top.name} ₹${top.balance})`,
        queryType,
        data: { totalDues, topDebtor: top },
      };
    }
    return {
      spokenText: `Total outstanding dues are ₹${totalDues.toLocaleString('en-IN')}. Highest is ${top.name} who owes ₹${top.balance.toLocaleString('en-IN')}.`,
      displayText: `Total Pending Dues: ₹${totalDues.toLocaleString('en-IN')} (Highest: ${top.name} ₹${top.balance})`,
      queryType,
      data: { totalDues, topDebtor: top },
    };
  }

  // 5. Specific Customer Balance (e.g. Ravi)
  if (queryType === 'customer_balance' && target) {
    const cust = customers.find((c) => c.name.toLowerCase() === target.toLowerCase());
    if (!cust) {
      const msg = language === 'te' ? `${target} అనే కస్టమర్ రికార్డులలో కనుగొనబడలేదు.` : language === 'hi' ? `${target} नाम का ग्राहक नहीं मिला।` : `Customer ${target} was not found.`;
      return { spokenText: msg, displayText: msg, queryType, data: { notFound: true } };
    }

    if (language === 'te') {
      return {
        spokenText: `${cust.name} బాకీ ₹${cust.balance.toLocaleString('en-IN')}.`,
        displayText: `${cust.name} బకాయి: ₹${cust.balance.toLocaleString('en-IN')}`,
        queryType,
        data: { customer: cust },
      };
    }
    if (language === 'hi') {
      return {
        spokenText: `${cust.name} पर ₹${cust.balance.toLocaleString('en-IN')} बाकी है।`,
        displayText: `${cust.name} का बकाया: ₹${cust.balance.toLocaleString('en-IN')}`,
        queryType,
        data: { customer: cust },
      };
    }
    return {
      spokenText: `${cust.name} owes ₹${cust.balance.toLocaleString('en-IN')}.`,
      displayText: `${cust.name}'s balance: ₹${cust.balance.toLocaleString('en-IN')}`,
      queryType,
      data: { customer: cust },
    };
  }

  // 6. Low stock check
  if (queryType === 'low_stock') {
    const low = inventory.filter((i) => i.quantity <= i.lowStockThreshold);
    if (low.length === 0) {
      const msg = language === 'te' ? 'స్టాక్ అంతా పుష్కలంగా ఉంది.' : language === 'hi' ? 'सभी सामान पर्याप्त स्टॉक में है।' : 'All inventory items are in sufficient stock.';
      return { spokenText: msg, displayText: msg, queryType, data: { lowStockItems: [] } };
    }
    const names = low.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ');
    if (language === 'te') {
      return {
        spokenText: `తక్కువగా ఉన్న స్టాక్: ${names}.`,
        displayText: `తక్కువ స్టాక్ ఉన్న వస్తువులు: ${names}`,
        queryType,
        data: { lowStockItems: low },
      };
    }
    if (language === 'hi') {
      return {
        spokenText: `कम स्टॉक वाले सामान: ${names} हैं।`,
        displayText: `कम स्टॉक: ${names}`,
        queryType,
        data: { lowStockItems: low },
      };
    }
    return {
      spokenText: `Low stock items are: ${names}.`,
      displayText: `Low stock items: ${names}`,
      queryType,
      data: { lowStockItems: low },
    };
  }

  // 7. Specific Item Stock (e.g. Milk)
  if (queryType === 'item_stock' && target) {
    const item = inventory.find((i) => i.name.toLowerCase() === target.toLowerCase());
    if (!item) {
      const msg = language === 'te' ? `${target} స్టాక్‌లో కనుగొనబడలేదు.` : language === 'hi' ? `${target} स्टॉक में नहीं मिला।` : `${target} was not found in inventory.`;
      return { spokenText: msg, displayText: msg, queryType, data: { notFound: true } };
    }
    if (language === 'te') {
      return {
        spokenText: `${item.name} నిల్వ ${item.quantity} ${item.unit} ఉంది.`,
        displayText: `${item.name}: ${item.quantity} ${item.unit} మిగిలి ఉంది`,
        queryType,
        data: { item },
      };
    }
    if (language === 'hi') {
      return {
        spokenText: `${item.name} का स्टॉक ${item.quantity} ${item.unit} बचा है।`,
        displayText: `${item.name}: ${item.quantity} ${item.unit} बचा है`,
        queryType,
        data: { item },
      };
    }
    return {
      spokenText: `You have ${item.quantity} ${item.unit} of ${item.name} left.`,
      displayText: `${item.name}: ${item.quantity} ${item.unit} remaining`,
      queryType,
      data: { item },
    };
  }

  // Default fallback
  return {
    spokenText: language === 'te' ? 'మీ ప్రశ్న అర్థం కాలేదు.' : language === 'hi' ? 'माफ़ कीजिए, मैं समझ नहीं पाया।' : "I couldn't find an answer to that question.",
    displayText: 'Could not process query',
    queryType,
    data: {},
  };
}
