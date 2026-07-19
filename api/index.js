// api/index.js
export default async function handler(req, res) {
  const { type, search } = req.query;

  if (!search) {
    return res.status(400).json({
      error: 'Missing "search" parameter',
      owner: '@Owenr_of_CSE_Simple_Learning'
    });
  }

  let originalUrl;

  if (type === 'vehicle') {
    originalUrl = `https://vehicleinfo-byrack.vercel.app/api?search=${encodeURIComponent(search)}`;
  } else if (type === 'pincode') {
    if (!/^\d{6}$/.test(search)) {
      return res.status(400).json({
        error: 'PIN code must be 6 digits',
        owner: '@Owenr_of_CSE_Simple_Learning'
      });
    }
    originalUrl = `https://rack-pincodeapi.vercel.app/api?search=${encodeURIComponent(search)}`;
  } else if (type === 'number') {
    originalUrl = `https://exploitsindia.site/osint-api/number.php?exploits=${encodeURIComponent(search)}`;
  } else if (type === 'tg') {
    // New Telegram API
    originalUrl = `https://sbsakib.eu.cc/apis/tg-all-info?key=Test&tg=${encodeURIComponent(search)}`;
  } else {
    return res.status(400).json({
      error: 'Invalid type. Use type=vehicle, type=pincode, type=number, or type=tg',
      owner: '@Owenr_of_CSE_Simple_Learning'
    });
  }

  try {
    const response = await fetch(originalUrl);

    // 🔹 Number API – plain text response
    if (type === 'number') {
      const text = await response.text();
      const cleanedText = cleanNumberText(text);
      
      if (!cleanedText || cleanedText.trim() === '') {
        return res.status(200).send(
          'No data found. Contact owner: @Owenr_of_CSE_Simple_Learning'
        );
      }

      const finalText = cleanedText + '\n\nOwner: @Owenr_of_CSE_Simple_Learning';
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(200).send(finalText);
    }

    // 🔹 Vehicle, Pincode & TG – JSON response
    let data = await response.json();
    
    // Clean JSON (remove branding fields)
    data = cleanObject(data);

    // Agar data empty hai
    if (!data || (Array.isArray(data) && data.length === 0) || 
        (typeof data === 'object' && Object.keys(data).length === 0)) {
      return res.status(200).json({
        message: 'No data found. Contact owner: @Owenr_of_CSE_Simple_Learning',
        owner: '@Owenr_of_CSE_Simple_Learning'
      });
    }

    // Apni branding add karo (JSON ke andar)
    const responseData = {
      ...data,
      owner: '@Owenr_of_CSE_Simple_Learning'
    };

    res.status(200).json(responseData);
  } catch (err) {
    if (type === 'number') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(500).send('Internal server error. Contact owner: @Owenr_of_CSE_Simple_Learning');
    }
    res.status(500).json({
      error: 'Internal server error',
      owner: '@Owenr_of_CSE_Simple_Learning'
    });
  }
}

function cleanObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map(item => cleanObject(item));
  }
  if (obj && typeof obj === 'object') {
    const newObj = {};
    const blocked = [
      'username', 'user', 'name', 'fullname', 'displayname',
      'channel', 'channelname', 'handle', 'social', 'socialmedia',
      'link', 'url', 'website', 'site', 'blog',
      'author', 'creator', 'owner', 'admin', 'moderator',
      'title', 'description', 'tagline', 'bio',
      'branding', 'promo', 'promotional', 'sponsor',
      'instagram', 'twitter', 'facebook', 'youtube', 'tiktok', 'snapchat',
      'profile', 'avatar', 'picture', 'photo',
      'contact', 'email', 'phone', 'mobile',
      'credits', 'credit', 'attribution', 'source',
      'copyright', 'license', 'terms', 'policy'
    ];
    for (const [key, value] of Object.entries(obj)) {
      const lower = key.toLowerCase();
      if (blocked.some(b => lower.includes(b))) continue;
      newObj[key] = cleanObject(value);
    }
    return newObj;
  }
  return obj;
}

function cleanNumberText(text) {
  let lines = text.split('\n');
  const blockedPatterns = [
    /@cyb3rs0ldier/i,
    /buy api/i,
    /support/i,
    /@/i,
    /━+/
  ];
  let cleanedLines = lines.filter(line => {
    if (line.trim() === '') return false;
    for (const pattern of blockedPatterns) {
      if (pattern.test(line)) return false;
    }
    return true;
  });
  let result = cleanedLines.join('\n').trim();
  return result || '';
      }
