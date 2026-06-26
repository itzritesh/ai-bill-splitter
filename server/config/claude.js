import { suggestCategory } from '../utils/categorySuggestion.js';

const getGroqApiKey = () => process.env.GROQ_API_KEY || '';

/**
 * Fallback parser using regex heuristics if Groq is disabled or errors out
 */
function localReceiptParser(text) {
  const result = {
    merchant: 'Local Merchant',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    category: 'Other',
    items: []
  };

  if (!text) return result;
  
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // 1. Try to find a merchant name (often the first line)
  if (lines.length > 0) {
    result.merchant = lines[0].replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 40) || 'Local Merchant';
  }

  // 2. Try to find amounts/prices using regex
  const priceRegex = /(?:\$|usd|inr|eur)?\s*(\d+\.\d{2})/gi;
  let matches;
  const prices = [];
  while ((matches = priceRegex.exec(text)) !== null) {
    prices.push(parseFloat(matches[1]));
  }

  if (prices.length > 0) {
    const totalKeywords = ['total', 'subtotal', 'net', 'due', 'amount'];
    let foundTotal = false;

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      if (totalKeywords.some(kw => lowerLine.includes(kw))) {
        const match = line.match(/(\d+\.\d{2})/);
        if (match) {
          result.amount = parseFloat(match[1]);
          foundTotal = true;
          break;
        }
      }
    }

    if (!foundTotal) {
      result.amount = Math.max(...prices);
    }
  }

  // 3. Try to extract list items
  const itemLineRegex = /^(.+?)\s+(?:\$|usd|inr)?\s*(\d+\.\d{2})$/i;
  lines.forEach(line => {
    const match = line.match(itemLineRegex);
    if (match) {
      const name = match[1].trim();
      const price = parseFloat(match[2]);
      if (name && price && !['total', 'tax', 'subtotal', 'sub-total', 'cash', 'card', 'change', 'due'].some(w => name.toLowerCase().includes(w))) {
        result.items.push({ name, price });
      }
    }
  });

  // 4. Try to find a date
  const dateRegex = /(\d{4}[-/.]\d{2}[-/.]\d{2})|(\d{2}[-/.]\d{2}[-/.]\d{4})/g;
  const dateMatch = text.match(dateRegex);
  if (dateMatch) {
    const matchedDate = new Date(dateMatch[0]);
    if (!isNaN(matchedDate.getTime())) {
      result.date = matchedDate.toISOString().split('T')[0];
    }
  }

  // 5. Suggest category based on merchant
  result.category = suggestCategory(result.merchant);

  return result;
}

/**
 * Sends receipt OCR text to Groq API to parse into structured JSON
 */
export async function parseReceiptWithClaude(ocrText) {
  const apiKey = getGroqApiKey();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    console.log('Groq API key missing. Using heuristic-based parsing fallback.');
    return localReceiptParser(ocrText);
  }

  try {
    const prompt = `
      You are an OCR receipt processing assistant. Analyze this raw text from a scanned receipt:
      
      === START RECEIPT TEXT ===
      ${ocrText}
      === END RECEIPT TEXT ===
      
      Extract:
      1. Merchant name (under "merchant")
      2. Total receipt amount (under "amount", as a number)
      3. Date of transaction in YYYY-MM-DD format (under "date", default to today's date if missing or invalid)
      4. Best matching category from: ["Food", "Travel", "Fuel", "Hotel", "Shopping", "Medical", "Entertainment", "Other"] (under "category")
      5. List of items purchased (under "items", where each item is { name: string, price: number })
      
      Respond STRICTLY in JSON format. Do not write any markdown code fences or HTML tags. Just return a JSON block.
    `;

    console.log('Sending request to Groq API for receipt parsing...');
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.1
      })
    });

    if (!response.ok) {
      throw new Error(`Groq HTTP error: ${response.status}`);
    }

    const resJson = await response.json();
    const contentText = resJson.choices[0].message.content.trim();
    console.log('Groq API Parse Output:', contentText);

    const parsed = JSON.parse(contentText);
    
    return {
      merchant: parsed.merchant || 'Unknown Merchant',
      amount: typeof parsed.amount === 'number' ? parsed.amount : (parseFloat(parsed.amount) || 0),
      date: parsed.date || new Date().toISOString().split('T')[0],
      category: ['Food', 'Travel', 'Fuel', 'Hotel', 'Shopping', 'Medical', 'Entertainment', 'Other'].includes(parsed.category) ? parsed.category : 'Other',
      items: Array.isArray(parsed.items) ? parsed.items.map(item => ({
        name: item.name || 'Item',
        price: typeof item.price === 'number' ? item.price : (parseFloat(item.price) || 0)
      })) : []
    };
  } catch (error) {
    console.error('Groq API call failed, falling back to local regex parser:', error.message);
    return localReceiptParser(ocrText);
  }
}

/**
 * Asks Groq for custom spending optimization / budget analysis recommendations
 */
export async function getClaudeBudgetRecommendations(expenses) {
  const apiKey = getGroqApiKey();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    console.log('Groq API key missing. Using local budget analysis.');
    return null;
  }

  try {
    const expenseSummary = expenses.map(e => ({
      title: e.title,
      amount: e.amount,
      category: e.category,
      date: e.date,
      paidBy: e.paidBy?.name || 'Unknown'
    }));

    const prompt = `
      You are an expert financial consultant. Analyze the following list of group expenses and generate custom budgeting recommendations.
      
      Expenses:
      ${JSON.stringify(expenseSummary, null, 2)}
      
      Respond STRICTLY in JSON format with the following keys. No conversational wrapper, just the JSON block.
      {
        "monthlyBudget": number (recommended total monthly budget for this group),
        "weeklyBudget": number (recommended total weekly budget for this group),
        "recommendations": [string, string, string...] (at least 3-4 highly specific actionable advice based on categories or spending frequency)
      }
    `;

    console.log('Sending request to Groq API for budget audit...');
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.2
      })
    });

    if (!response.ok) {
      throw new Error(`Groq HTTP error: ${response.status}`);
    }

    const resJson = await response.json();
    const contentText = resJson.choices[0].message.content.trim();
    return JSON.parse(contentText);
  } catch (error) {
    console.error('Groq Budget recommendation call failed:', error.message);
    return null;
  }
}
