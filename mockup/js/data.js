/* Fictional review fixtures. These are never fetched from a live service. */
window.QuickErrandData = Object.freeze({
  services: [
    { id: "food", name: "Food & Drinks", icon: "🍲", detail: "Meals, snacks and drinks", tone: "orange" },
    { id: "grocery", name: "Groceries & Shops", icon: "🛒", detail: "Everyday campus essentials", tone: "green" },
    { id: "package", name: "Send Package", icon: "📦", detail: "Pickup and handoff", tone: "blue" },
    { id: "errand", name: "Custom Errand", icon: "📋", detail: "Safe tasks, clearly priced", tone: "purple" },
    { id: "gas", name: "Gas Refill", icon: "🫙", detail: "Qualified partners only", tone: "teal" },
    { id: "laundry", name: "Laundry & Dry Cleaning", icon: "🧺", detail: "Planned for a later release", tone: "rose" }
  ],
  vendors: [
    { id: "mamat", service: "food", name: "MamaT Kitchen", category: "Nigerian meals", status: "Open", eta: "15–25 mins", rating: "4.7", emoji: "🍛", accent: "orange", products: [
      { id: "jollof", name: "Jollof rice", desc: "Smoky party-style rice, one portion", price: 260000, emoji: "🍚", image: "mamat-jollof.webp", category: "Rice", required: ["Regular", "Large"], variantPrices: { Regular: 0, Large: 80000 }, addOns: [{ name: "Chicken", price: 120000 }, { name: "Egg", price: 40000 }, { name: "Plantain", price: 50000 }] },
      { id: "fried", name: "Fried rice", desc: "Colourful rice with mixed vegetables", price: 280000, emoji: "🥘", image: "mamat-fried-rice-plain.webp", category: "Rice", required: [], addOns: [{ name: "Chicken", price: 120000 }] },
      { id: "pounded-yam", name: "Pounded yam & egusi", desc: "Smooth swallow with a bowl of egusi", price: 320000, emoji: "🍽️", image: "mamat-pounded-yam.webp", category: "Swallow", required: [], addOns: [] },
      { id: "egusi", name: "Egusi soup", desc: "Melon-seed soup with greens", price: 200000, emoji: "🍲", image: "mamat-egusi-soup.webp", category: "Soups", required: [], addOns: [] },
      { id: "chicken", name: "Grilled chicken", desc: "Gently spiced, served by the piece", price: 180000, emoji: "🍗", image: "mamat-grilled-chicken.webp", category: "Proteins", required: [], addOns: [] },
      { id: "zobo", name: "Chilled zobo", desc: "Refreshing hibiscus drink, 50 cl", price: 70000, emoji: "🥤", image: "mamat-zobo.webp", category: "Drinks", required: [], addOns: [] }
    ] },
    { id: "mackd", service: "food", name: "Samaru MackD & Grills", category: "MackD & Fast food", status: "Open", eta: "10–20 mins", rating: "4.9", emoji: "🥖", accent: "amber", products: [
      { id: "suya-mackd", name: "Classic Suya MackD", desc: "Fresh crusty bread packed with spiced shredded beef suya, fresh crunchy veggies, pepper sauce and creamy dressing", price: 100000, emoji: "🥖", image: "catalog-bread.webp", category: "MackD Sandwiches", required: ["Regular (Single Suya)", "Large (Double Suya)", "Jumbo (Mega Pack)"], variantPrices: { "Regular (Single Suya)": 0, "Large (Double Suya)": 50000, "Jumbo (Mega Pack)": 120000 }, optionalVariants: ["Regular Spicy", "Mild (Light Pepper)", "Extra Hot (Fire Yaji)"], addOns: [{ name: "Fried Egg", price: 30000 }, { name: "Extra Suya Beef", price: 50000 }, { name: "Grilled Sausage", price: 40000 }, { name: "Extra Mayo & Veggies", price: 15000 }] },
      { id: "chicken-mackd", name: "Chicken Suya MackD", desc: "Seasoned grilled chicken suya strips, shredded cabbage, carrots and special dressing in fresh loaf", price: 130000, emoji: "🍗", category: "MackD Sandwiches", required: ["Regular", "Large (Double Chicken)"], variantPrices: { "Regular": 0, "Large (Double Chicken)": 60000 }, optionalVariants: ["Regular Spicy", "Mild (Light Pepper)", "Extra Hot"], addOns: [{ name: "Fried Egg", price: 30000 }, { name: "Grilled Sausage", price: 40000 }, { name: "Extra Chicken Suya", price: 60000 }] },
      { id: "egg-suya-mackd", name: "Special Egg & Suya MackD", desc: "Two fried eggs layered over hot beef suya, crunchy veggies, sliced onions and special sauce", price: 150000, emoji: "🍳", category: "MackD Sandwiches", required: ["Standard Loaf", "Jumbo Loaf"], variantPrices: { "Standard Loaf": 0, "Jumbo Loaf": 70000 }, optionalVariants: ["Regular Spicy", "Mild (Light Pepper)", "Extra Hot"], addOns: [{ name: "Extra Beef Suya", price: 50000 }, { name: "Grilled Sausage", price: 40000 }] },
      { id: "suya-skewer", name: "Side Suya Skewer Pack", desc: "Authentic Zaria beef suya skewers with sliced onions, cabbage and pepper", price: 100000, emoji: "🥩", category: "Sides & Grills", required: ["Half Portion", "Full Portion"], variantPrices: { "Half Portion": 0, "Full Portion": 80000 }, addOns: [] },
      { id: "chilled-zobo", name: "Chilled Zobo Drink (50cl)", desc: "Ice-cold homemade hibiscus drink with natural pineapple & ginger", price: 50000, emoji: "🥤", image: "mamat-zobo.webp", category: "Drinks", required: [], addOns: [] }
    ] },
    { id: "shawarma", service: "food", name: "Campus Shawarma", category: "Shawarma & snacks", status: "Open", eta: "15–25 mins", rating: "4.6", emoji: "🌯", accent: "amber", products: [
      { id: "wrap", name: "Chicken shawarma", desc: "Warm wrap with house cream, crunchy veggies, and shredded chicken", price: 300000, emoji: "🌯", image: "chicken-shawarma.webp", category: "Wraps", required: ["Standard Wrap", "Double Chicken Large"], variantPrices: { "Standard Wrap": 0, "Double Chicken Large": 80000 }, optionalVariants: ["Mild Sauce", "Extra Spicy"], addOns: [{ name: "Extra Sausage", price: 40000 }, { name: "Extra Cheese", price: 35000 }] },
      { id: "beef-shawarma", name: "Beef shawarma", desc: "Seasoned grilled beef strips with special house sauce in toasted pita", price: 320000, emoji: "🌯", category: "Wraps", required: ["Standard Wrap", "Double Beef Large"], variantPrices: { "Standard Wrap": 0, "Double Beef Large": 90000 }, optionalVariants: ["Mild Sauce", "Extra Spicy"], addOns: [{ name: "Extra Sausage", price: 40000 }] },
      { id: "shawarma-drink", name: "Chilled Can Malt / Soda", desc: "Cold 33 cl can soda or malt drink", price: 40000, emoji: "🥤", category: "Drinks", required: [], addOns: [] }
    ] },
    { id: "frost", service: "food", name: "Frost & Crumb", category: "Ice cream & treats", status: "Open", eta: "10–20 mins", rating: "4.7", emoji: "🍦", accent: "rose", products: [
      { id: "scoop", name: "Ice Cream Scoop Cup", desc: "Creamy artisan ice cream scoop", price: 130000, emoji: "🍨", image: "frost-ice-cream.png", category: "Ice Cream", required: ["Single Scoop", "Double Scoop"], variantPrices: { "Single Scoop": 0, "Double Scoop": 90000 }, optionalVariants: ["Vanilla", "Chocolate", "Strawberry"], addOns: [{ name: "Chocolate Drizzle", price: 20000 }, { name: "Sprinkles", price: 15000 }] },
      { id: "parfait", name: "Fruit & Granola Parfait", desc: "Layers of creamy Greek yogurt, fresh seasonal fruits, honey and crunchy granola", price: 250000, emoji: "🍧", category: "Parfaits", required: ["Regular (350ml)", "Large (500ml)"], variantPrices: { "Regular (350ml)": 0, "Large (500ml)": 100000 }, addOns: [{ name: "Extra Granola", price: 30000 }, { name: "Honey Drizzle", price: 20000 }] },
      { id: "shake", name: "Thick Milkshake", desc: "Blended ice cream and whole milk with whipped topping", price: 220000, emoji: "🥤", category: "Drinks", required: ["Vanilla Shake", "Chocolate Shake", "Oreo Shake"], variantPrices: { "Vanilla Shake": 0, "Chocolate Shake": 0, "Oreo Shake": 40000 }, addOns: [] }
    ] },
    { id: "samaru-bakes", service: "food", name: "Samaru Bakes & Snacks", category: "Bakery & snacks", status: "Open", eta: "10–20 mins", rating: "4.7", emoji: "🥐", accent: "orange", products: [
      { id: "bread-loaf", name: "Fresh Bakery Loaf", desc: "Warm sweet crusty bread baked fresh daily", price: 120000, emoji: "🍞", image: "catalog-bread.webp", category: "Bakery", required: ["Medium Loaf", "Family Jumbo Loaf"], variantPrices: { "Medium Loaf": 0, "Family Jumbo Loaf": 80000 }, addOns: [] },
      { id: "meat-pie", name: "Golden Meat Pie", desc: "Flaky buttery pastry filled with minced meat and potatoes", price: 70000, emoji: "🥧", category: "Snacks", required: [], addOns: [] },
      { id: "sausage-roll", name: "Crispy Sausage Roll", desc: "Savory beef sausage rolled in golden pastry", price: 50000, emoji: "🥖", category: "Snacks", required: [], addOns: [] },
      { id: "doughnut", name: "Sugar Doughnut", desc: "Soft fluffy ring doughnut with light sugar glaze", price: 45000, emoji: "🍩", category: "Snacks", required: [], addOns: [] },
      { id: "energy-drink", name: "Chilled Energy Drink", desc: "Cold refreshing energy booster can", price: 60000, emoji: "⚡", category: "Drinks", required: [], addOns: [] }
    ] },
    { id: "samaru-mart", service: "grocery", name: "Samaru Provisions", category: "Groceries & provisions", status: "Open", eta: "10–20 mins", rating: "4.5", emoji: "🏪", accent: "green", products: [
      { id: "bread", name: "Fresh bread", desc: "One medium loaf", price: 160000, emoji: "🍞", image: "catalog-bread.webp", category: "Bakery", required: [], addOns: [], brand: "Local bakery", size: "Medium loaf", stock: 18 },
      { id: "milk", name: "Powdered milk", desc: "400 g tin", price: 210000, emoji: "🥛", image: "catalog-milk.webp", category: "Pantry", required: [], addOns: [], brand: "Unbranded demo", size: "400 g", stock: 12 },
      { id: "noodles", name: "Instant noodles", desc: "One pack", price: 45000, emoji: "🍜", image: "catalog-noodles.webp", category: "Pantry", required: [], addOns: [], brand: "Unbranded demo", size: "Single pack", stock: 40 },
      { id: "eggs", name: "Eggs", desc: "Pack of six · currently unavailable", price: 180000, emoji: "🥚", image: "catalog-eggs.webp", category: "Fresh", required: [], addOns: [], brand: "Local farm", size: "6 eggs", stock: 0, out: true }
    ] },
    { id: "campus-corner", service: "grocery", name: "Campus Corner", category: "Stationery & essentials", status: "Paused", eta: "Not taking orders", rating: "4.5", emoji: "🏬", accent: "blue", products: [
      { id: "notebook", name: "A5 notebook", desc: "80 pages", price: 90000, emoji: "📒", category: "Stationery", required: [], addOns: [] }
    ] },
    { id: "safe-gas", service: "gas", name: "Samaru Gas Centre", category: "Gas station · gated preview", status: "Open", eta: "Quote required", rating: "—", emoji: "🫙", accent: "teal", rate: 110000 },
    { id: "neat-laundry", service: "laundry", name: "Neat Day Laundry", category: "Future provider preview", status: "Coming soon", eta: "Future release", rating: "—", emoji: "🧺", accent: "rose" }
  ],
  sampleRunners: [
    { id: "amina", name: "Amina U.", area: "Samaru North", eta: "8 min", gas: false },
    { id: "tunde", name: "Tunde A.", area: "Main Gate", eta: "11 min", gas: false },
    { id: "specialist", name: "Approved gas partner (demo)", area: "Station zone", eta: "18 min", gas: true }
  ],
  safeCategories: ["Document drop-off", "Queue assistance", "Forgotten item pickup", "Campus pickup task"],
  packageSizes: ["Small · fits a backpack", "Medium · hand-carried", "Large · review required"],
  nav: {
    buyer: [["home", "Home", "⌂"], ["orders", "Orders", "▤"], ["wallet", "Wallet", "▣"], ["messages", "Messages", "◌"], ["profile", "Profile", "♙"]],
    runner: [["dashboard", "Dashboard", "⌂"], ["jobs", "Jobs", "▤"], ["wallet", "Wallet", "▣"], ["messages", "Messages", "◌"], ["profile", "Profile", "♙"]],
    vendor: [["overview", "Overview", "⌂"], ["orders", "Orders", "▤"], ["catalog", "Catalog", "▦"], ["inquiries", "Inquiries", "◌"], ["availability", "Availability", "◷"], ["earnings", "Earnings", "▣"], ["settings", "Settings", "⚙"]],
    admin: [["overview", "Overview", "⌂"], ["orders", "Orders", "▤"], ["people", "People", "♙"], ["services", "Services", "▦"], ["pricing", "Pricing", "₦"], ["finance", "Finance", "▣"], ["support", "Support", "◌"], ["audit", "Audit", "◷"]]
  }
});
