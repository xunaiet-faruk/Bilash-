// The rules for vendors and resellers, in English and Bangla.
//
// PARTNER_TERMS is the version people agree to. When the meaning of a text changes, change this date
// and PartnerTerms in the API (internal/market/partners.go): partners are then asked to agree again.
export const PARTNER_TERMS = "2026-12-27";

export const DOCS = { requirements: { en: "Requirements", bn: "যা যা লাগবে" }, terms: { en: "Terms", bn: "শর্তাবলি" }, privacy: { en: "Privacy", bn: "গোপনীয়তা" }, guide: { en: "After approval", bn: "অনুমোদনের পর" } };
export const KINDS = { vendor: { en: "Vendor", bn: "ভেন্ডর" }, reseller: { en: "Reseller", bn: "রিসেলার" } };
export const docPath = (kind, doc) => `/partners/${kind}/${doc}`;

// partnerDoc returns one document in both languages. Each section is [heading, ...text], where a list is an array.
export function partnerDoc(kind, doc, s = {}) {
  const v = {
    shop: s.site_name || "Bilash", back: s.return_window_days || 7, hold: s.escrow_release_days || s.return_window_days || 7,
    fee: Number(s.default_commission_rate || 10), least: Number(s.min_seller_payout || 500), margin: Number(s.reseller_min_margin || 10),
  };
  return TEXT[kind][doc](v);
}

const NID_EN = "A 10 to 17 digit NID number, with clear photos of the front, the back and a selfie holding the card";
const NID_BN = "১০ থেকে ১৭ সংখ্যার এনআইডি নম্বর, সঙ্গে কার্ডের সামনের দিক, পেছনের দিক এবং কার্ড হাতে সেলফির পরিষ্কার ছবি";

const TEXT = {
  vendor: {
    requirements: (v) => ({
      en: { title: "What you need to sell with us", intro: "Check this list before you apply. It is free to apply and free to open a store.", sections: [
        ["To apply", ["You are at least 18 years old and live or do business in Bangladesh", `A ${v.shop} customer account used only for your store`, "A store name, and a mobile number we can reach you on", "A short description of what you will sell", "A full pickup address", "Your trade licence number, if you have one. Without it you can still apply"]],
        ["To withdraw your earnings", [NID_EN, "A bKash, Nagad or bank account in your own or your business's name"], "You can start selling before the identity check is finished, but you can't withdraw until it is."],
        ["Your products", ["You own the goods or have the right to sell them", "Real photos, an honest description, the right price and the real stock", "Any licence or approval the law asks for, for example for food, cosmetics or electronics"]],
        ["Why an application may be refused", ["The name, phone or address is missing or wrong", "The store pretends to be another brand or person", "You plan to sell goods that are not allowed", "An earlier account of yours was closed for breaking the rules"], "We always send you the reason. You can correct it and apply again."],
      ] },
      bn: { title: "বিক্রি শুরু করতে যা যা লাগবে", intro: "আবেদনের আগে তালিকাটি মিলিয়ে নিন। আবেদন করা ও দোকান খোলা সম্পূর্ণ ফ্রি।", sections: [
        ["আবেদন করতে", ["আপনার বয়স কমপক্ষে ১৮ বছর এবং আপনি বাংলাদেশে থাকেন বা ব্যবসা করেন", `শুধু দোকানের জন্য ব্যবহার করবেন এমন একটি ${v.shop} কাস্টমার অ্যাকাউন্ট`, "দোকানের নাম এবং যোগাযোগের মোবাইল নম্বর", "কী বিক্রি করবেন তার ছোট বিবরণ", "সম্পূর্ণ পিকআপ ঠিকানা", "ট্রেড লাইসেন্স নম্বর, যদি থাকে। না থাকলেও আবেদন করা যাবে"]],
        ["আয় তুলতে", [NID_BN, "নিজের বা ব্যবসার নামে বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্ট"], "পরিচয় যাচাই শেষ হওয়ার আগেই বিক্রি শুরু করতে পারবেন, তবে যাচাই শেষ না হলে টাকা তোলা যাবে না।"],
        ["আপনার পণ্য", ["পণ্যটি আপনার নিজের অথবা বিক্রির বৈধ অধিকার আপনার আছে", "আসল ছবি, সত্য বিবরণ, সঠিক দাম ও সঠিক স্টক", "আইন অনুযায়ী প্রয়োজনীয় লাইসেন্স বা অনুমোদন, যেমন খাবার, প্রসাধনী বা ইলেকট্রনিক্সের ক্ষেত্রে"]],
        ["যে কারণে আবেদন বাতিল হতে পারে", ["নাম, ফোন বা ঠিকানা নেই বা ভুল", "দোকানটি অন্য ব্র্যান্ড বা ব্যক্তির পরিচয় ব্যবহার করছে", "নিষিদ্ধ পণ্য বিক্রির পরিকল্পনা", "নিয়ম ভাঙার কারণে আগে আপনার অ্যাকাউন্ট বন্ধ হয়েছিল"], "কারণটি আমরা সব সময় জানিয়ে দিই। ঠিক করে আবার আবেদন করতে পারবেন।"],
      ] },
    }),
    terms: (v) => ({
      en: { title: "Vendor terms", intro: `These terms are the agreement between you and ${v.shop} when you sell here. The general terms of use apply too.`, sections: [
        ["Your store", "You are responsible for everything done from your account. Keep your details correct and your password private. An account belongs to one person or business and can't be sold or lent. One account is either a vendor or a reseller, not both."],
        ["Your products", "Our team reviews every product before customers see it, and again each time you edit it. Prices, photos, descriptions and stock must be true."],
        ["What you can't sell", ["Fake or copied brands, and stolen goods", "Weapons, drugs, tobacco, alcohol and prescription medicine", "Unsafe, expired or recalled products", "Adult content, and anything the law of Bangladesh does not allow"], "We remove these products and may close the store."],
        ["Orders and delivery", ["Pack the right item safely and hand it to a courier within the delivery time shown on the product page", "Enter the real courier name and tracking number", "Cancel quickly if you can't fulfil an order. Too many cancelled orders can lead to suspension", "You can't mark a parcel as delivered yourself. The customer or our team confirms it"], "Money collected at the door belongs to the order and is settled through us. If a courier pays it to you, you must pass it on to us."],
        ["Commission and payment", `We take a commission on delivered items. The standard rate is ${v.fee}%. A category or store can have its own rate. Each order shows the exact commission and what you receive.`, "The delivery charge is not part of your earnings. If you offer your own coupon, its discount comes out of what you earn.", `After delivery we hold your earnings for ${v.hold} days, then move them to your wallet. The smallest withdrawal is ৳${v.least}. Our team sends withdrawals by hand after checking them.`],
        ["Returns", `A customer can ask for a return within ${v.back} days of delivery if an item is damaged, wrong, incomplete or not as described. Reply in the return conversation. Your payment for that parcel stays on hold, and our team makes the final decision.`, "When a return is approved, the customer gets a refund and you are not paid for that parcel."],
        ["Resellers", `You choose which products resellers can sell. The wholesale price must be at least ${v.margin}% below your selling price. When a reseller makes the sale you receive the wholesale price, less commission.`],
        ["Customers", "Use a customer's name, phone and address only to deliver their order. Don't ask them to pay or order outside this site, and don't send them advertising. Fake orders and fake reviews are not allowed."],
        ["Suspension and closing", "We may suspend a store that breaks these terms, and we tell you the reason. Its products leave the shop at once. Orders already placed must still be completed, and earnings from orders without a problem remain yours.", "To close your store, finish your open orders and contact support."],
        ["Changes", "If we change these terms we ask you to read and accept the new version in your dashboard. Your agreement is saved with its version and date."],
      ] },
      bn: { title: "ভেন্ডরের শর্তাবলি", intro: `এখানে বিক্রি করলে এই শর্তগুলো আপনার ও ${v.shop}-এর মধ্যে চুক্তি। সাধারণ ব্যবহারের শর্তও প্রযোজ্য। দুই ভাষায় কোনো পার্থক্য থাকলে ইংরেজি সংস্করণ কার্যকর হবে।`, sections: [
        ["আপনার দোকান", "আপনার অ্যাকাউন্ট থেকে করা সব কাজের দায়িত্ব আপনার। তথ্য সঠিক রাখুন এবং পাসওয়ার্ড গোপন রাখুন। একটি অ্যাকাউন্ট একজন ব্যক্তি বা একটি ব্যবসার; তা বিক্রি বা ধার দেওয়া যাবে না। একটি অ্যাকাউন্ট হয় ভেন্ডর, নয় রিসেলার, দুটো একসঙ্গে নয়।"],
        ["আপনার পণ্য", "কাস্টমার দেখার আগে আমাদের টিম প্রতিটি পণ্য যাচাই করে, এবং পণ্য এডিট করলে আবার যাচাই করে। দাম, ছবি, বিবরণ ও স্টক সত্য হতে হবে।"],
        ["যা বিক্রি করা যাবে না", ["নকল বা কপি ব্র্যান্ড এবং চুরি করা পণ্য", "অস্ত্র, মাদক, তামাক, অ্যালকোহল ও প্রেসক্রিপশনের ওষুধ", "অনিরাপদ, মেয়াদোত্তীর্ণ বা বাজার থেকে তুলে নেওয়া পণ্য", "প্রাপ্তবয়স্কদের কনটেন্ট এবং বাংলাদেশের আইনে নিষিদ্ধ যেকোনো কিছু"], "এমন পণ্য আমরা সরিয়ে দিই এবং দোকান বন্ধ করতে পারি।"],
        ["অর্ডার ও ডেলিভারি", ["সঠিক পণ্য নিরাপদে প্যাক করে পণ্যের পেজে দেখানো সময়ের মধ্যে কুরিয়ারে দিন", "আসল কুরিয়ারের নাম ও ট্র্যাকিং নম্বর দিন", "অর্ডার দিতে না পারলে দ্রুত বাতিল করুন। বেশি বাতিল হলে দোকান স্থগিত হতে পারে", "আপনি নিজে ডেলিভার্ড দেখাতে পারবেন না। কাস্টমার বা আমাদের টিম তা নিশ্চিত করে"], "ডেলিভারির সময় নেওয়া টাকা অর্ডারের টাকা, যার হিসাব আমাদের মাধ্যমে হয়। কুরিয়ার সেই টাকা আপনাকে দিলে তা আমাদের কাছে জমা দিতে হবে।"],
        ["কমিশন ও পেমেন্ট", `ডেলিভারি হওয়া পণ্যের ওপর আমরা কমিশন নিই। সাধারণ হার ${v.fee}%। কোনো ক্যাটাগরি বা দোকানের আলাদা হার থাকতে পারে। প্রতিটি অর্ডারে সঠিক কমিশন ও আপনার প্রাপ্য টাকা দেখানো হয়।`, "ডেলিভারি চার্জ আপনার আয়ের অংশ নয়। নিজের কুপন দিলে সেই ছাড় আপনার আয় থেকে কাটা হবে।", `ডেলিভারির পর আপনার আয় ${v.hold} দিন হোল্ডে থাকে, তারপর ওয়ালেটে যোগ হয়। সর্বনিম্ন ৳${v.least} তোলা যায়। আমাদের টিম যাচাই করে টাকা পাঠায়।`],
        ["রিটার্ন", `পণ্য নষ্ট, ভুল, অসম্পূর্ণ বা বিবরণের সঙ্গে না মিললে কাস্টমার ডেলিভারির ${v.back} দিনের মধ্যে রিটার্ন চাইতে পারেন। রিটার্নের কথোপকথনে উত্তর দিন। ওই পার্সেলের টাকা হোল্ডে থাকে এবং চূড়ান্ত সিদ্ধান্ত আমাদের টিম নেয়।`, "রিটার্ন অনুমোদিত হলে কাস্টমার টাকা ফেরত পান এবং ওই পার্সেলের জন্য আপনি টাকা পাবেন না।"],
        ["রিসেলার", `কোন পণ্য রিসেলাররা বিক্রি করতে পারবে তা আপনি ঠিক করেন। পাইকারি দাম আপনার বিক্রয়মূল্যের চেয়ে কমপক্ষে ${v.margin}% কম হতে হবে। রিসেলারের মাধ্যমে বিক্রি হলে আপনি কমিশন বাদে পাইকারি দাম পাবেন।`],
        ["কাস্টমার", "কাস্টমারের নাম, ফোন ও ঠিকানা শুধু অর্ডার পৌঁছাতে ব্যবহার করুন। সাইটের বাইরে টাকা দিতে বা অর্ডার করতে বলবেন না, বিজ্ঞাপনও পাঠাবেন না। ভুয়া অর্ডার ও ভুয়া রিভিউ নিষিদ্ধ।"],
        ["স্থগিত ও বন্ধ করা", "শর্ত ভাঙলে আমরা দোকান স্থগিত করতে পারি এবং কারণ জানিয়ে দিই। তখন পণ্যগুলো সঙ্গে সঙ্গে শপ থেকে সরে যায়। আগের অর্ডারগুলো শেষ করতে হবে, আর সমস্যাহীন অর্ডারের আয় আপনারই থাকবে।", "দোকান বন্ধ করতে চাইলে চলমান অর্ডার শেষ করে সাপোর্টে জানান।"],
        ["পরিবর্তন", "শর্ত বদলালে ড্যাশবোর্ডে নতুন সংস্করণ পড়ে সম্মতি দিতে বলা হবে। আপনার সম্মতি সংস্করণ ও তারিখসহ সংরক্ষিত থাকে।"],
      ] },
    }),
    privacy: (v) => ({
      en: { title: "Vendor privacy policy", intro: "What we keep about your store, who sees it, and how you must treat customers' information. It adds to our general privacy policy.", sections: [
        ["What we collect", ["Your application: store name, mobile number, description, pickup address and trade licence number", "Your identity check: NID number, photos of the card and a selfie", "Your payout details: bKash, Nagad or bank account", "Your products, orders, earnings, messages, and which version of the terms you accepted and when"]],
        ["Why we need it", "To check who is selling, run your store, pay you, settle returns, and prevent fraud."],
        ["Who sees it", ["Customers see your store name, logo, banner, description, products and rating", "Your NID and photos never get a public address. Only you and the staff who review them can open them, and we record each time staff do", "Finance staff see your payout details when you ask for a withdrawal", "Resellers see the products and wholesale prices you open to them"], "We don't sell your information. We share it with the authorities only when the law requires it."],
        ["Customers' information", "You see a customer's name, phone and address so you can deliver their order. Don't copy them to a marketing list, share them or post them. Delete printed or saved copies once the order and its return period are over. Tell us straight away if this information is lost or stolen."],
        ["How long we keep it", "We keep your store details while your account is open, and order and payment records for as long as the law and our accounts need them. ID photos that were uploaded but never submitted are deleted after 7 days."],
        ["Your choices", "You can change your store profile at any time. To correct your application, get a copy of your information or close your account, contact support."],
      ] },
      bn: { title: "ভেন্ডরের গোপনীয়তা নীতি", intro: "আপনার দোকানের কোন তথ্য আমরা রাখি, কে তা দেখে, এবং কাস্টমারের তথ্য আপনাকে কীভাবে রাখতে হবে। এটি আমাদের সাধারণ গোপনীয়তা নীতির সঙ্গে প্রযোজ্য।", sections: [
        ["যেসব তথ্য নিই", ["আবেদন: দোকানের নাম, মোবাইল নম্বর, বিবরণ, পিকআপ ঠিকানা ও ট্রেড লাইসেন্স নম্বর", "পরিচয় যাচাই: এনআইডি নম্বর, কার্ডের ছবি ও সেলফি", "টাকা পাঠানোর তথ্য: বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্ট", "পণ্য, অর্ডার, আয়, মেসেজ এবং কোন সংস্করণের শর্তে কবে সম্মতি দিয়েছেন"]],
        ["কেন দরকার", "কে বিক্রি করছে তা যাচাই করা, দোকান চালানো, আপনাকে টাকা দেওয়া, রিটার্ন মেটানো এবং প্রতারণা ঠেকানোর জন্য।"],
        ["কে দেখতে পায়", ["কাস্টমার দেখে দোকানের নাম, লোগো, ব্যানার, বিবরণ, পণ্য ও রেটিং", "এনআইডি ও ছবির কোনো পাবলিক লিংক থাকে না। শুধু আপনি ও যাচাইকারী স্টাফ খুলতে পারেন, এবং স্টাফ খুললে প্রতিবার তা রেকর্ড হয়", "টাকা তোলার আবেদন করলে ফাইন্যান্স স্টাফ আপনার অ্যাকাউন্টের তথ্য দেখে", "রিসেলাররা দেখে আপনি তাদের জন্য খুলে দেওয়া পণ্য ও পাইকারি দাম"], "আমরা আপনার তথ্য বিক্রি করি না। শুধু আইনে বাধ্য হলে কর্তৃপক্ষকে দিই।"],
        ["কাস্টমারের তথ্য", "অর্ডার পৌঁছাতে আপনি কাস্টমারের নাম, ফোন ও ঠিকানা দেখেন। এগুলো মার্কেটিং তালিকায় রাখা, শেয়ার করা বা কোথাও পোস্ট করা যাবে না। অর্ডার ও রিটার্নের সময় শেষ হলে প্রিন্ট বা সেভ করা কপি মুছে ফেলুন। তথ্য হারালে বা চুরি হলে সঙ্গে সঙ্গে আমাদের জানান।"],
        ["কত দিন রাখি", "অ্যাকাউন্ট খোলা থাকা পর্যন্ত দোকানের তথ্য রাখি। আইন ও হিসাবের প্রয়োজনে যত দিন দরকার, অর্ডার ও পেমেন্টের রেকর্ড রাখি। আপলোড করেও জমা না দেওয়া পরিচয়ের ছবি ৭ দিন পর মুছে যায়।"],
        ["আপনার অধিকার", "দোকানের প্রোফাইল যেকোনো সময় বদলাতে পারবেন। আবেদনের তথ্য ঠিক করতে, নিজের তথ্যের কপি নিতে বা অ্যাকাউন্ট বন্ধ করতে সাপোর্টে জানান।"],
      ] },
    }),
    guide: (v) => ({
      en: { title: "Your store is approved. What now?", intro: "How a vendor store works from the first product to the first withdrawal.", sections: [
        ["1. Set up your store", "Sign in and you land in the vendor dashboard. Open Store profile and add your logo, banner, description and support details."],
        ["2. Finish the identity check", "Open Identity check and send your NID number and three photos. You need this before your first withdrawal, so do it early."],
        ["3. Add products", "Use Add product, or import many at once from a file. Add photos, options, prices and stock. Each product waits in review until our team approves it. If one is refused, you see the reason and can fix it."],
        ["4. Let resellers sell for you", `Turn on reselling for a product and set a wholesale price at least ${v.margin}% below your price. Resellers bring the customers; you pack and ship as usual.`],
        ["5. Handle orders", ["New orders appear under Orders and in your notifications", "Pack the item and mark it as ready to ship", "Hand it to the courier, then enter the courier name and tracking number", "The customer or our team confirms the delivery"], "Update stock in Inventory so you never sell something you don't have."],
        ["6. Answer returns", `If a customer reports a problem within ${v.back} days, reply under Returns and add what you know. Our team decides. Your payment for that parcel waits until then.`],
        ["7. Get paid", `Example with a ${v.fee}% commission: you sell an item for ৳1,000, the commission is ৳${v.fee * 10} and you receive ৳${1000 - v.fee * 10}.`, `The money is on hold for ${v.hold} days after delivery, then becomes available under Earnings. Withdraw ৳${v.least} or more to bKash, Nagad or your bank.`],
        ["Grow your sales", "Create coupons, share your store link on Facebook or WhatsApp, reply to reviews and check Reports to see what sells."],
        ["If your store is suspended", "You get the reason by notification. Your products are hidden and the dashboard is closed until it is settled. Contact support from your account."],
      ] },
      bn: { title: "দোকান অনুমোদিত হয়েছে। এখন কী করবেন?", intro: "প্রথম পণ্য থেকে প্রথম টাকা তোলা পর্যন্ত ভেন্ডর দোকান যেভাবে চলে।", sections: [
        ["১. দোকান সাজান", "সাইন ইন করলে ভেন্ডর ড্যাশবোর্ডে যাবেন। Store profile খুলে লোগো, ব্যানার, বিবরণ ও যোগাযোগের তথ্য দিন।"],
        ["২. পরিচয় যাচাই শেষ করুন", "Identity check খুলে এনআইডি নম্বর ও তিনটি ছবি দিন। প্রথমবার টাকা তোলার আগে এটি লাগবে, তাই আগেই করে রাখুন।"],
        ["৩. পণ্য যোগ করুন", "Add product ব্যবহার করুন, অথবা ফাইল থেকে একসঙ্গে অনেক পণ্য আনুন। ছবি, অপশন, দাম ও স্টক দিন। আমাদের টিম অনুমোদন না করা পর্যন্ত পণ্য রিভিউতে থাকে। বাতিল হলে কারণ দেখে ঠিক করতে পারবেন।"],
        ["৪. রিসেলারদের দিয়ে বিক্রি করান", `পণ্যে রিসেলিং চালু করুন এবং আপনার দামের চেয়ে কমপক্ষে ${v.margin}% কম পাইকারি দাম দিন। রিসেলার কাস্টমার আনে, আপনি আগের মতোই প্যাক ও শিপ করেন।`],
        ["৫. অর্ডার সামলান", ["নতুন অর্ডার Orders পেজে ও নোটিফিকেশনে আসবে", "পণ্য প্যাক করে ready to ship করুন", "কুরিয়ারে দিয়ে কুরিয়ারের নাম ও ট্র্যাকিং নম্বর লিখুন", "ডেলিভারি নিশ্চিত করে কাস্টমার বা আমাদের টিম"], "Inventory-তে স্টক ঠিক রাখুন, যাতে না থাকা পণ্য বিক্রি না হয়।"],
        ["৬. রিটার্নের উত্তর দিন", `${v.back} দিনের মধ্যে কাস্টমার সমস্যা জানালে Returns পেজে উত্তর দিন ও আপনার তথ্য যোগ করুন। সিদ্ধান্ত আমাদের টিম নেয়। তত দিন ওই পার্সেলের টাকা হোল্ডে থাকে।`],
        ["৭. টাকা নিন", `${v.fee}% কমিশনের উদাহরণ: ৳1,000-এর পণ্য বিক্রি হলে কমিশন ৳${v.fee * 10}, আপনি পাবেন ৳${1000 - v.fee * 10}।`, `ডেলিভারির পর টাকা ${v.hold} দিন হোল্ডে থাকে, তারপর Earnings পেজে তোলার জন্য পাওয়া যায়। ৳${v.least} বা তার বেশি বিকাশ, নগদ বা ব্যাংকে তুলুন।`],
        ["বিক্রি বাড়ান", "কুপন তৈরি করুন, ফেসবুক বা হোয়াটসঅ্যাপে দোকানের লিংক শেয়ার করুন, রিভিউয়ের উত্তর দিন এবং Reports দেখে বুঝুন কী বেশি বিক্রি হচ্ছে।"],
        ["দোকান স্থগিত হলে", "নোটিফিকেশনে কারণ জানতে পারবেন। সমাধান না হওয়া পর্যন্ত পণ্য লুকানো ও ড্যাশবোর্ড বন্ধ থাকবে। আপনার অ্যাকাউন্ট থেকে সাপোর্টে যোগাযোগ করুন।"],
      ] },
    }),
  },
  reseller: {
    requirements: (v) => ({
      en: { title: "What you need to become a reseller", intro: "Check this list before you apply. It is free, and you never buy stock.", sections: [
        ["To apply", ["You are at least 18 years old and live in Bangladesh", `A ${v.shop} customer account used only for reselling`, "A name for your store, and a mobile number we can reach you on", "A few words about how you will sell, for example on Facebook, WhatsApp or to people you know", "A Facebook page link, if you have one"], "You don't need a trade licence, a shop or any investment."],
        ["To withdraw your profit", [NID_EN, "A bKash, Nagad or bank account in your own name"], "You can start selling before the identity check is finished, but you can't withdraw until it is."],
        ["Why an application may be refused", ["The name or phone is missing or wrong", "Your store pretends to be another brand or person", "Your page uses spam or false offers", "An earlier account of yours was closed for breaking the rules"], "We always send you the reason. You can correct it and apply again."],
      ] },
      bn: { title: "রিসেলার হতে যা যা লাগবে", intro: "আবেদনের আগে তালিকাটি মিলিয়ে নিন। এটি ফ্রি, আর আপনাকে কখনো স্টক কিনতে হবে না।", sections: [
        ["আবেদন করতে", ["আপনার বয়স কমপক্ষে ১৮ বছর এবং আপনি বাংলাদেশে থাকেন", `শুধু রিসেলিংয়ের জন্য ব্যবহার করবেন এমন একটি ${v.shop} কাস্টমার অ্যাকাউন্ট`, "দোকানের একটি নাম এবং যোগাযোগের মোবাইল নম্বর", "কীভাবে বিক্রি করবেন তার কয়েকটি কথা, যেমন ফেসবুক, হোয়াটসঅ্যাপ বা পরিচিতদের কাছে", "ফেসবুক পেজের লিংক, যদি থাকে"], "ট্রেড লাইসেন্স, দোকান বা বিনিয়োগ লাগবে না।"],
        ["লাভ তুলতে", [NID_BN, "নিজের নামে বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্ট"], "পরিচয় যাচাই শেষ হওয়ার আগেই বিক্রি শুরু করতে পারবেন, তবে যাচাই শেষ না হলে টাকা তোলা যাবে না।"],
        ["যে কারণে আবেদন বাতিল হতে পারে", ["নাম বা ফোন নেই বা ভুল", "দোকানটি অন্য ব্র্যান্ড বা ব্যক্তির পরিচয় ব্যবহার করছে", "আপনার পেজে স্প্যাম বা মিথ্যা অফার আছে", "নিয়ম ভাঙার কারণে আগে আপনার অ্যাকাউন্ট বন্ধ হয়েছিল"], "কারণটি আমরা সব সময় জানিয়ে দিই। ঠিক করে আবার আবেদন করতে পারবেন।"],
      ] },
    }),
    terms: (v) => ({
      en: { title: "Reseller terms", intro: `These terms are the agreement between you and ${v.shop} when you resell here. The general terms of use apply too.`, sections: [
        ["Your role", "You promote products from our vendors under your own store name. The vendor packs and ships, and we handle payment and returns. You are independent: not our employee, and you can't sign or promise anything for us."],
        ["Your account", "You are responsible for everything done from your account. Keep your details correct and your password private. An account belongs to one person and can't be sold or lent. One account is either a reseller or a vendor, not both."],
        ["Your prices", "You can sell from the wholesale price up to the shop price, never higher. If a vendor raises the wholesale price above yours, the product is hidden from your store until you change your price. During a flash sale the price in your store may be lower, and so may your profit."],
        ["Honest selling", ["Use the real photos, description and delivery time", "Don't promise discounts, gifts or guarantees that aren't on the site", "Don't use another brand's name or logo as your own", "Don't send spam or post in groups that don't allow it", "Don't take the customer's money yourself. Every order and payment goes through this site"]],
        ["How a sale counts", "You earn when a customer buys from your store page, or opens your link and buys a product from your catalog within 30 days. If the customer later opens another reseller's or store's link, the last one counts. If they use a coupon from the vendor's own store, the sale through your link belongs to the vendor."],
        ["Your profit", `Your profit is your selling price minus the wholesale price. If you offer your own coupon, its discount comes out of your profit. After delivery we hold it for ${v.hold} days, then move it to your wallet. The smallest withdrawal is ৳${v.least}. Our team sends withdrawals by hand after checking them.`],
        ["Cancelled and returned orders", `A cancelled or returned order earns no profit, and you don't lose any money either. Customers can ask for a return within ${v.back} days of delivery.`],
        ["Not allowed", ["Fake orders, fake reviews and orders placed only to earn a profit", "More than one reseller account per person", "Collecting customers' information for other uses"], "We may cancel the profit from such orders."],
        ["Suspension and closing", "We may suspend an account that breaks these terms, and we tell you the reason. Your store and links stop working at once. Profit from orders without a problem remains yours. To close your account, contact support."],
        ["Changes", "If we change these terms we ask you to read and accept the new version in your dashboard. Your agreement is saved with its version and date."],
      ] },
      bn: { title: "রিসেলারের শর্তাবলি", intro: `এখানে রিসেল করলে এই শর্তগুলো আপনার ও ${v.shop}-এর মধ্যে চুক্তি। সাধারণ ব্যবহারের শর্তও প্রযোজ্য। দুই ভাষায় কোনো পার্থক্য থাকলে ইংরেজি সংস্করণ কার্যকর হবে।`, sections: [
        ["আপনার ভূমিকা", "আপনি নিজের দোকানের নামে আমাদের ভেন্ডরদের পণ্যের প্রচার করেন। ভেন্ডর প্যাক ও শিপ করে, পেমেন্ট ও রিটার্ন আমরা দেখি। আপনি স্বাধীন: আমাদের কর্মচারী নন এবং আমাদের পক্ষে কোনো চুক্তি বা প্রতিশ্রুতি দিতে পারবেন না।"],
        ["আপনার অ্যাকাউন্ট", "আপনার অ্যাকাউন্ট থেকে করা সব কাজের দায়িত্ব আপনার। তথ্য সঠিক রাখুন এবং পাসওয়ার্ড গোপন রাখুন। একটি অ্যাকাউন্ট একজন ব্যক্তির; তা বিক্রি বা ধার দেওয়া যাবে না। একটি অ্যাকাউন্ট হয় রিসেলার, নয় ভেন্ডর, দুটো একসঙ্গে নয়।"],
        ["আপনার দাম", "পাইকারি দাম থেকে শপের দাম পর্যন্ত যেকোনো দামে বিক্রি করতে পারবেন, তার বেশি নয়। ভেন্ডর পাইকারি দাম বাড়িয়ে আপনার দামের ওপরে নিলে, দাম না বদলানো পর্যন্ত পণ্যটি আপনার দোকানে লুকানো থাকবে। ফ্ল্যাশ সেলের সময় আপনার দোকানে দাম কমতে পারে, তখন লাভও কমতে পারে।"],
        ["সৎভাবে বিক্রি", ["আসল ছবি, বিবরণ ও ডেলিভারির সময় ব্যবহার করুন", "সাইটে নেই এমন ছাড়, উপহার বা গ্যারান্টির কথা বলবেন না", "অন্য ব্র্যান্ডের নাম বা লোগো নিজের বলে ব্যবহার করবেন না", "স্প্যাম পাঠাবেন না, অনুমতি নেই এমন গ্রুপে পোস্ট করবেন না", "কাস্টমারের টাকা নিজে নেবেন না। সব অর্ডার ও পেমেন্ট এই সাইটেই হবে"]],
        ["কোন বিক্রি আপনার", "কাস্টমার আপনার দোকানের পেজ থেকে কিনলে, অথবা আপনার লিংক খুলে ৩০ দিনের মধ্যে আপনার ক্যাটালগের পণ্য কিনলে আপনি লাভ পাবেন। পরে কাস্টমার অন্য রিসেলার বা দোকানের লিংক খুললে শেষেরটি গণনা হবে। ভেন্ডরের নিজের দোকানের কুপন ব্যবহার করলে আপনার লিংকের বিক্রিটি ভেন্ডরের হবে।"],
        ["আপনার লাভ", `আপনার বিক্রয়মূল্য থেকে পাইকারি দাম বাদ দিলে যা থাকে তা-ই আপনার লাভ। নিজের কুপন দিলে সেই ছাড় লাভ থেকে কাটা হবে। ডেলিভারির পর লাভ ${v.hold} দিন হোল্ডে থাকে, তারপর ওয়ালেটে যোগ হয়। সর্বনিম্ন ৳${v.least} তোলা যায়। আমাদের টিম যাচাই করে টাকা পাঠায়।`],
        ["বাতিল ও রিটার্ন অর্ডার", `বাতিল বা রিটার্ন হওয়া অর্ডারে লাভ নেই, তবে আপনার কোনো টাকা লোকসানও হবে না। ডেলিভারির ${v.back} দিনের মধ্যে কাস্টমার রিটার্ন চাইতে পারেন।`],
        ["যা করা যাবে না", ["ভুয়া অর্ডার, ভুয়া রিভিউ বা শুধু লাভ পাওয়ার জন্য অর্ডার", "একজনের একাধিক রিসেলার অ্যাকাউন্ট", "অন্য কাজে ব্যবহারের জন্য কাস্টমারের তথ্য সংগ্রহ"], "এমন অর্ডারের লাভ আমরা বাতিল করতে পারি।"],
        ["স্থগিত ও বন্ধ করা", "শর্ত ভাঙলে আমরা অ্যাকাউন্ট স্থগিত করতে পারি এবং কারণ জানিয়ে দিই। তখন আপনার দোকান ও লিংক সঙ্গে সঙ্গে বন্ধ হয়। সমস্যাহীন অর্ডারের লাভ আপনারই থাকবে। অ্যাকাউন্ট বন্ধ করতে সাপোর্টে জানান।"],
        ["পরিবর্তন", "শর্ত বদলালে ড্যাশবোর্ডে নতুন সংস্করণ পড়ে সম্মতি দিতে বলা হবে। আপনার সম্মতি সংস্করণ ও তারিখসহ সংরক্ষিত থাকে।"],
      ] },
    }),
    privacy: () => ({
      en: { title: "Reseller privacy policy", intro: "What we keep about you, who sees it, and how to treat your customers' information. It adds to our general privacy policy.", sections: [
        ["What we collect", ["Your application: store name, mobile number, how you will sell and your Facebook page", "Your identity check: NID number, photos of the card and a selfie", "Your payout details: bKash, Nagad or bank account", "Your catalog, sales, profit, messages, and which version of the terms you accepted and when"]],
        ["Why we need it", "To check who is selling, run your store, count your sales, pay your profit and prevent fraud."],
        ["Who sees it", ["Customers see your store name, logo, banner, description and products. They don't see your profit", "Your NID and photos never get a public address. Only you and the staff who review them can open them, and we record each time staff do", "Finance staff see your payout details when you ask for a withdrawal"], "We don't sell your information. We share it with the authorities only when the law requires it."],
        ["Your customers' information", "For each sale you see only the customer's first name and district. Their full name, phone and address go to the vendor who delivers the order. If a customer sends you their details in a message, use them only to help with that order."],
        ["Your shared links", "We count how many times your links are opened, by day and by where you shared them. The count doesn't include who opened them."],
        ["How long we keep it", "We keep your store details while your account is open, and sales and payment records for as long as the law and our accounts need them. ID photos that were uploaded but never submitted are deleted after 7 days."],
        ["Your choices", "You can change your store profile at any time. To correct your application, get a copy of your information or close your account, contact support."],
      ] },
      bn: { title: "রিসেলারের গোপনীয়তা নীতি", intro: "আপনার কোন তথ্য আমরা রাখি, কে তা দেখে, এবং কাস্টমারের তথ্য আপনাকে কীভাবে রাখতে হবে। এটি আমাদের সাধারণ গোপনীয়তা নীতির সঙ্গে প্রযোজ্য।", sections: [
        ["যেসব তথ্য নিই", ["আবেদন: দোকানের নাম, মোবাইল নম্বর, কীভাবে বিক্রি করবেন এবং ফেসবুক পেজ", "পরিচয় যাচাই: এনআইডি নম্বর, কার্ডের ছবি ও সেলফি", "টাকা পাঠানোর তথ্য: বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্ট", "ক্যাটালগ, বিক্রি, লাভ, মেসেজ এবং কোন সংস্করণের শর্তে কবে সম্মতি দিয়েছেন"]],
        ["কেন দরকার", "কে বিক্রি করছে তা যাচাই করা, দোকান চালানো, বিক্রি গণনা, লাভ দেওয়া এবং প্রতারণা ঠেকানোর জন্য।"],
        ["কে দেখতে পায়", ["কাস্টমার দেখে দোকানের নাম, লোগো, ব্যানার, বিবরণ ও পণ্য। আপনার লাভ তারা দেখে না", "এনআইডি ও ছবির কোনো পাবলিক লিংক থাকে না। শুধু আপনি ও যাচাইকারী স্টাফ খুলতে পারেন, এবং স্টাফ খুললে প্রতিবার তা রেকর্ড হয়", "টাকা তোলার আবেদন করলে ফাইন্যান্স স্টাফ আপনার অ্যাকাউন্টের তথ্য দেখে"], "আমরা আপনার তথ্য বিক্রি করি না। শুধু আইনে বাধ্য হলে কর্তৃপক্ষকে দিই।"],
        ["কাস্টমারের তথ্য", "প্রতিটি বিক্রিতে আপনি শুধু কাস্টমারের নামের প্রথম অংশ ও জেলা দেখেন। পুরো নাম, ফোন ও ঠিকানা যায় সেই ভেন্ডরের কাছে, যে অর্ডার পৌঁছায়। কাস্টমার মেসেজে নিজের তথ্য দিলে তা শুধু ওই অর্ডারের কাজে ব্যবহার করুন।"],
        ["আপনার শেয়ার করা লিংক", "আপনার লিংক কোন দিন, কোন জায়গা থেকে কতবার খোলা হয়েছে তা গণনা করি। কে খুলেছে তা এই গণনায় থাকে না।"],
        ["কত দিন রাখি", "অ্যাকাউন্ট খোলা থাকা পর্যন্ত দোকানের তথ্য রাখি। আইন ও হিসাবের প্রয়োজনে যত দিন দরকার, বিক্রি ও পেমেন্টের রেকর্ড রাখি। আপলোড করেও জমা না দেওয়া পরিচয়ের ছবি ৭ দিন পর মুছে যায়।"],
        ["আপনার অধিকার", "দোকানের প্রোফাইল যেকোনো সময় বদলাতে পারবেন। আবেদনের তথ্য ঠিক করতে, নিজের তথ্যের কপি নিতে বা অ্যাকাউন্ট বন্ধ করতে সাপোর্টে জানান।"],
      ] },
    }),
    guide: (v) => ({
      en: { title: "You're approved. What now?", intro: "How reselling works from choosing the first product to withdrawing your profit.", sections: [
        ["1. Set up your store", "Sign in and you land in the reseller dashboard. Open Store profile and add your logo, banner and description. Your store has its own link."],
        ["2. Finish the identity check", "Open Identity check and send your NID number and three photos. You need this before your first withdrawal, so do it early."],
        ["3. Choose products", "Open Find products. You see the wholesale price, the shop price and how much you can earn. Add what suits your customers."],
        ["4. Set your price", "Choose any price from wholesale up to the shop price.", "Example: wholesale is ৳800 and the shop price is ৳1,000. If you sell for ৳950, you earn ৳150."],
        ["5. Share your link", "Use Share on a product or on your whole store, for Facebook, WhatsApp, Messenger and more. If someone opens your link and buys a product from your catalog within 30 days, the sale is yours."],
        ["6. The customer orders", "They order and pay on this site. The vendor packs and ships, and our team handles delivery problems and returns. You follow every sale under Orders."],
        ["7. Get your profit", `Your profit is on hold for ${v.hold} days after delivery, then becomes available under Earnings. Withdraw ৳${v.least} or more to bKash, Nagad or your bank.`],
        ["Sell more", "Create your own coupons, watch which links bring visitors in Reports, and check your catalog for products marked as hidden because the wholesale price went up."],
        ["If your account is suspended", "You get the reason by notification. Your store and links stop working until it is settled. Contact support from your account."],
      ] },
      bn: { title: "আপনি অনুমোদিত। এখন কী করবেন?", intro: "প্রথম পণ্য বাছাই থেকে লাভ তোলা পর্যন্ত রিসেলিং যেভাবে চলে।", sections: [
        ["১. দোকান সাজান", "সাইন ইন করলে রিসেলার ড্যাশবোর্ডে যাবেন। Store profile খুলে লোগো, ব্যানার ও বিবরণ দিন। আপনার দোকানের নিজস্ব লিংক আছে।"],
        ["২. পরিচয় যাচাই শেষ করুন", "Identity check খুলে এনআইডি নম্বর ও তিনটি ছবি দিন। প্রথমবার টাকা তোলার আগে এটি লাগবে, তাই আগেই করে রাখুন।"],
        ["৩. পণ্য বাছুন", "Find products খুলুন। পাইকারি দাম, শপের দাম ও কত লাভ হতে পারে তা দেখতে পাবেন। আপনার কাস্টমারের উপযোগী পণ্য যোগ করুন।"],
        ["৪. দাম ঠিক করুন", "পাইকারি দাম থেকে শপের দাম পর্যন্ত যেকোনো দাম দিন।", "উদাহরণ: পাইকারি ৳800, শপের দাম ৳1,000। আপনি ৳950-তে বিক্রি করলে লাভ ৳150।"],
        ["৫. লিংক শেয়ার করুন", "একটি পণ্য বা পুরো দোকান Share বাটন দিয়ে ফেসবুক, হোয়াটসঅ্যাপ, মেসেঞ্জার ইত্যাদিতে শেয়ার করুন। কেউ আপনার লিংক খুলে ৩০ দিনের মধ্যে আপনার ক্যাটালগের পণ্য কিনলে বিক্রিটি আপনার।"],
        ["৬. কাস্টমার অর্ডার করে", "কাস্টমার এই সাইটেই অর্ডার ও পেমেন্ট করে। ভেন্ডর প্যাক ও শিপ করে, ডেলিভারির সমস্যা ও রিটার্ন আমাদের টিম দেখে। Orders পেজে প্রতিটি বিক্রি দেখতে পাবেন।"],
        ["৭. লাভ নিন", `ডেলিভারির পর লাভ ${v.hold} দিন হোল্ডে থাকে, তারপর Earnings পেজে তোলার জন্য পাওয়া যায়। ৳${v.least} বা তার বেশি বিকাশ, নগদ বা ব্যাংকে তুলুন।`],
        ["আরও বিক্রি করুন", "নিজের কুপন তৈরি করুন, Reports-এ দেখুন কোন লিংকে বেশি মানুষ আসছে, এবং পাইকারি দাম বাড়ার কারণে কোনো পণ্য লুকানো হয়েছে কি না ক্যাটালগে দেখুন।"],
        ["অ্যাকাউন্ট স্থগিত হলে", "নোটিফিকেশনে কারণ জানতে পারবেন। সমাধান না হওয়া পর্যন্ত দোকান ও লিংক বন্ধ থাকবে। আপনার অ্যাকাউন্ট থেকে সাপোর্টে যোগাযোগ করুন।"],
      ] },
    }),
  },
};
