import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

// --- 🧮 Бизнес логик (үнэ тооцоолол) ---
const PRODUCT_PRESET = {
  Hoodie: {
    display: "Hoodie",
    baseSell: 95000, // суурь борлуулалтын үнэ (төлбөр авахаар харуулах)
    colors: ["Хар", "Цагаан", "Саарал", "Ногоон"],
    sizes: ["S", "M", "L", "XL", "2XL"],
  },
  Tshirt: {
    display: "T‑Shirt",
    baseSell: 35000,
    colors: ["Хар", "Цагаан", "Цэнхэр"],
    sizes: ["S", "M", "L", "XL"],
  },
  Sweatshirt: {
    display: "Sweatshirt",
    baseSell: 60000,
    colors: ["Хар", "Цагаан", "Саарал"],
    sizes: ["S", "M", "L", "XL", "2XL"],
  },
};

// Нэмэлтүүдийн үнэ
const ADDONS = {
  frontLarge: 0, // суурь үнэд урд талын нэг хэвлэл багтсан гэж үзье
  backPrint: 10000,
  sleevePrint: 7000,
  rush: 5000,
  extraColorInk: 3000, // өнгө ихтэй, A3 дүүрэн зураг гэх мэт
};

// --- 🧰 Туслах функцууд ---
const currency = (n) => n.toLocaleString("mn-MN") + " ₮";

const calcPrice = ({ product, qty, backPrint, sleevePrint, rush, extraColorInk }) => {
  const base = PRODUCT_PRESET[product].baseSell;
  const addons = (backPrint ? ADDONS.backPrint : 0) + (sleevePrint ? ADDONS.sleevePrint : 0) + (rush ? ADDONS.rush : 0) + (extraColorInk ? ADDONS.extraColorInk : 0);
  const unit = base + addons;
  return {
    unit,
    total: unit * qty,
  };
};

// --- 📄 Гол Компонент ---
export default function CustomPODLanding() {
  const [product, setProduct] = useState("Hoodie");
  const [color, setColor] = useState(PRODUCT_PRESET["Hoodie"].colors[0]);
  const [size, setSize] = useState(PRODUCT_PRESET["Hoodie"].sizes[1]);
  const [qty, setQty] = useState(1);

  const [text, setText] = useState("");
  const [font, setFont] = useState("Inter, system-ui, -apple-system, Segoe UI, Roboto");
  const [backPrint, setBackPrint] = useState(false);
  const [sleevePrint, setSleevePrint] = useState(false);
  const [rush, setRush] = useState(false);
  const [extraColorInk, setExtraColorInk] = useState(false);

  const [previewUrl, setPreviewUrl] = useState(null);
  const fileRef = useRef(null);

  const price = useMemo(
    () => calcPrice({ product, qty, backPrint, sleevePrint, rush, extraColorInk }),
    [product, qty, backPrint, sleevePrint, rush, extraColorInk]
  );

  const preset = PRODUCT_PRESET[product];

  const onUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const orderSummary = useMemo(() => {
    return `Захиалга:\n- Бүтээгдэхүүн: ${preset.display}\n- Өнгө: ${color}\n- Размер: ${size}\n- Тоо: ${qty}\n- Хойно хэвлэх: ${backPrint ? "Тийм" : "Үгүй"}\n- Ханцуй хэвлэх: ${sleevePrint ? "Тийм" : "Үгүй"}\n- Яаралтай: ${rush ? "Тийм" : "Үгүй"}\n- Өнгө ихтэй/A3: ${extraColorInk ? "Тийм" : "Үгүй"}\n- Нэгж үнэ: ${currency(price.unit)}\n- Нийт: ${currency(price.total)}\n- Текст: ${text || "—"}`;
  }, [preset.display, color, size, qty, backPrint, sleevePrint, rush, extraColorInk, price.unit, price.total, text]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(orderSummary);
      alert("Захиалгын мэдээллийг хууллаа. Инстаграм DM-д paste хийж илгээнэ үү.");
    } catch {
      alert("Хуулахад алдаа гарлаа :(");
    }
  };

  const reset = () => {
    setProduct("Hoodie");
    setColor(PRODUCT_PRESET["Hoodie"].colors[0]);
    setSize(PRODUCT_PRESET["Hoodie"].sizes[1]);
    setQty(1);
    setText("");
    setBackPrint(false);
    setSleevePrint(false);
    setRush(false);
    setExtraColorInk(false);
    setPreviewUrl(null);
    fileRef.current && (fileRef.current.value = "");
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mx-auto max-w-5xl px-4 py-10">
          <div className="rounded-3xl bg-white p-6 md:p-10 shadow-xl border border-neutral-200">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              {/* Preview */}
              <div className="w-full md:w-1/2">
                <div className="relative aspect-[4/5] rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center overflow-hidden">
                  {/* Simple garment mock */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-[80%] h-[85%] rounded-[2rem]" style={{ background: color === "Хар" ? "#111" : color === "Цагаан" ? "#f3f4f6" : color === "Саарал" ? "#d1d5db" : "#14532d" }} />
                  </div>

                  {/* Front print preview */}
                  <div className="relative z-10 w-[60%] h-[40%] border border-dashed border-neutral-400/70 rounded-xl flex items-center justify-center bg-white/50">
                    {previewUrl ? (
                      <img src={previewUrl} alt="preview" className="object-contain max-w-full max-h-full rounded-md" />
                    ) : (
                      <span className="text-xs text-neutral-600">Зургаа хуулж байрлуулна</span>
                    )}
                  </div>

                  {/* Back print indicator */}
                  {(backPrint || sleevePrint) && (
                    <div className="absolute bottom-2 left-2 text-[10px] bg-black/70 text-white px-2 py-1 rounded-full">
                      {backPrint && "Back print • "}{sleevePrint && "Sleeve print"}
                    </div>
                  )}
                </div>
              </div>

              {/* Configurator */}
              <div className="w-full md:w-1/2">
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Custom Hoodie / T‑Shirt хэвлэл</h1>
                <p className="mt-2 text-neutral-600">Текстээ бичээд эсвэл зургаа оруулаад өөрийн загвараараа захиалаарай. Улаанбаатарт хүргэлттэй.</p>

                <div className="mt-6 grid grid-cols-1 gap-4">
                  {/* Product */}
                  <div className="grid grid-cols-2 gap-2">
                    {Object.keys(PRODUCT_PRESET).map((k) => (
                      <button key={k} onClick={() => { setProduct(k); setColor(PRODUCT_PRESET[k].colors[0]); setSize(PRODUCT_PRESET[k].sizes[0]); }} className={`rounded-2xl px-4 py-3 border text-left shadow-sm ${product === k ? "border-black" : "border-neutral-200"}`}>
                        <div className="text-sm text-neutral-500">Бүтээгдэхүүн</div>
                        <div className="font-medium">{PRODUCT_PRESET[k].display}</div>
                        <div className="text-xs text-neutral-500">Суурь үнэ {currency(PRODUCT_PRESET[k].baseSell)}</div>
                      </button>
                    ))}
                  </div>

                  {/* Color & Size */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-neutral-600 mb-2">Өнгө</div>
                      <div className="flex flex-wrap gap-2">
                        {preset.colors.map((c) => (
                          <button key={c} onClick={() => setColor(c)} className={`px-3 py-2 rounded-full border ${color === c ? "border-black" : "border-neutral-300"}`}>{c}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-neutral-600 mb-2">Размер</div>
                      <div className="flex flex-wrap gap-2">
                        {preset.sizes.map((s) => (
                          <button key={s} onClick={() => setSize(s)} className={`px-3 py-2 rounded-full border ${size === s ? "border-black" : "border-neutral-300"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Text */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-neutral-600">Хэвлэх текст (заавал биш)</label>
                      <select className="text-xs border rounded-lg px-2 py-1" value={font} onChange={(e) => setFont(e.target.value)}>
                        <option value="Inter, system-ui, -apple-system, Segoe UI, Roboto">Inter (default)</option>
                        <option value="'Times New Roman', serif">Times</option>
                        <option value="'Courier New', monospace">Courier</option>
                      </select>
                    </div>
                    <input value={text} onChange={(e) => setText(e.target.value)} style={{ fontFamily: font }} placeholder="Жишээ: "Баяр хүргэе"" className="mt-2 w-full rounded-2xl border border-neutral-300 px-4 py-3" />
                  </div>

                  {/* Image upload */}
                  <div>
                    <div className="text-sm text-neutral-600 mb-2">Зураг оруулах (PNG/JPG)</div>
                    <input ref={fileRef} onChange={onUpload} type="file" accept="image/*" className="block w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-black file:px-4 file:py-2 file:text-white file:hover:opacity-90" />
                  </div>

                  {/* Addons */}
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={backPrint} onChange={(e) => setBackPrint(e.target.checked)} />Арын хэвлэл (+{currency(ADDONS.backPrint)})</label>
                    <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={sleevePrint} onChange={(e) => setSleevePrint(e.target.checked)} />Ханцуй хэвлэл (+{currency(ADDONS.sleevePrint)})</label>
                    <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={extraColorInk} onChange={(e) => setExtraColorInk(e.target.checked)} />Өнгө ихтэй/A3 (+{currency(ADDONS.extraColorInk)})</label>
                    <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={rush} onChange={(e) => setRush(e.target.checked)} />Яаралтай 24–48ц (+{currency(ADDONS.rush)})</label>
                  </div>

                  {/* Qty */}
                  <div className="flex items-center gap-3">
                    <div className="text-sm text-neutral-600">Тоо ширхэг</div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="rounded-xl border px-3 py-2">−</button>
                      <span className="min-w-8 text-center font-medium">{qty}</span>
                      <button onClick={() => setQty((q) => q + 1)} className="rounded-xl border px-3 py-2">+</button>
                    </div>
                  </div>

                  {/* Price card */}
                  <div className="rounded-2xl border p-4 bg-neutral-50">
                    <div className="flex items-center justify-between">
                      <div className="text-neutral-700">Нэгж үнэ</div>
                      <div className="text-xl font-semibold">{currency(price.unit)}</div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="text-neutral-700">Нийт дүн</div>
                      <div className="text-2xl font-bold">{currency(price.total)}</div>
                    </div>
                    <p className="mt-2 text-xs text-neutral-500">Төлбөр: QPay/Бэлнээр. Хүргэлт тусдаа тооцогдоно.</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3">
                    <button onClick={copyToClipboard} className="rounded-2xl bg-black text-white px-5 py-3 shadow hover:opacity-90">Захиалгыг хуулж авах</button>
                    <a href="#order" className="rounded-2xl border px-5 py-3 shadow">Захиалга өгөх</a>
                    <button onClick={reset} className="rounded-2xl border px-5 py-3 shadow">Сэргээх</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Order form */}
      <section id="order" className="mx-auto max-w-5xl px-4 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="rounded-3xl bg-white p-6 md:p-10 shadow-xl border border-neutral-200">
          <h2 className="text-xl md:text-2xl font-semibold">Захиалга өгөх</h2>
          <p className="text-neutral-600 mt-1">Доорх мэдээллээ бөглөж илгээхэд манай баг 5–15 минутын дотор баталгаажуулна (09:00–20:00).</p>

          {/* ⚠️ Backendгүй илгээх шийдэл: mailto / Telegram / Google Form */}
          <OrderForm orderSummary={orderSummary} />
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-neutral-600 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div>© {new Date().getFullYear()} Custom Print MN — Ulaanbaatar</div>
          <div className="flex gap-4">
            <a className="hover:underline" href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
            <a className="hover:underline" href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook</a>
            <a className="hover:underline" href="#">QPay төлбөр — удахгүй</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function OrderForm({ orderSummary }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const buildMessage = () =>
    `Сайн байна уу!\n${orderSummary}\n\nХэрэглэгч:\n- Нэр: ${name}\n- Утас: ${phone}\n- Хаяг: ${address || "—"}\n- Нэмэлт: ${notes || "—"}`;

  const mailHref = useMemo(() => {
    const subject = encodeURIComponent("Custom захиалга");
    const body = encodeURIComponent(buildMessage());
    return `mailto:hello@yourbrand.mn?subject=${subject}&body=${body}`;
  }, [name, phone, address, notes, orderSummary]);

  const telegramHref = useMemo(() => {
    // Telegram deeplink (бот эсвэл username руу) — @yourusername-ийг өөрийнхөөр солино уу
    const text = encodeURIComponent(buildMessage());
    return `https://t.me/yourusername?start=${text}`;
  }, [name, phone, address, notes, orderSummary]);

  const igDMText = useMemo(() => encodeURIComponent(buildMessage()), [name, phone, address, notes, orderSummary]);

  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="grid gap-4">
        <div>
          <label className="text-sm text-neutral-600">Нэр</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-2xl border border-neutral-300 px-4 py-3" placeholder="Жишээ: Бат" />
        </div>
        <div>
          <label className="text-sm text-neutral-600">Утас</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-2xl border border-neutral-300 px-4 py-3" placeholder="9xxxxxxx" />
        </div>
        <div>
          <label className="text-sm text-neutral-600">Хаяг (хүргэлт захисан бол)</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full rounded-2xl border border-neutral-300 px-4 py-3" placeholder="Дүүрэг, хороо, байршил" />
        </div>
        <div>
          <label className="text-sm text-neutral-600">Нэмэлт тэмдэглэл</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="mt-1 w-full rounded-2xl border border-neutral-300 px-4 py-3" placeholder="Хэмжээ, хүргэлтийн цаг гэх мэт" />
        </div>
      </div>

      <div className="rounded-2xl border bg-neutral-50 p-4 flex flex-col justify-between">
        <div>
          <div className="text-sm text-neutral-500">Илгээхээс өмнө</div>
          <pre className="mt-2 text-xs whitespace-pre-wrap p-3 rounded-xl bg-white border max-h-64 overflow-auto">{buildMessage()}</pre>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3">
          <a href={mailHref} className="rounded-2xl bg-black text-white px-5 py-3 text-center">Email-ээр илгээх</a>
          <a href={telegramHref} target="_blank" rel="noreferrer" className="rounded-2xl border px-5 py-3 text-center">Telegram руу илгээх</a>
          <button onClick={() => navigator.clipboard.writeText(buildMessage())} className="rounded-2xl border px-5 py-3">Текст хуулж IG DM-д наах</button>
          <QPayHint />
        </div>
      </div>
    </div>
  );
}

function QPayHint() {
  return (
    <div className="text-xs text-neutral-600 mt-2">
      <div className="font-medium mb-1">QPay төлбөрийг хэрхэн нэмэх вэ?</div>
      <ol className="list-decimal ml-5 space-y-1">
        <li>QPay Merchant админд <span className="font-medium">Invoice</span> үүсгэнэ.</li>
        <li>Үүссэн <span className="font-medium">Invoice URL/QR</span>-ийг хэрэглэгчид DM/имэйлээр илгээнэ.</li>
        <li>Төлбөр төлөгдөхөд QPay-ийн <span className="font-medium">Webhook</span>-оор баталгаажуулдаг (дараа нь custom backend холбож болно).</li>
      </ol>
      <p className="mt-1">Энэ демо сайт дээр QPay‑г шууд холбохгүй, харин захиалгыг хүлээж аваад гар аргаар Invoice илгээх урсгалтай.</p>
    </div>
  );
}
