import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'alfajr.db');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      subtitle TEXT NOT NULL DEFAULT '',
      concentration TEXT NOT NULL DEFAULT 'Eau de Parfum',
      size_ml INTEGER NOT NULL DEFAULT 50,
      price_pkr INTEGER NOT NULL CHECK(price_pkr >= 0),
      compare_at_price_pkr INTEGER,
      stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK(stock_quantity >= 0),
      fragrance_family TEXT NOT NULL DEFAULT 'Amber Woody',
      scent_profile TEXT NOT NULL DEFAULT '',
      top_notes TEXT NOT NULL DEFAULT '',
      heart_notes TEXT NOT NULL DEFAULT '',
      base_notes TEXT NOT NULL DEFAULT '',
      longevity_claim TEXT NOT NULL DEFAULT '',
      accent_color TEXT NOT NULL DEFAULT '#173A55',
      description TEXT NOT NULL DEFAULT '',
      story TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      is_visible INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_verified_data INTEGER NOT NULL DEFAULT 0,
      gender TEXT NOT NULL DEFAULT 'unisex',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      alt_text TEXT NOT NULL DEFAULT '',
      shot_type TEXT NOT NULL DEFAULT 'campaign',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_primary INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customer_addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      city TEXT NOT NULL,
      address_line TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS carts (
      id TEXT PRIMARY KEY,
      discount_code TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      UNIQUE(cart_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS discount_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL CHECK(discount_type IN ('percentage', 'fixed')),
      discount_value INTEGER NOT NULL CHECK(discount_value > 0),
      min_order_pkr INTEGER NOT NULL DEFAULT 0,
      max_uses INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      idempotency_key TEXT UNIQUE,
      customer_id INTEGER NOT NULL REFERENCES customers(id),
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      city TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      order_notes TEXT DEFAULT '',
      subtotal_pkr INTEGER NOT NULL CHECK(subtotal_pkr >= 0),
      discount_code TEXT,
      discount_pkr INTEGER NOT NULL DEFAULT 0 CHECK(discount_pkr >= 0),
      shipping_pkr INTEGER NOT NULL DEFAULT 0 CHECK(shipping_pkr >= 0),
      total_pkr INTEGER NOT NULL CHECK(total_pkr >= 0),
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      order_status TEXT NOT NULL DEFAULT 'received',
      tracking_reference TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      product_name TEXT NOT NULL,
      product_slug TEXT NOT NULL,
      size_ml INTEGER NOT NULL,
      unit_price_pkr INTEGER NOT NULL CHECK(unit_price_pkr >= 0),
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      line_total_pkr INTEGER NOT NULL CHECK(line_total_pkr >= 0)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      amount_pkr INTEGER NOT NULL CHECK(amount_pkr >= 0),
      currency TEXT NOT NULL DEFAULT 'PKR',
      transaction_ref TEXT,
      session_id TEXT,
      metadata_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payment_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL,
      provider TEXT NOT NULL,
      provider_event_id TEXT NOT NULL UNIQUE,
      event_type TEXT NOT NULL,
      signature_verified INTEGER NOT NULL DEFAULT 0,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
      reviewer_name TEXT NOT NULL,
      reviewer_city TEXT DEFAULT '',
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      title TEXT NOT NULL DEFAULT '',
      comment TEXT NOT NULL,
      is_verified_purchase INTEGER NOT NULL DEFAULT 0,
      is_approved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'super_admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS journal_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      read_time TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      related_product_slug TEXT,
      published_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
    CREATE INDEX IF NOT EXISTS idx_products_visible ON products(is_visible);
    CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
    CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(customer_phone);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
  `);

  // Safe schema upgrade for existing databases missing products.gender
  const cols = db.prepare('PRAGMA table_info(products)').all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === 'gender')) {
    db.exec("ALTER TABLE products ADD COLUMN gender TEXT NOT NULL DEFAULT 'unisex'");
  }

  seedInitialData();
}

function seedInitialData(): void {
  // Seed admin from environment variables if provided and no admins exist
  const adminCount = (db.prepare('SELECT COUNT(*) as c FROM admin_users').get() as { c: number }).c;
  if (adminCount === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
    db.prepare('INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)').run(
      process.env.ADMIN_EMAIL.toLowerCase().trim(),
      'Al Fajr Administrator',
      hash,
      'super_admin'
    );
  }

  // Seed store settings if empty
  const settingCount = (db.prepare('SELECT COUNT(*) as c FROM store_settings').get() as { c: number }).c;
  if (settingCount === 0) {
    const defaults: Record<string, string> = {
      brand_name: 'Al Fajr Scents',
      brand_tagline: 'Fragrance is an identity.',
      announcement_text: 'Flat 50% Off Storewide · Starting at Rs. 2,500 · Free Shipping Above PKR 12,000',
      shipping_fee_pkr: '250',
      free_shipping_threshold_pkr: '12000',
      contact_email: 'helloalfajrscents@gmail.com',
      contact_phone: '[Editable in Admin — Business Phone]',
      whatsapp_number: '',
      business_address: 'Malir, Karachi',
      bank_name: '[Editable in Admin — Bank Name]',
      bank_account_title: 'Al Fajr Scents',
      bank_iban: '[Editable in Admin — IBAN / Account Number]',
      instagram_url: '',
      facebook_url: '',
      cod_enabled: 'true',
      bank_transfer_enabled: 'true',
      safepay_enabled: 'false',
      payfast_enabled: 'false',
      jazzcash_enabled: 'false',
      easypaisa_enabled: 'false',
      hero_headline: 'Fragrance Is an Identity.',
      hero_subheadline: 'Fine Eau de Parfum creations crafted for quiet confidence, lasting trail, and understated elegance across Pakistan.',
    };
    const insertSetting = db.prepare('INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(defaults)) {
      insertSetting.run(k, v);
    }
  }

  // Seed categories
  const catCount = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c;
  if (catCount === 0) {
    const cats = [
      ['Oceanic & Fresh', 'oceanic-fresh', 'Crisp marine accords, sunlit citrus, and coastal clarity.', 1],
      ['Woody & Smoky', 'woody-smoky', 'Deep resinous oud, dark woods, and evening sophistication.', 2],
      ['Amber & Spiced', 'amber-spiced', 'Warm golden resins, cardamom, and luminous depth.', 3],
      ['Floral & Velvet', 'floral-velvet', 'Rich evening florals anchored by smooth dark woods.', 4],
    ];
    const insertCat = db.prepare('INSERT INTO categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)');
    for (const c of cats) {
      insertCat.run(...c);
    }
  }

  // Seed authentic products mapped strictly to supplied photographs
  const productCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  if (productCount === 0) {
    const getCatId = (slug: string) =>
      (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug) as { id: number } | undefined)?.id ?? null;

    const STUDIO = {
      oudXSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__4__5905c976.jpeg',
      oudXBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__3__80d70dfd.jpeg',
      sabayaRoseSolo: '/assets/aistudio/Edit_perfume_image_background_5396367e_2K_fb58b96f.jpg',
      sabayaRoseBoxTrio: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg',
      sabayaRosePoster: '/assets/aistudio/Create_social_media_perfume_poster_2a86cad9_2K_61497b86.jpg',
      bluMareSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__2__9153f7f1.jpeg',
      bluMareBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM_37d4016f.jpeg',
      roseWhisperSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__3__c0fc3681.jpeg',
      roseWhisperBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__1__ca2d3a31.jpeg',
      womenTrio: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.33_PM_ea699ec4.jpeg',
      pureSportSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__2__a64b509f.jpeg',
      pureSportBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__1__9a65db25.jpeg',
      midnightAuraSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__1__04175098.jpeg',
      midnightAuraBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM_5c5298d7.jpeg',
      silverCoastBox: '/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg',
      silverCoastPoster: '/assets/aistudio/Create_perfume_advertisement_poster_c17e8ed8_2K_4af4fabc.jpg',
      goldenDropSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__2__057d5868.jpeg',
      goldenDropBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__3__a0e8ae3b.jpeg',
      gentlemenSolo: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__4__0b68b763.jpeg',
      gentlemenBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM_8000bedb.jpeg',
      menTrio: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__1__8f0d9cbb.jpeg',
      menTrioBox: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__2__a13f82bb.jpeg',
      pureAuraSolo: '/assets/aistudio/Edit_perfume_bottle_image_style_843c057d_2K_62c24182.jpg',
      pureAuraBox: '/assets/aistudio/Edit_perfume_product_image_backg__369b0057_2K_544e7ba8.jpg',
      shadowXBox: '/assets/aistudio/Edit_perfume_bottle_image_style_68400488_2K_a813d827.jpg',
      shadowXEditorial: '/assets/aistudio/Woman_holding_perfume_bottle_ad0392be_2K_5f4aeb49.jpg',
      redSignatureBox: '/assets/aistudio/Edit_product_image_with_background_a5f7dad5_2K_996c2c4c.jpg',
      unisexNewArrivalPoster: '/assets/aistudio/Create_luxury_perfume_social_poster_918b246b_2K_387ccad5.jpg',
      bluSeaSolo: '/assets/aistudio/Edit_perfume_bottle_image_style_cc563b40_2K_386e7c08.jpg',
      bluSeaBox: '/assets/aistudio/Edit_product_image_background_0f2721bf_2K_aad28134.jpg',
      qamrahSolo: '/assets/aistudio/Edit_perfume_bottle_image_backgr__863f45e4_2K_183f55bc.jpg',
      qamrahBox: '/assets/aistudio/Edit_perfume_product_image_backg__5450013e_2K_a8fa21c4.jpg',
      unisexBoxTrio: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
    };

    const productsSeed = [
      {
        category_id: getCatId('oceanic-fresh'),
        name: 'Blu Mare',
        slug: 'blu-mare',
        gender: 'women',
        subtitle: 'Sunlit coastal clarity & sea salt freshness',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 18,
        fragrance_family: 'Oceanic Citrus',
        scent_profile: 'Crisp, Aquatic, Salted Citrus',
        top_notes: 'Bergamot, Sea Salt, Crushed Lemon Peel (Provisional)',
        heart_notes: 'Marine Breeze, Cypress, Neroli (Provisional)',
        base_notes: 'Driftwood, White Musk, Ambergris Accord (Provisional)',
        longevity_claim: '6–8 hours (Provisional — update after wear-test)',
        accent_color: '#173A55',
        description:
          'Inspired by the open Mediterranean horizon at dawn. Blu Mare balances crisp citrus brightness with clean coastal minerality in a matte sapphire 50ml flacon.',
        story:
          'Crafted for bright daytime wear in warm Pakistani summers, Blu Mare opens with luminous zest before settling into sunlit stone and sea air.',
        seo_title: 'Blu Mare Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Blu Mare 50ml Eau de Parfum by Al Fajr Scents in Pakistan. Crisp coastal freshness with Cash on Delivery nationwide.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.bluMareSolo,
            alt: 'Al Fajr Scents Blu Mare Eau de Parfum 50ml frosted blue bottle on sunlit white marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.bluMareBox,
            alt: 'Al Fajr Scents Blu Mare Eau de Parfum 50ml inside gilded black calligraphy box on white marble',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.womenTrio,
            alt: 'Al Fajr Scents Women Collection trio featuring Blu Mare, Rose Whisper, and Sabaya Rose',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('oceanic-fresh'),
        name: 'Blu Sea',
        slug: 'blu-sea',
        gender: 'unisex',
        subtitle: 'Deep pelagic reserve in presentation box',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 14,
        fragrance_family: 'Deep Aquatic',
        scent_profile: 'Deep, Marine, Aromatic',
        top_notes: 'Grapefruit Zest, Marine Mist, Mint Leaf (Provisional)',
        heart_notes: 'Clary Sage, Blue Geranium, Ozonic Accord (Provisional)',
        base_notes: 'Cedarwood, Mineral Amber, Clean Musk (Provisional)',
        longevity_claim: '7–9 hours (Provisional — update after wear-test)',
        accent_color: '#0F3A42',
        description:
          'Presented in the signature matte black Al Fajr Scents crest box, Blu Sea is a deeper, silver-capped emerald marine composition distinct from Blu Mare.',
        story:
          'Where Blu Mare captures sunlit coastal air, Blu Sea descends into cooler, deeper currents—balanced by aromatic herbs and structured cedar.',
        seo_title: 'Blu Sea Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Blu Sea 50ml Eau de Parfum in authentic Al Fajr Scents gift packaging. Available across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.bluSeaSolo,
            alt: 'Al Fajr Scents Blu Sea Eau de Parfum 50ml bottle with silver dome cap on white marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.bluSeaBox,
            alt: 'Al Fajr Scents Blu Sea Eau de Parfum 50ml inside gold-embossed black presentation box on walnut wood',
            shot_type: 'packaging',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('amber-spiced'),
        name: 'Silver Coast',
        slug: 'silver-coast',
        gender: 'unisex',
        subtitle: 'Emerald mineral mist meets golden sunset amber',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 20,
        fragrance_family: 'Emerald Aromatic Amber',
        scent_profile: 'Fresh Green, Golden, Radiant',
        top_notes: 'Green Mandarin, Crushed Cardamom, Coastal Mist (Provisional)',
        heart_notes: 'Vetiver, Fig Leaf, Warm Neroli (Provisional)',
        base_notes: 'Golden Amber, Sandalwood, Oakmoss (Provisional)',
        longevity_claim: '8+ hours (Provisional — update after wear-test)',
        accent_color: '#153F35',
        description:
          'Housed in an emerald-to-amber gradient glass flacon crowned with a polished gold dome, Silver Coast bridges crisp mountain greenery and warm coastal twilight.',
        story:
          'Designed as a versatile signature from morning meetings to sunset gatherings, Silver Coast evolves seamlessly from crisp botanical brightness to golden warmth.',
        seo_title: 'Silver Coast Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Silver Coast 50ml Eau de Parfum by Al Fajr Scents. Emerald freshness and golden amber depth across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.silverCoastBox,
            alt: 'Al Fajr Scents Silver Coast Eau de Parfum 50ml bottle in gilded black box on grey marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.silverCoastPoster,
            alt: 'Al Fajr Scents Silver Coast 50ml campaign showcase — Unveil Your Mystery',
            shot_type: 'campaign',
            is_primary: 0,
          },
          {
            url: STUDIO.unisexBoxTrio,
            alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast in box, and Pure Aura',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('woody-smoky'),
        name: 'Shadow X',
        slug: 'shadow-x',
        gender: 'unisex',
        subtitle: 'Smoked obsidian oud & dark incense warmth',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2800,
        compare_at_price_pkr: 5600,
        stock_quantity: 15,
        fragrance_family: 'Smoky Woody Amber',
        scent_profile: 'Smoky, Resinous, Commanding',
        top_notes: 'Black Cardamom, Saffron, Roasted Pepper (Provisional)',
        heart_notes: 'Smoked Agarwood, Labdanum, Incense Smoke (Provisional)',
        base_notes: 'Dark Amber, Patchouli, Charred Cedar (Provisional)',
        longevity_claim: '10+ hours (Provisional — update after wear-test)',
        accent_color: '#4A2F1B',
        description:
          'Deep, atmospheric, and magnetic. Shadow X pairs smoked woods and dark amber resins inside a matte obsidian flacon with a polished black dome cap.',
        story:
          'Built for evening occasions, formal wear, and cooler nights—Shadow X leaves an unmistakable, composed trail without overpowering the room.',
        seo_title: 'Shadow X Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Shadow X 50ml Eau de Parfum by Al Fajr Scents. Smoked obsidian woods and dark amber in Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.shadowXBox,
            alt: 'Al Fajr Scents Shadow Eau de Parfum 50ml matte obsidian bottle inside gilded black presentation box',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.shadowXEditorial,
            alt: 'Al Fajr Scents Shadow 50ml Eau de Parfum editorial lifestyle campaign',
            shot_type: 'campaign',
            is_primary: 0,
          },
          {
            url: STUDIO.menTrio,
            alt: 'Al Fajr Scents Pure Sport, Shadow, and Gentlemen 50ml bottles on dark marble',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('woody-smoky'),
        name: 'Midnight Aura',
        slug: 'midnight-aura',
        gender: 'men',
        subtitle: 'Understated obsidian smoke & resinous calm',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 16,
        fragrance_family: 'Dark Woody Musk',
        scent_profile: 'Nocturnal, Smooth, Velvety',
        top_notes: 'Elemi Resin, Pink Pepper, Bergamot Rind (Provisional)',
        heart_notes: 'Oud Wood, Cashmere Iris, Frankincense (Provisional)',
        base_notes: 'Amber Resin, Black Musk, Guaiac Wood (Provisional)',
        longevity_claim: '9–11 hours (Provisional — update after wear-test)',
        accent_color: '#1F1E1C',
        description:
          'A study in quiet nocturnal luxury. Midnight Aura rests inside a matte smoky-charcoal bottle, marrying raw oud wood and golden resin with velvet musk.',
        story:
          'Formulated for those who prefer depth over volume—an intimate yet enduring signature crafted for late evenings.',
        seo_title: 'Midnight Aura Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Midnight Aura 50ml Eau de Parfum by Al Fajr Scents. Smoky oud and resinous elegance across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.midnightAuraSolo,
            alt: 'Al Fajr Scents Midnight Aura Eau de Parfum 50ml matte charcoal bottle on dark marble with brass lantern',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.midnightAuraBox,
            alt: 'Al Fajr Scents Midnight Aura Eau de Parfum 50ml inside gilded black presentation box on dark marble',
            shot_type: 'packaging',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('floral-velvet'),
        name: 'Rose Whisper',
        slug: 'rose-whisper',
        gender: 'women',
        subtitle: 'Midnight sapphire rose & gilded velvet box',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 22,
        fragrance_family: 'Velvet Floral Amber',
        scent_profile: 'Romantic, Poised, Luminous Floral',
        top_notes: 'Saffron Thread, Mandarin Blossom, Pear Mist (Provisional)',
        heart_notes: 'Damask Rose, Midnight Peony, Jasmine Sambac (Provisional)',
        base_notes: 'Soft Cashmeran, White Amber, Creamy Sandalwood (Provisional)',
        longevity_claim: '8+ hours (Provisional — update after wear-test)',
        accent_color: '#182B49',
        description:
          'Sapphire frosted glass meets timeless Damascus rose. Rose Whisper arrives in the signature black Al Fajr presentation case with gold Arabic calligraphy.',
        story:
          'Neither overly sweet nor powdery—Rose Whisper captures cool midnight petals warmed by golden saffron and smooth sandalwood.',
        seo_title: 'Rose Whisper Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Rose Whisper 50ml Eau de Parfum by Al Fajr Scents in luxury gift packaging across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.roseWhisperSolo,
            alt: 'Al Fajr Scents Rose Whisper Eau de Parfum 50ml frosted blue bottle on white marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.roseWhisperBox,
            alt: 'Al Fajr Scents Rose Whisper Eau de Parfum 50ml inside gilded black Al Fajr presentation box',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.womenTrio,
            alt: 'Al Fajr Scents Women Collection trio featuring Blu Mare, Rose Whisper, and Sabaya Rose',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('amber-spiced'),
        name: 'Qamrah',
        slug: 'qamrah',
        gender: 'unisex',
        subtitle: 'Spiced emerald-amber glow with gilded dome',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2800,
        compare_at_price_pkr: 5600,
        stock_quantity: 12,
        fragrance_family: 'Oriental Amber Spice',
        scent_profile: 'Warm, Spiced, Regal',
        top_notes: 'Cinnamon Bark, Nutmeg, Green Bergamot (Provisional)',
        heart_notes: 'Roasted Praline, Dates, Myrrh (Provisional)',
        base_notes: 'Golden Amber, Tonka Bean, Benzoin (Provisional)',
        longevity_claim: '9+ hours (Provisional — update after wear-test)',
        accent_color: '#1A4738',
        description:
          'Named for moonlit warmth, Qamrah pairs glowing amber spice with polished gold presentation and an emerald-to-honey glass silhouette.',
        story:
          'Crafted for celebratory evenings and heritage gatherings, Qamrah wraps rich spices in luminous resinous sweetness.',
        seo_title: 'Qamrah Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Qamrah 50ml Eau de Parfum by Al Fajr Scents. Spiced golden amber luxury fragrance in Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.qamrahSolo,
            alt: 'Al Fajr Scents Qamrah Eau de Parfum 50ml emerald-amber bottle with gold dome cap',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.qamrahBox,
            alt: 'Al Fajr Scents Qamrah Eau de Parfum 50ml inside gilded black box on dark stone slab',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.unisexBoxTrio,
            alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast, and Pure Aura',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('woody-smoky'),
        name: 'Gentlemen',
        slug: 'gentlemen',
        gender: 'men',
        subtitle: 'Tailored frosted olive, leather & vetiver',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2800,
        compare_at_price_pkr: 5600,
        stock_quantity: 14,
        fragrance_family: 'Woody Leather',
        scent_profile: 'Tailored, Crisp, Leathered',
        top_notes: 'Black Pepper, Lavender, Juniper Berry (Provisional)',
        heart_notes: 'Orris Root, Aged Leather, Clary Sage (Provisional)',
        base_notes: 'Haitian Vetiver, Patchouli, Dark Cedar (Provisional)',
        longevity_claim: '8–10 hours (Provisional — update after wear-test)',
        accent_color: '#231C18',
        description:
          'Sharp tailoring in a frosted olive-gold vessel. Gentlemen balances aromatic spice and dry vetiver over supple dark leather.',
        story:
          'Composed for boardrooms, black-tie evenings, and composed daily discipline.',
        seo_title: 'Gentlemen Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Gentlemen 50ml Eau de Parfum by Al Fajr Scents. Tailored woody leather fragrance in Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.gentlemenSolo,
            alt: 'Al Fajr Scents Gentlemen Eau de Parfum 50ml frosted olive bottle on dark marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.gentlemenBox,
            alt: 'Al Fajr Scents Gentlemen Eau de Parfum 50ml inside black presentation box with brass lantern',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.menTrioBox,
            alt: 'Al Fajr Scents Men Collection featuring Shadow, Gentlemen in box, and Pure Sport',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('amber-spiced'),
        name: 'Golden Drop',
        slug: 'golden-drop',
        gender: 'men',
        subtitle: 'Liquid amber reserve in collector presentation box',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 10,
        fragrance_family: 'Pure Amber Honeyed Wood',
        scent_profile: 'Honeyed, Resinous, Golden',
        top_notes: 'Blood Orange, Saffron, Golden Cardamom (Provisional)',
        heart_notes: 'Wild Honey Accord, Amber Resin, Labdanum (Provisional)',
        base_notes: 'Madagascar Vanilla, Sandalwood, White Oud (Provisional)',
        longevity_claim: '9+ hours (Provisional — update after wear-test)',
        accent_color: '#6E471C',
        description:
          'Captured in a matte bronze-amber bottle inside the authentic Al Fajr Scents gold-calligraphy gift box, Golden Drop radiates warm resinous luxury.',
        story:
          'An opulent amber signature crafted for gifting and evening wear across every season.',
        seo_title: 'Golden Drop Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Golden Drop 50ml Eau de Parfum in authentic Al Fajr Scents presentation box across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.goldenDropSolo,
            alt: 'Al Fajr Scents Golden Drop 50ml Eau de Parfum amber bottle on dark marble with lantern',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.goldenDropBox,
            alt: 'Al Fajr Scents Golden Drop 50ml Eau de Parfum inside black presentation box on dark marble',
            shot_type: 'packaging',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('woody-smoky'),
        name: 'Oud X',
        slug: 'oud-x',
        gender: 'men',
        subtitle: 'Crisp blue sapphire woods & smoked oud clarity',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 14,
        fragrance_family: 'Modern Woody Oud',
        scent_profile: 'Crisp, Woody, Aristocratic',
        top_notes: 'Blue Cypress, Elemi, Cool Bergamot (Provisional)',
        heart_notes: 'Aged Agarwood, Kashmiri Saffron, Cedar Leaf (Provisional)',
        base_notes: 'White Oud, Cashmere Musk, Dark Amber (Provisional)',
        longevity_claim: '9–11 hours (Provisional — update after wear-test)',
        accent_color: '#1D4F91',
        description:
          'A contemporary balance of cool marine brightness and refined oud wood inside a frosted sapphire 50ml bottle with a black dome cap.',
        story:
          'Created for wearers who want the prestige of traditional oud without heavy sweetness—wearable day through night.',
        seo_title: 'Oud X Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Oud X 50ml Eau de Parfum by Al Fajr Scents. Modern sapphire agarwood fragrance in Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.oudXSolo,
            alt: 'Al Fajr Scents Oud X Eau de Parfum 50ml frosted blue bottle on dark marble with lantern',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.oudXBox,
            alt: 'Al Fajr Scents Oud X Eau de Parfum 50ml frosted blue bottle inside presentation box',
            shot_type: 'packaging',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('floral-velvet'),
        name: 'Sabaya Rose',
        slug: 'sabaya-rose',
        gender: 'women',
        subtitle: 'Royal cobalt rose petals & golden citrus musk',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 16,
        fragrance_family: 'Luminous Floral Musk',
        scent_profile: 'Radiant, Floral, Poised',
        top_notes: 'Pink Grapefruit, White Peach, Bergamot (Provisional)',
        heart_notes: 'Taif Rose, Velvet Magnolia, Lily of the Valley (Provisional)',
        base_notes: 'Silk Musk, Sandalwood, Pale Amber (Provisional)',
        longevity_claim: '8+ hours (Provisional — update after wear-test)',
        accent_color: '#2A3380',
        description:
          'Set in a deep royal-cobalt frosted flacon, Sabaya Rose pairs luminous Taif rose petals with soft powdery musk and bright citrus lift.',
        story:
          'Composed as an elevated daily floral signature that transitions gracefully from sunlit afternoons to evening dinners.',
        seo_title: 'Sabaya Rose Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Sabaya Rose 50ml Eau de Parfum by Al Fajr Scents across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.sabayaRoseSolo,
            alt: 'Al Fajr Scents Sabaya Rose Eau de Parfum 50ml cobalt bottle on marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.sabayaRoseBoxTrio,
            alt: 'Al Fajr Scents Sabaya Rose inside gilded presentation box beside Blu Mare and Rose Whisper',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.sabayaRosePoster,
            alt: 'Al Fajr Scents Sabaya Rose luxury floral showcase with lavender roses',
            shot_type: 'campaign',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('oceanic-fresh'),
        name: 'Pure Sport',
        slug: 'pure-sport',
        gender: 'men',
        subtitle: 'Kinetic frosted sage citrus, mint & clean woods',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 19,
        fragrance_family: 'Aromatic Citrus Sport',
        scent_profile: 'Energetic, Crisp, Clean',
        top_notes: 'Mandarin Zest, Crushed Mint, Aldehydes (Provisional)',
        heart_notes: 'White Pepper, Neroli, Aquatic Sage (Provisional)',
        base_notes: 'Cedarwood, Tonka Bean, Clean Vetiver (Provisional)',
        longevity_claim: '7–9 hours (Provisional — update after wear-test)',
        accent_color: '#4F5A36',
        description:
          'Encased in a brushed sage-metallic 50ml flacon, Pure Sport brings invigorating citrus clarity and clean cedar energy to active daily wear.',
        story:
          'Formulated for warm weather endurance, gym-to-office transitions, and fresh daytime confidence.',
        seo_title: 'Pure Sport Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Pure Sport 50ml Eau de Parfum by Al Fajr Scents in Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.pureSportSolo,
            alt: 'Al Fajr Scents Pure Sport Eau de Parfum 50ml smoky charcoal bottle on dark marble',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.pureSportBox,
            alt: 'Al Fajr Scents Pure Sport Eau de Parfum 50ml inside gilded presentation box on dark marble',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.menTrio,
            alt: 'Al Fajr Scents Men Collection bottles featuring Pure Sport, Shadow, and Gentlemen',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('amber-spiced'),
        name: 'Pure Aura',
        slug: 'pure-aura',
        gender: 'unisex',
        subtitle: 'Golden amber prism topped with polished brass dome',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 15,
        fragrance_family: 'Warm Amber Musk',
        scent_profile: 'Luminous, Warm, Intimate',
        top_notes: 'Golden Pear, Cardamom Pod, White Bergamot (Provisional)',
        heart_notes: 'Orange Blossom, Ambergris, Velvet Cashmeran (Provisional)',
        base_notes: 'Benzoin Tears, Creamy Sandalwood, Musk (Provisional)',
        longevity_claim: '8–10 hours (Provisional — update after wear-test)',
        accent_color: '#9A6B21',
        description:
          'Glowing from cool teal light into molten amber glass, Pure Aura radiates warm cardamom, orange blossom, and silky benzoin resin.',
        story:
          'Crafted to mirror first light at dawn—quietly radiant, inviting, and effortlessly enduring.',
        seo_title: 'Pure Aura Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Pure Aura 50ml Eau de Parfum by Al Fajr Scents in luxury gift box across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.pureAuraSolo,
            alt: 'Al Fajr Scents Pure Aura Eau de Parfum 50ml emerald-amber bottle with gold dome cap',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.pureAuraBox,
            alt: 'Al Fajr Scents Pure Aura Eau de Parfum 50ml inside black box on mirrored tray',
            shot_type: 'packaging',
            is_primary: 0,
          },
          {
            url: STUDIO.unisexBoxTrio,
            alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast, and Pure Aura',
            shot_type: 'collection',
            is_primary: 0,
          },
        ],
      },
      {
        category_id: getCatId('amber-spiced'),
        name: 'Red Signature',
        slug: 'red-signature',
        gender: 'unisex',
        subtitle: 'Emerald-spiced saffron, blood orange & golden woods',
        concentration: 'Eau de Parfum',
        size_ml: 50,
        price_pkr: 2500,
        compare_at_price_pkr: 5000,
        stock_quantity: 13,
        fragrance_family: 'Spiced Citrus Amber',
        scent_profile: 'Bold, Regal, Expressive',
        top_notes: 'Blood Orange, Kashmiri Saffron, Crushed Pink Pepper (Provisional)',
        heart_notes: 'Amberwood, Spiced Jasmine, Fir Balsam (Provisional)',
        base_notes: 'Cedar Resin, Burnt Sugar Accord, Oakmoss (Provisional)',
        longevity_claim: '9–11 hours (Provisional — update after wear-test)',
        accent_color: '#8B261D',
        description:
          'Radiant emerald-to-sunset glass crowned with a mirrored gold dome, Red Signature makes a commanding entrance with spiced saffron and warm amberwood.',
        story:
          'Designed for milestone celebrations, formal evenings, and unmistakable signature projection.',
        seo_title: 'Red Signature Eau de Parfum 50ml | Al Fajr Scents',
        seo_description:
          'Shop Red Signature 50ml Eau de Parfum by Al Fajr Scents across Pakistan.',
        is_featured: 1,
        images: [
          {
            url: STUDIO.redSignatureBox,
            alt: 'Al Fajr Scents Red Signature Eau de Parfum 50ml emerald-gold bottle inside gilded black box',
            shot_type: 'packshot',
            is_primary: 1,
          },
          {
            url: STUDIO.unisexNewArrivalPoster,
            alt: 'Al Fajr Scents luxury emerald-amber fragrance showcase on cream pedestal with orchids',
            shot_type: 'campaign',
            is_primary: 0,
          },
        ],
      },
    ];

    const insertProd = db.prepare(`
      INSERT INTO products (
        category_id, name, slug, subtitle, concentration, size_ml, price_pkr, compare_at_price_pkr, stock_quantity,
        fragrance_family, scent_profile, top_notes, heart_notes, base_notes, longevity_claim,
        accent_color, description, story, seo_title, seo_description, is_visible, is_featured, is_verified_data, gender
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, ?)
    `);
    const insertImg = db.prepare(`
      INSERT INTO product_images (product_id, image_url, alt_text, shot_type, sort_order, is_primary)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const seedTx = db.transaction(() => {
      for (const p of productsSeed) {
        const res = insertProd.run(
          p.category_id,
          p.name,
          p.slug,
          p.subtitle,
          p.concentration,
          p.size_ml,
          p.price_pkr,
          p.compare_at_price_pkr ?? null,
          p.stock_quantity,
          p.fragrance_family,
          p.scent_profile,
          p.top_notes,
          p.heart_notes,
          p.base_notes,
          p.longevity_claim,
          p.accent_color,
          p.description,
          p.story,
          p.seo_title,
          p.seo_description,
          p.is_featured,
          p.gender
        );
        const prodId = Number(res.lastInsertRowid);
        p.images.forEach((img, idx) => {
          insertImg.run(prodId, img.url, img.alt, img.shot_type, idx, img.is_primary);
        });
      }
    });
    seedTx();
  }

  // Seed journal articles (the 6 fragrance education articles outlined in strategy)
  const journalCount = (db.prepare('SELECT COUNT(*) as c FROM journal_articles').get() as { c: number }).c;
  if (journalCount === 0) {
    const articles = [
      {
        title: 'How to Choose Your Signature Perfume',
        slug: 'how-to-choose-your-signature-perfume',
        category: 'Scent Discovery',
        read_time: '4 min read',
        excerpt: 'A calm, structured method for matching fragrance families to climate, personal wardrobe, and skin chemistry.',
        content: `Selecting a signature fragrance begins with understanding how scent evolves over hours rather than seconds. The opening spray reveals bright top notes—citrus, salt, or cardamom—that lift within twenty minutes to reveal the fragrance heart.\n\nIn Pakistan's varied climate, crisp oceanic and green-amber creations like Blu Mare and Silver Coast perform effortlessly through warm afternoons, while deeper woody-resinous compositions such as Shadow X and Midnight Aura project refined presence into evening gatherings.\n\nWear any candidate across a full day before deciding. Notice how it settles on fabric and skin six hours later—that enduring base is your true signature.`,
        cover_image: '/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg',
        related_product_slug: 'silver-coast',
      },
      {
        title: 'Understanding Top, Heart and Base Notes',
        slug: 'understanding-top-heart-and-base-notes',
        category: 'Fragrance Education',
        read_time: '5 min read',
        excerpt: 'Why fine perfumery unfolds in three acts, from first impression to the final lingering trail.',
        content: `Every Eau de Parfum is composed like a three-act narrative. Top notes—light molecules such as bergamot, sea salt, or pink pepper—form the opening greeting and evaporate cleanly within 15 to 45 minutes.\n\nHeart notes emerge as the warmth of skin develops the blend: Damascus rose, sage, vetiver, and aromatic spices define the character of the perfume for the next three to five hours.\n\nFinally, base notes of oud wood, amber resin, sandalwood, and clean musk anchor the composition, creating a lasting foundation that lingers quietly on pulse points and collars.`,
        cover_image: '/assets/aistudio/Edit_perfume_bottle_image_style_68400488_2K_a813d827.jpg',
        related_product_slug: 'shadow-x',
      },
      {
        title: 'How to Make Your Fragrance Last Longer',
        slug: 'how-to-make-your-fragrance-last-longer',
        category: 'Wear & Care',
        read_time: '3 min read',
        excerpt: 'Practical techniques for hydration, pulse-point application, and proper bottle storage away from heat.',
        content: `Fragrance evaporates rapidly from dry skin. Applying an unscented moisturizer before spraying Eau de Parfum creates a lipid barrier that slows evaporation and preserves delicate heart notes.\n\nFocus on warm pulse points—wrists, collarbones, and behind the ears—without rubbing wrists together, which crushes top-note structure. A single mist over natural-fiber clothing also extends longevity significantly.\n\nEqually important is storage: keep your Al Fajr flacon in its presentation box or a cool, shaded drawer away from direct sunlight and bathroom humidity.`,
        cover_image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__3__c0fc3681.jpeg',
        related_product_slug: 'rose-whisper',
      },
      {
        title: 'Guide to Fresh, Woody and Amber Fragrances',
        slug: 'guide-to-fresh-woody-and-amber-fragrances',
        category: 'Olfactory Families',
        read_time: '5 min read',
        excerpt: 'Comparing crisp marine compositions, tailored dark woods, and luminous spiced ambers.',
        content: `Understanding the three core pillars of modern niche perfumery simplifies every fragrance wardrobe:\n\n1. Fresh & Oceanic (Blu Mare, Blu Sea, Pure Sport): Built on citrus rind, marine minerality, and crisp botanicals for effortless daytime clarity.\n\n2. Woody & Smoky (Shadow X, Midnight Aura, Gentlemen, Oud X): Anchored by cedar, vetiver, leather, and oud smoke for structured evening poise.\n\n3. Amber & Spiced (Silver Coast, Qamrah, Golden Drop, Pure Aura, Red Signature): Rich with golden resins, warm cardamom, and smooth sandalwood that bridge heritage warmth with contemporary minimalism.`,
        cover_image: '/assets/aistudio/Edit_perfume_bottle_image_backgr__863f45e4_2K_183f55bc.jpg',
        related_product_slug: 'qamrah',
      },
      {
        title: "Perfume Layering: A Beginner's Guide",
        slug: 'perfume-layering-beginners-guide',
        category: 'Scent Stacking',
        read_time: '4 min read',
        excerpt: 'Combining two complementary Eau de Parfums to create a personal olfactory signature.',
        content: `Scent layering pairs a grounding base fragrance with a brighter top fragrance so their trails intersect without clashing. Always spray the heavier, deeper scent first—such as Midnight Aura or Shadow X—and allow it to settle for two minutes before misting a lighter aquatic or floral accent above it.\n\nRecommended Al Fajr Pairings:\n• Midnight Aura + Rose Whisper: Velvety dark smoke softened by cool sapphire rose.\n• Shadow X + Silver Coast: Resinous oud lifted by emerald citrus and golden warmth.\n• Golden Drop + Blu Mare: Crisp coastal salt grounded by warm honeyed amber.`,
        cover_image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__1__04175098.jpeg',
        related_product_slug: 'midnight-aura',
      },
      {
        title: 'Choosing a Fragrance for Different Occasions',
        slug: 'choosing-fragrance-for-different-occasions',
        category: 'Wardrobe Curation',
        read_time: '4 min read',
        excerpt: 'From daytime office clarity and coastal travel to formal weddings and evening gifting.',
        content: `Just as fabrics shift between linen afternoons and tailored wool evenings, a curated perfume shelf adapts to setting and season.\n\nFor daily work and sunlit travel, Blu Mare, Pure Sport, and Silver Coast deliver clean radiance without crowding shared spaces. For formal meetings and evening dinners, Gentlemen and Oud X offer crisp discipline. For weddings, Eid celebrations, and memorable gifting, Rose Whisper, Sabaya Rose, Qamrah, and Red Signature arrive ready in gilded Al Fajr presentation cases.`,
        cover_image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__4__0b68b763.jpeg',
        related_product_slug: 'gentlemen',
      },
    ];

    const insertArt = db.prepare(`
      INSERT INTO journal_articles (title, slug, category, read_time, excerpt, content, cover_image, related_product_slug)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of articles) {
      insertArt.run(a.title, a.slug, a.category, a.read_time, a.excerpt, a.content, a.cover_image, a.related_product_slug);
    }
  }

  // Idempotent migration: upgrade any existing DB away from AI-rendered images to the 14 studio product-in-box photos and ensure all 14 products exist
  syncStudioCatalogMedia();
}

function syncStudioCatalogMedia(): void {
  const getCatId = (slug: string) =>
    (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug) as { id: number } | undefined)?.id ?? null;

  const catalogMediaV3: Record<
    string,
    Array<{ url: string; alt: string; shot_type: string; is_primary: number }>
  > = {
    'blu-mare': [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__2__9153f7f1.jpeg',
        alt: 'Al Fajr Scents Blu Mare Eau de Parfum 50ml frosted blue bottle on sunlit white marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM_37d4016f.jpeg',
        alt: 'Al Fajr Scents Blu Mare Eau de Parfum 50ml inside gilded black calligraphy box on white marble',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.33_PM_ea699ec4.jpeg',
        alt: 'Al Fajr Scents Women Collection trio featuring Blu Mare, Rose Whisper, and Sabaya Rose',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    'blu-sea': [
      {
        url: '/assets/aistudio/Edit_perfume_bottle_image_style_cc563b40_2K_386e7c08.jpg',
        alt: 'Al Fajr Scents Blu Sea Eau de Parfum 50ml bottle with silver dome cap on white marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/Edit_product_image_background_0f2721bf_2K_aad28134.jpg',
        alt: 'Al Fajr Scents Blu Sea Eau de Parfum 50ml inside gold-embossed black presentation box on walnut wood',
        shot_type: 'packaging',
        is_primary: 0,
      },
    ],
    'silver-coast': [
      {
        url: '/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg',
        alt: 'Al Fajr Scents Silver Coast Eau de Parfum 50ml bottle in gilded black box on grey marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/Create_perfume_advertisement_poster_c17e8ed8_2K_4af4fabc.jpg',
        alt: 'Al Fajr Scents Silver Coast 50ml campaign showcase — Unveil Your Mystery',
        shot_type: 'campaign',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
        alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast in box, and Pure Aura',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    'shadow-x': [
      {
        url: '/assets/aistudio/Edit_perfume_bottle_image_style_68400488_2K_a813d827.jpg',
        alt: 'Al Fajr Scents Shadow Eau de Parfum 50ml matte obsidian bottle inside gilded black presentation box',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/Woman_holding_perfume_bottle_ad0392be_2K_5f4aeb49.jpg',
        alt: 'Al Fajr Scents Shadow 50ml Eau de Parfum editorial lifestyle campaign',
        shot_type: 'campaign',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__1__8f0d9cbb.jpeg',
        alt: 'Al Fajr Scents Pure Sport, Shadow, and Gentlemen 50ml bottles on dark marble',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    'midnight-aura': [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__1__04175098.jpeg',
        alt: 'Al Fajr Scents Midnight Aura Eau de Parfum 50ml matte charcoal bottle on dark marble with brass lantern',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM_5c5298d7.jpeg',
        alt: 'Al Fajr Scents Midnight Aura Eau de Parfum 50ml inside gilded black presentation box on dark marble',
        shot_type: 'packaging',
        is_primary: 0,
      },
    ],
    'rose-whisper': [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__3__c0fc3681.jpeg',
        alt: 'Al Fajr Scents Rose Whisper Eau de Parfum 50ml frosted blue bottle on white marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__1__ca2d3a31.jpeg',
        alt: 'Al Fajr Scents Rose Whisper Eau de Parfum 50ml inside gilded black Al Fajr presentation box',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.33_PM_ea699ec4.jpeg',
        alt: 'Al Fajr Scents Women Collection trio featuring Blu Mare, Rose Whisper, and Sabaya Rose',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    qamrah: [
      {
        url: '/assets/aistudio/Edit_perfume_bottle_image_backgr__863f45e4_2K_183f55bc.jpg',
        alt: 'Al Fajr Scents Qamrah Eau de Parfum 50ml emerald-amber bottle with gold dome cap',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/Edit_perfume_product_image_backg__5450013e_2K_a8fa21c4.jpg',
        alt: 'Al Fajr Scents Qamrah Eau de Parfum 50ml inside gilded black box on dark stone slab',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
        alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast, and Pure Aura',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    gentlemen: [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__4__0b68b763.jpeg',
        alt: 'Al Fajr Scents Gentlemen Eau de Parfum 50ml frosted olive bottle on dark marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM_8000bedb.jpeg',
        alt: 'Al Fajr Scents Gentlemen Eau de Parfum 50ml inside black presentation box with brass lantern',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__2__a13f82bb.jpeg',
        alt: 'Al Fajr Scents Men Collection featuring Shadow, Gentlemen in box, and Pure Sport',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    'golden-drop': [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__2__057d5868.jpeg',
        alt: 'Al Fajr Scents Golden Drop 50ml Eau de Parfum amber bottle on dark marble with lantern',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__3__a0e8ae3b.jpeg',
        alt: 'Al Fajr Scents Golden Drop 50ml Eau de Parfum inside black presentation box on dark marble',
        shot_type: 'packaging',
        is_primary: 0,
      },
    ],
    'oud-x': [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__4__5905c976.jpeg',
        alt: 'Al Fajr Scents Oud X Eau de Parfum 50ml frosted blue bottle on dark marble with lantern',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__3__80d70dfd.jpeg',
        alt: 'Al Fajr Scents Oud X Eau de Parfum 50ml frosted blue bottle inside presentation box',
        shot_type: 'packaging',
        is_primary: 0,
      },
    ],
    'sabaya-rose': [
      {
        url: '/assets/aistudio/Edit_perfume_image_background_5396367e_2K_fb58b96f.jpg',
        alt: 'Al Fajr Scents Sabaya Rose Eau de Parfum 50ml cobalt bottle on marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM_4950de6d.jpeg',
        alt: 'Al Fajr Scents Sabaya Rose inside gilded presentation box beside Blu Mare and Rose Whisper',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/Create_social_media_perfume_poster_2a86cad9_2K_61497b86.jpg',
        alt: 'Al Fajr Scents Sabaya Rose luxury floral showcase with lavender roses',
        shot_type: 'campaign',
        is_primary: 0,
      },
    ],
    'pure-sport': [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__2__a64b509f.jpeg',
        alt: 'Al Fajr Scents Pure Sport Eau de Parfum 50ml smoky charcoal bottle on dark marble',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.23_PM__1__9a65db25.jpeg',
        alt: 'Al Fajr Scents Pure Sport Eau de Parfum 50ml inside gilded presentation box on dark marble',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.14.32_PM__1__8f0d9cbb.jpeg',
        alt: 'Al Fajr Scents Men Collection bottles featuring Pure Sport, Shadow, and Gentlemen',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    'pure-aura': [
      {
        url: '/assets/aistudio/Edit_perfume_bottle_image_style_843c057d_2K_62c24182.jpg',
        alt: 'Al Fajr Scents Pure Aura Eau de Parfum 50ml emerald-amber bottle with gold dome cap',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/Edit_perfume_product_image_backg__369b0057_2K_544e7ba8.jpg',
        alt: 'Al Fajr Scents Pure Aura Eau de Parfum 50ml inside black box on mirrored tray',
        shot_type: 'packaging',
        is_primary: 0,
      },
      {
        url: '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg',
        alt: 'Al Fajr Scents Unisex Reserve featuring Qamrah, Silver Coast, and Pure Aura',
        shot_type: 'collection',
        is_primary: 0,
      },
    ],
    'red-signature': [
      {
        url: '/assets/aistudio/Edit_product_image_with_background_a5f7dad5_2K_996c2c4c.jpg',
        alt: 'Al Fajr Scents Red Signature Eau de Parfum 50ml emerald-gold bottle inside gilded black box',
        shot_type: 'packshot',
        is_primary: 1,
      },
      {
        url: '/assets/aistudio/Create_luxury_perfume_social_poster_918b246b_2K_387ccad5.jpg',
        alt: 'Al Fajr Scents luxury emerald-amber fragrance showcase on cream pedestal with orchids',
        shot_type: 'campaign',
        is_primary: 0,
      },
    ],
  };

  const additionalProducts = [
    {
      category_id: getCatId('woody-smoky'),
      name: 'Oud X',
      slug: 'oud-x',
      gender: 'men',
      subtitle: 'Crisp blue sapphire woods & smoked oud clarity',
      price_pkr: 2500,
      compare_at_price_pkr: 5000,
      stock_quantity: 14,
      fragrance_family: 'Modern Woody Oud',
      scent_profile: 'Crisp, Woody, Aristocratic',
      top_notes: 'Blue Cypress, Elemi, Cool Bergamot (Provisional)',
      heart_notes: 'Aged Agarwood, Kashmiri Saffron, Cedar Leaf (Provisional)',
      base_notes: 'White Oud, Cashmere Musk, Dark Amber (Provisional)',
      longevity_claim: '9–11 hours (Provisional — update after wear-test)',
      accent_color: '#1D4F91',
      description:
        'A contemporary balance of cool marine brightness and refined oud wood inside a frosted sapphire 50ml bottle with a black dome cap.',
      story:
        'Created for wearers who want the prestige of traditional oud without heavy sweetness—wearable day through night.',
    },
    {
      category_id: getCatId('floral-velvet'),
      name: 'Sabaya Rose',
      slug: 'sabaya-rose',
      gender: 'women',
      subtitle: 'Royal cobalt rose petals & golden citrus musk',
      price_pkr: 2500,
      compare_at_price_pkr: 5000,
      stock_quantity: 16,
      fragrance_family: 'Luminous Floral Musk',
      scent_profile: 'Radiant, Floral, Poised',
      top_notes: 'Pink Grapefruit, White Peach, Bergamot (Provisional)',
      heart_notes: 'Taif Rose, Velvet Magnolia, Lily of the Valley (Provisional)',
      base_notes: 'Silk Musk, Sandalwood, Pale Amber (Provisional)',
      longevity_claim: '8+ hours (Provisional — update after wear-test)',
      accent_color: '#2A3380',
      description:
        'Set in a deep royal-cobalt frosted flacon, Sabaya Rose pairs luminous Taif rose petals with soft powdery musk and bright citrus lift.',
      story:
        'Composed as an elevated daily floral signature that transitions gracefully from sunlit afternoons to evening dinners.',
    },
    {
      category_id: getCatId('oceanic-fresh'),
      name: 'Pure Sport',
      slug: 'pure-sport',
      gender: 'men',
      subtitle: 'Kinetic frosted sage citrus, mint & clean woods',
      price_pkr: 2500,
      compare_at_price_pkr: 5000,
      stock_quantity: 19,
      fragrance_family: 'Aromatic Citrus Sport',
      scent_profile: 'Energetic, Crisp, Clean',
      top_notes: 'Mandarin Zest, Crushed Mint, Aldehydes (Provisional)',
      heart_notes: 'White Pepper, Neroli, Aquatic Sage (Provisional)',
      base_notes: 'Cedarwood, Tonka Bean, Clean Vetiver (Provisional)',
      longevity_claim: '7–9 hours (Provisional — update after wear-test)',
      accent_color: '#4F5A36',
      description:
        'Encased in a brushed sage-metallic 50ml flacon, Pure Sport brings invigorating citrus clarity and clean cedar energy to active daily wear.',
      story:
        'Formulated for warm weather endurance, gym-to-office transitions, and fresh daytime confidence.',
    },
    {
      category_id: getCatId('amber-spiced'),
      name: 'Pure Aura',
      slug: 'pure-aura',
      gender: 'unisex',
      subtitle: 'Golden amber prism topped with polished brass dome',
      price_pkr: 2500,
      compare_at_price_pkr: 5000,
      stock_quantity: 15,
      fragrance_family: 'Warm Amber Musk',
      scent_profile: 'Luminous, Warm, Intimate',
      top_notes: 'Golden Pear, Cardamom Pod, White Bergamot (Provisional)',
      heart_notes: 'Orange Blossom, Ambergris, Velvet Cashmeran (Provisional)',
      base_notes: 'Benzoin Tears, Creamy Sandalwood, Musk (Provisional)',
      longevity_claim: '8–10 hours (Provisional — update after wear-test)',
      accent_color: '#9A6B21',
      description:
        'Glowing from cool teal light into molten amber glass, Pure Aura radiates warm cardamom, orange blossom, and silky benzoin resin.',
      story:
        'Crafted to mirror first light at dawn—quietly radiant, inviting, and effortlessly enduring.',
    },
    {
      category_id: getCatId('amber-spiced'),
      name: 'Red Signature',
      slug: 'red-signature',
      gender: 'unisex',
      subtitle: 'Emerald-spiced saffron, blood orange & golden woods',
      price_pkr: 2500,
      compare_at_price_pkr: 5000,
      stock_quantity: 13,
      fragrance_family: 'Spiced Citrus Amber',
      scent_profile: 'Bold, Regal, Expressive',
      top_notes: 'Blood Orange, Kashmiri Saffron, Crushed Pink Pepper (Provisional)',
      heart_notes: 'Amberwood, Spiced Jasmine, Fir Balsam (Provisional)',
      base_notes: 'Cedar Resin, Burnt Sugar Accord, Oakmoss (Provisional)',
      longevity_claim: '9–11 hours (Provisional — update after wear-test)',
      accent_color: '#8B261D',
      description:
        'Radiant emerald-to-sunset glass crowned with a mirrored gold dome, Red Signature makes a commanding entrance with spiced saffron and warm amberwood.',
      story:
        'Designed for milestone celebrations, formal evenings, and unmistakable signature projection.',
    },
  ];

  const genderBySlug: Record<string, 'men' | 'women' | 'unisex'> = {
    'pure-sport': 'men',
    gentlemen: 'men',
    'oud-x': 'men',
    'midnight-aura': 'men',
    'golden-drop': 'men',
    'rose-whisper': 'women',
    'blu-mare': 'women',
    'sabaya-rose': 'women',
    qamrah: 'unisex',
    'shadow-x': 'unisex',
    'pure-aura': 'unisex',
    'blu-sea': 'unisex',
    'silver-coast': 'unisex',
    'red-signature': 'unisex',
  };

  // Exact 50% OFF catalog pricing: original compare_at_price_pkr -> discounted price_pkr
  const salePricingBySlug: Record<string, { price_pkr: number; compare_at_price_pkr: number }> = {
    'pure-sport': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    gentlemen: { compare_at_price_pkr: 5600, price_pkr: 2800 },
    'oud-x': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'midnight-aura': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'golden-drop': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'rose-whisper': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'blu-mare': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'sabaya-rose': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    qamrah: { compare_at_price_pkr: 5600, price_pkr: 2800 },
    'shadow-x': { compare_at_price_pkr: 5600, price_pkr: 2800 },
    'pure-aura': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'blu-sea': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'silver-coast': { compare_at_price_pkr: 5000, price_pkr: 2500 },
    'red-signature': { compare_at_price_pkr: 5000, price_pkr: 2500 },
  };

  const tx = db.transaction(() => {
    // 1. Ensure all 5 additional creations exist in DB
    const insertProd = db.prepare(`
      INSERT INTO products (
        category_id, name, slug, subtitle, concentration, size_ml, price_pkr, compare_at_price_pkr, stock_quantity,
        fragrance_family, scent_profile, top_notes, heart_notes, base_notes, longevity_claim,
        accent_color, description, story, seo_title, seo_description, is_visible, is_featured, is_verified_data, gender
      ) VALUES (?, ?, ?, ?, 'Eau de Parfum', 50, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0, ?)
    `);

    for (const np of additionalProducts) {
      const exists = db.prepare('SELECT id FROM products WHERE slug = ?').get(np.slug) as { id: number } | undefined;
      if (!exists) {
        insertProd.run(
          np.category_id,
          np.name,
          np.slug,
          np.subtitle,
          np.price_pkr,
          np.compare_at_price_pkr,
          np.stock_quantity,
          np.fragrance_family,
          np.scent_profile,
          np.top_notes,
          np.heart_notes,
          np.base_notes,
          np.longevity_claim,
          np.accent_color,
          np.description,
          np.story,
          `${np.name} Eau de Parfum 50ml | Al Fajr Scents`,
          `Shop ${np.name} 50ml Eau de Parfum by Al Fajr Scents across Pakistan.`,
          np.gender
        );
      }
    }

    // 2. Replace ALL legacy product_images across the 14 creations with the new v3 studio photography
    const v3MediaApplied = db
      .prepare("SELECT value FROM store_settings WHERE key = 'catalog_v3_new_media_applied'")
      .get() as { value: string } | undefined;

    const legacyImageCount = (
      db
        .prepare(
          "SELECT COUNT(*) as c FROM product_images WHERE image_url LIKE '/assets/aistudio/file_0000%' OR image_url LIKE '%2026-11-12%' OR image_url LIKE '%coastal_rocks%'"
        )
        .get() as { c: number }
    ).c;

    if (!v3MediaApplied || legacyImageCount > 0) {
      const insertImg = db.prepare(
        'INSERT INTO product_images (product_id, image_url, alt_text, shot_type, sort_order, is_primary) VALUES (?, ?, ?, ?, ?, ?)'
      );
      for (const [slug, gallery] of Object.entries(catalogMediaV3)) {
        const prod = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug) as { id: number } | undefined;
        if (!prod) continue;

        // Preserve any admin-uploaded /uploads/ photos while clearing all old seeded/aistudio photos
        const customUploads = db
          .prepare("SELECT * FROM product_images WHERE product_id = ? AND image_url LIKE '/uploads/%' ORDER BY sort_order ASC, id ASC")
          .all(prod.id) as Array<{ id: number }>;

        db.prepare("DELETE FROM product_images WHERE product_id = ? AND image_url NOT LIKE '/uploads/%'").run(prod.id);

        gallery.forEach((img, idx) => {
          const isPrimary = customUploads.length === 0 ? img.is_primary : 0;
          insertImg.run(prod.id, img.url, img.alt, img.shot_type, idx, isPrimary);
        });

        const targetGender = genderBySlug[slug] || 'unisex';
        db.prepare('UPDATE products SET is_featured = 1, gender = ? WHERE id = ?').run(targetGender, prod.id);
      }

      db.prepare(
        `INSERT INTO store_settings (key, value, updated_at) VALUES ('catalog_v3_new_media_applied', '1', datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = '1', updated_at = datetime('now')`
      ).run();
    }

    // 3. Apply verified gender + exact 50% OFF PKR pricing once
    const salePricingApplied = db
      .prepare("SELECT value FROM store_settings WHERE key = 'catalog_v4_sale50_pricing_applied'")
      .get() as { value: string } | undefined;

    if (!salePricingApplied) {
      for (const [slug, targetGender] of Object.entries(genderBySlug)) {
        const pricing = salePricingBySlug[slug];
        if (pricing) {
          db.prepare(
            "UPDATE products SET gender = ?, price_pkr = ?, compare_at_price_pkr = ?, updated_at = datetime('now') WHERE slug = ?"
          ).run(targetGender, pricing.price_pkr, pricing.compare_at_price_pkr, slug);
        } else {
          db.prepare('UPDATE products SET gender = ? WHERE slug = ?').run(targetGender, slug);
        }
      }

      db.prepare(
        "UPDATE store_settings SET value = 'Flat 50% Off Storewide · Starting at Rs. 2,500 · Free Shipping Above PKR 12,000', updated_at = datetime('now') WHERE key = 'announcement_text' AND value LIKE 'Complimentary shipping%'"
      ).run();

      db.prepare(
        `INSERT INTO store_settings (key, value, updated_at) VALUES ('catalog_v4_sale50_pricing_applied', '1', datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = '1', updated_at = datetime('now')`
      ).run();
    }

    // 4. Upgrade journal article cover images away from all legacy URLs
    const journalCoverBySlug: Record<string, string> = {
      'how-to-choose-your-signature-perfume': '/assets/aistudio/Edit_perfume_product_image_backg__77e0a37b_2K_c5f10233.jpg',
      'understanding-top-heart-and-base-notes': '/assets/aistudio/Edit_perfume_bottle_image_style_68400488_2K_a813d827.jpg',
      'how-to-make-your-fragrance-last-longer': '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.11.53_PM__3__c0fc3681.jpeg',
      'guide-to-fresh-woody-and-amber-fragrances': '/assets/aistudio/Edit_perfume_bottle_image_backgr__863f45e4_2K_183f55bc.jpg',
      'perfume-layering-beginners-guide': '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__1__04175098.jpeg',
      'choosing-fragrance-for-different-occasions': '/assets/aistudio/WhatsApp_Image_2026-12-14_at_8.12.24_PM__4__0b68b763.jpeg',
    };
    const updateCoverBySlug = db.prepare('UPDATE journal_articles SET cover_image = ? WHERE slug = ?');
    for (const [slug, coverUrl] of Object.entries(journalCoverBySlug)) {
      updateCoverBySlug.run(coverUrl, slug);
    }

    // 5. Migrate default store contact email and location to verified business details
    db.prepare(
      "UPDATE store_settings SET value = 'helloalfajrscents@gmail.com', updated_at = datetime('now') WHERE key = 'contact_email' AND (value = 'concierge@alfajrscents.pk' OR TRIM(value) = '')"
    ).run();
    db.prepare(
      "UPDATE store_settings SET value = 'Malir, Karachi', updated_at = datetime('now') WHERE key = 'business_address' AND (value LIKE '[%' OR value LIKE '%Nationwide Dispatch%' OR TRIM(value) = '')"
    ).run();
  });

  tx();
}
