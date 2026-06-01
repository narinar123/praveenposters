const fs = require('fs');

function parsePrompts() {
  const content = fs.readFileSync('requirment.md', 'utf-8');
  const lines = content.split('\n');

  const categories = {};
  let currentCategory = 'General';

  const categoryHeaders = [
    'Themes & Styles',
    'Concepts & Subjects',
    'Specific Objects & Imagery',
    'Design Challenges',
    'Literary & Historical Prompts',
    'Daily Life & Personal Prompts',
    'More Creative Prompts',
    'Seasonal & Holiday Prompts',
    'Artistic Challenges 2',
    'Mix and Match',
    'More Varied Ideas',
    'Art Styles',
    'Modern Topics',
    'Future / Unique'
  ];

  const getThemeByText = (text) => {
    const lower = text.toLowerCase();
    if (lower.includes('coffee') || lower.includes('food') || lower.includes('biscuit') || lower.includes('still life')) {
      return { color1: '#c4a482', color2: '#6f4e37', icon: '☕', points: ['☕ Fresh brewed taste', '🥐 Homemade pastries', '🌱 100% Organic', '✨ Warm cozy space'] };
    }
    if (lower.includes('kind') || lower.includes('love') || lower.includes('peace') || lower.includes('heart') || lower.includes('diversity')) {
      return { color1: '#ff007f', color2: '#ffb6c1', icon: '❤️', points: ['❤️ Spreading kindness', '🤝 Community support', '🌈 Embrace difference', '✨ Make art, not war'] };
    }
    if (lower.includes('yoga') || lower.includes('health') || lower.includes('wellness') || lower.includes('self-care') || lower.includes('simply') || lower.includes('peace')) {
      return { color1: '#10b981', color2: '#06b6d4', icon: '🧘', points: ['🧘 Guided mindfulness', '🍃 Relax & breathe', '✨ Find inner balance', '💪 Daily wellness routine'] };
    }
    if (lower.includes('cyber') || lower.includes('future') || lower.includes('tech') || lower.includes('ai') || lower.includes('robot') || lower.includes('game')) {
      return { color1: '#00d2ff', color2: '#ff6600', icon: '🚀', points: ['🚀 AI Tools Masterclass', '💻 Real Project building', '🗣️ Learn in mother tongue', '📈 Guaranteed Career Growth'] };
    }
    if (lower.includes('star') || lower.includes('space') || lower.includes('night') || lower.includes('astronomer') || lower.includes('moon')) {
      return { color1: '#3b82f6', color2: '#1e1b4b', icon: '🌌', points: ['🌌 Infinite stars', '🌙 Celestial beauty', '🚀 Space exploration', '✨ Wonders of cosmos'] };
    }
    if (lower.includes('green') || lower.includes('sustainable') || lower.includes('recycle') || lower.includes('nature') || lower.includes('plant') || lower.includes('bee')) {
      return { color1: '#16a34a', color2: '#85fc85', icon: '🌱', points: ['🌱 Think green live clean', '♻️ Zero waste living', '🐝 Save the ecosystem', '🍀 Sustainable future'] };
    }
    // Default warm human-centered colors
    return { 
      color1: '#1e3a8a', 
      color2: '#ff6600', 
      icon: '✨', 
      points: [
        '✨ Turn potential to power',
        '🎓 No education required',
        '📋 Step-by-step guidance',
        '🎯 Build your bright future'
      ] 
    };
  };

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Check if category header (with or without colon)
    const cleaned = trimmed.replace(/:$/, '').trim();
    const isCategory = categoryHeaders.some(cat => cat.toLowerCase() === cleaned.toLowerCase());
    
    if (isCategory) {
      currentCategory = categoryHeaders.find(cat => cat.toLowerCase() === cleaned.toLowerCase());
      categories[currentCategory] = categories[currentCategory] || [];
      return;
    }

    if (trimmed.startsWith('I can') || trimmed.startsWith('Themes & Styles') || trimmed.startsWith('***') || trimmed.startsWith('I hope')) {
      return;
    }

    // Parse list item
    let text = trimmed;
    if (trimmed.startsWith('-') || trimmed.match(/^\d+:/)) {
      text = trimmed.replace(/^-\s*/, '').replace(/^\d+:\s*/, '');
    }

    // Clean trailing punctuation
    text = text.replace(/[,.]+$/, '').trim();

    const theme = getThemeByText(text);
    
    // Format Title
    let title = text.replace(/["']/g, '');
    if (title.length > 25) {
      title = title.substring(0, 25) + '...';
    }

    categories[currentCategory] = categories[currentCategory] || [];
    categories[currentCategory].push({
      text: text,
      title: title,
      subtitle: currentCategory.toUpperCase(),
      points: theme.points,
      color1: theme.color1,
      color2: theme.color2
    });
  });

  // Flatten all prompts into a single array
  const allPrompts = [];
  categoryHeaders.forEach(cat => {
    if (categories[cat]) {
      categories[cat].forEach(item => {
        allPrompts.push({
          category: cat,
          ...item
        });
      });
    }
  });

  // Fill up to exactly 365 prompts using defaults if short
  while (allPrompts.length < 365) {
    allPrompts.push({
      category: 'Inspiration',
      text: 'Dream big and build the future',
      title: 'Build the Future',
      subtitle: 'INSPIRATION',
      points: ['✨ Turn potential to power', '🎓 No skills required', '📋 Step-by-step guidance', '🎯 Build your bright future'],
      color1: '#1e3a8a',
      color2: '#ff6600'
    });
  }

  // Slice to exactly 365
  const finalPrompts = allPrompts.slice(0, 365);

  fs.writeFileSync('prompts.json', JSON.stringify(finalPrompts, null, 2));
  console.log(`Successfully parsed ${finalPrompts.length} prompts into prompts.json!`);
}

parsePrompts();
