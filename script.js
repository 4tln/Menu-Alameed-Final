const SOFT_FOOD_PHOTOS = new Set(["cheese-honey-medium-approved-20261013.jpeg", "cheese-honey-small-approved-20261013.jpeg", "cheese-medium-no-plate-20261013.png", "cheese-small-no-plate-20261013.png", "cheese-zaatar-olive-approved-20261018.png", "chicken-medium-round-approved-20261018.png", "chicken-pizza-large-approved-20261007.png", "egg-cheese-medium-no-plate-20261013.png", "honey-small-no-plate-20261013.png", "labneh-honey-no-plate-20261013.png", "labneh-zaatar-pie-approved-20261007.png", "muhammara-medium-no-plate-20261013.png", "muhammara-small-no-plate-20261013.png", "pizza-cheese-medium-no-plate-20261019.png", "pizza-mixed-large-approved-20261018.png", "pizza-shawarma-small-20261021.png", "shawarma-medium-no-plate-20261013.png", "spinach-approved-20261018.png", "vegetable-pizza-large.jpg", "vegetable-pizza-small-approved-20261007.png", "zaatar-medium-no-plate-20261013.png", "zaatar-small-no-plate-20261013.png"]);
let preparedPhotoSequence = 0;
function preparedPhotoMarkup(source, className, label = '') {
  const outline = window.ALAMEED_PHOTO_OUTLINES?.[source];
  if (!outline) return `<img class="${className}" src="${escapeHtml(source)}" alt="${escapeHtml(label)}" draggable="false" decoding="async">`;
  const clipId = `food-outline-${++preparedPhotoSequence}`;
  // Feather only the silhouette; original food pixels are never blurred or recoloured.
  if (SOFT_FOOD_PHOTOS.has(source)) {
    const unit = Math.max(outline.w, outline.h) / 1254;
    const [x, y, w, h] = outline.box;
    const pad = 16 * unit;
    const box = [x - pad, y - pad, w + pad * 2, h + pad * 2];
    const region = `x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"`;
    return `<svg class="${className} prepared-photo" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${escapeHtml(label)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="${clipId}-edge" filterUnits="userSpaceOnUse" ${region} color-interpolation-filters="sRGB"><feMorphology operator="erode" radius="${1.0 * unit}"/><feGaussianBlur stdDeviation="${0.65 * unit}"/></filter>
        <filter id="${clipId}-shadow" filterUnits="userSpaceOnUse" ${region} color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="${7 * unit}" stdDeviation="${9 * unit}" flood-color="#211208" flood-opacity="0.40"/></filter>
        <mask id="${clipId}-soft" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" ${region} style="mask-type:alpha"><path d="${outline.path}" fill="white" filter="url(#${clipId}-edge)"/></mask>
      </defs>
      <g filter="url(#${clipId}-shadow)">
        <image href="${escapeHtml(source)}" x="0" y="0" width="${outline.w}" height="${outline.h}" preserveAspectRatio="none" mask="url(#${clipId}-soft)"/>
      </g>
    </svg>`;
  }
  return `<svg class="${className} prepared-photo" viewBox="${outline.box.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${escapeHtml(label)}" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse"><path d="${outline.path}"/></clipPath></defs>
    <image href="${escapeHtml(source)}" x="0" y="0" width="${outline.w}" height="${outline.h}" preserveAspectRatio="none" clip-path="url(#${clipId})"/>
  </svg>`;
}
const WHATSAPP_NUMBER = "966536261408";
const CART_KEY = "alameed_cart_v2";
const THEME_STORAGE_KEY = "alameed_theme_v1";
const PLATE_DEPOSIT = 12;
const LAMMA_ITEM_NAME = "صحن اللمة";
const OFFER_ITEM_PREFIX = "عرض العميد";
const LAMMA_REGULAR_PRICE = 115;
const LAMMA_NATIONAL_DAY_PRICE = 96;
const NATIONAL_DAY_OFFER_START = Date.parse("2026-09-20T00:00:00+03:00");
const NATIONAL_DAY_OFFER_END = Date.parse("2026-09-27T00:00:00+03:00");
const NATIONAL_THEME_START = Date.parse("2026-09-20T00:00:00+03:00");
// انتهى العرض والثيم مع بداية 27 سبتمبر بتوقيت السعودية.
const NATIONAL_THEME_END = Date.parse("2026-09-27T00:00:00+03:00");
const NATIONAL_THEME_NAME = "heritage";
const RESTAURANT_TIME_ZONE = "Asia/Riyadh";
const RESTAURANT_COORDINATES = Object.freeze({latitude:17.33848,longitude:43.13289});
const NORMAL_PRAYER_NOTICE_MINUTES = 30;
const FRIDAY_PRAYER_NOTICE_MINUTES = 45;
const BANK_IBAN = "SA1580000417608010132485";
const BANK_IBAN_WITHOUT_COUNTRY_CODE = "1580000417608010132485";

function isNationalDayOfferActive(now = Date.now()){
  return now >= NATIONAL_DAY_OFFER_START && now < NATIONAL_DAY_OFFER_END;
}
function isNationalThemeActive(now = Date.now()){
  return now >= NATIONAL_THEME_START && now < NATIONAL_THEME_END;
}
function syncNationalTheme(){
  const active = isNationalThemeActive();
  document.documentElement.dataset.nationalTheme = active ? NATIONAL_THEME_NAME : "";
  document.documentElement.dataset.nationalPalette = active ? "luxe" : "";
  return active;
}
function currentLammaPrice(){
  return isNationalDayOfferActive() ? LAMMA_NATIONAL_DAY_PRICE : LAMMA_REGULAR_PRICE;
}
function applyNationalDayOfferPrice(){
  const price = currentLammaPrice();
  window.MENU_DATA.forEach(section => {
    section.items.forEach(item => {
      if(item.name !== LAMMA_ITEM_NAME) return;
      item.variants.forEach(variant => {
        variant.price = price;
      });
    });
  });
}

applyNationalDayOfferPrice();
let activeCategory = "";
let searchTerm = "";
let cart = loadCart();
const categoryTabs = document.getElementById("categoryTabs");
const menuArea = document.getElementById("menuArea");
const searchInput = document.getElementById("searchInput");
const cartBar = document.getElementById("cartBar");
const cartModal = document.getElementById("cartModal");
const cartItems = document.getElementById("cartItems");
const cartItemsPanel = document.getElementById("cartItemsPanel");
const toggleCartItemsBtn = document.getElementById("toggleCartItemsBtn");
const cartPreviewCount = document.getElementById("cartPreviewCount");
const toggleCheckoutBtn = document.getElementById("toggleCheckoutBtn");
const checkoutPanel = document.getElementById("checkoutPanel");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const sheetTotal = document.getElementById("sheetTotal");
const sheetCount = document.getElementById("sheetCount");
const clearCartBtn = document.getElementById("clearCartBtn");
const locationInput = document.getElementById("locationInput");
const locationWrap = document.getElementById("locationWrap");
const placeNameInput = document.getElementById("placeNameInput");
const notesInput = document.getElementById("notesInput");
const bankTransferPanel = document.getElementById("bankTransferPanel");
const paymentTypes = document.getElementById("paymentTypes");
const networkPaymentOption = document.getElementById("networkPaymentOption");
const copyIbanBtn = document.getElementById("copyIbanBtn");
const openAlRajhiBtn = document.getElementById("openAlRajhiBtn");
const sendOrderBtn = document.getElementById("sendOrderBtn");
const toast = document.getElementById("toast");
const SEND_DELAY_MS = 30000;
try{
  localStorage.removeItem("alameed_phone");
  localStorage.removeItem("alameed_phone_gate_v1");
}catch{}
let customerLocation = {
  link: "",
  latitude: null,
  longitude: null,
  address: "",
  accuracy: null
};
let lastSend = 0;
const locationStatus = document.getElementById("locationStatus");
const locationStatusIcon = document.getElementById("locationStatusIcon");
const locationStatusText = document.getElementById("locationStatusText");
const retryLocationBtn = document.getElementById("retryLocationBtn");
const brandSplash = document.getElementById("brandSplash");
const offersBadge = document.getElementById("offersBadge");
const OFFERS_BADGE_DURATION_MS = 15000;
let offersBadgeExpired = false;
let offersBadgeTimer = 0;
const shareBtn = document.getElementById("shareBtn");
const refreshBtn = document.getElementById("refreshBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const storeStatusBtn = document.getElementById("storeStatusBtn");
const storeStatusIcon = document.getElementById("storeStatusIcon");
const storeStatusTitle = document.getElementById("storeStatusTitle");
const storeStatusNote = document.getElementById("storeStatusNote");
const storeHoursPanel = document.getElementById("storeHoursPanel");
const LOCATION_TARGET_ACCURACY_METERS = 25;
const LOCATION_MAX_WAIT_MS = 18000;
let locationWatchId = null;
let locationWaitTimer = 0;
let bestLocationPosition = null;
let locationRequestSerial = 0;

function savedTheme(){
  try{
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : "";
  }catch{
    return "";
  }
}

function paintBrowserChrome(theme){
  const darkMode = theme === "dark";
  const heritageTheme = document.documentElement.dataset.nationalTheme === NATIONAL_THEME_NAME;
  const luxePalette = document.documentElement.dataset.nationalPalette === "luxe";
  const browserColor = luxePalette
    ? (darkMode ? "#10231a" : "#f6f0e4")
    : heritageTheme
      ? (darkMode ? "#111a15" : "#f3e5c9")
    : (darkMode ? "#101214" : "#efe3d3");
  document.documentElement.style.setProperty("background-color", browserColor, "important");
  document.documentElement.style.colorScheme = theme;
  document.body?.style.setProperty("background-color", browserColor, "important");

  const lightThemeColor = document.getElementById("themeColorLight");
  const darkThemeColor = document.getElementById("themeColorDark");
  if(lightThemeColor) lightThemeColor.media = darkMode ? "not all" : "all";
  if(darkThemeColor) darkThemeColor.media = darkMode ? "all" : "not all";

  const activeThemeColor = darkMode ? darkThemeColor : lightThemeColor;
  if(activeThemeColor){
    activeThemeColor.setAttribute("content", browserColor);
    document.head.appendChild(activeThemeColor);
  }

  const statusBarMeta = document.getElementById("appleStatusBarMeta");
  if(statusBarMeta){
    statusBarMeta.setAttribute("content", darkMode ? "black-translucent" : "default");
    document.head.appendChild(statusBarMeta);
  }

  /* Safari sometimes delays repainting its top chrome until a layout frame. */
  requestAnimationFrame(() => {
    document.documentElement.style.setProperty("background-color", browserColor, "important");
    document.body?.style.setProperty("background-color", browserColor, "important");
    activeThemeColor?.setAttribute("content", browserColor);
    void document.documentElement.offsetHeight;
  });
}

function applyTheme(theme, persist = false){
  const nextTheme = "light";
  document.documentElement.dataset.theme = nextTheme;
  paintBrowserChrome(nextTheme);
  if(themeToggleBtn){
    const darkMode = nextTheme === "dark";
    themeToggleBtn.setAttribute("aria-pressed", String(darkMode));
    themeToggleBtn.setAttribute("aria-label", darkMode ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي");
    themeToggleBtn.title = darkMode ? "الوضع النهاري" : "الوضع الليلي";
  }
  if(persist){
    try{ localStorage.setItem(THEME_STORAGE_KEY, nextTheme); }catch{}
  }
}

function toggleTheme(){
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
}

function syncOffersBadgeVisibility(){
  if(!offersBadge) return;
  offersBadge.hidden = offersBadgeExpired || activeCategory === "العروض";
}

function startOffersBadgeWindow(){
  if(!offersBadge || offersBadgeTimer) return;
  offersBadgeExpired = false;
  offersBadge.classList.remove("is-hiding");
  syncOffersBadgeVisibility();
  offersBadgeTimer = window.setTimeout(() => {
    offersBadgeExpired = true;
    offersBadge.classList.add("is-hiding");
    window.setTimeout(() => {
      offersBadge.hidden = true;
      offersBadge.classList.remove("is-hiding");
    }, 320);
  }, OFFERS_BADGE_DURATION_MS);
}

const restaurantPartsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: RESTAURANT_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});
const restaurantClockFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: RESTAURANT_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true
});

function restaurantDateParts(date = new Date()){
  const values = {};
  restaurantPartsFormatter.formatToParts(date).forEach(part => {
    if(part.type !== "literal") values[part.type] = part.value;
  });
  const year = Number(values.year);
  const month = Number(values.month);
  const day = Number(values.day);
  const hour = Number(values.hour === "24" ? "0" : values.hour);
  const minute = Number(values.minute);
  return {
    year,
    month,
    day,
    hour,
    minute,
    second:Number(values.second),
    minuteOfDay:(hour * 60) + minute,
    weekday:new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  };
}

function formatRestaurantTime(date){
  const values = {};
  restaurantClockFormatter.formatToParts(date).forEach(part => {
    if(part.type !== "literal") values[part.type] = part.value;
  });
  const period = values.dayPeriod === "AM" ? "ص" : "م";
  return `${values.hour}:${values.minute} ${period}`;
}

function isRamadanAtRestaurant(date){
  try{
    const formatter = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
      timeZone: RESTAURANT_TIME_ZONE,
      month: "numeric"
    });
    const month = formatter.formatToParts(date).find(part => part.type === "month")?.value;
    return Number(month) === 9;
  }catch{
    return false;
  }
}

function prayerScheduleFor(date = new Date()){
  if(!window.adhan?.PrayerTimes) return [];
  try{
    const parts = restaurantDateParts(date);
    const coordinates = new window.adhan.Coordinates(
      RESTAURANT_COORDINATES.latitude,
      RESTAURANT_COORDINATES.longitude
    );
    const params = window.adhan.CalculationMethod.UmmAlQura();
    if(window.adhan.Madhab?.Shafi) params.madhab = window.adhan.Madhab.Shafi;
    if(isRamadanAtRestaurant(date)){
      params.adjustments.isha = Number(params.adjustments.isha || 0) + 30;
    }
    const calculationDate = new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0);
    const times = new window.adhan.PrayerTimes(coordinates, calculationDate, params);
    const isFriday = parts.weekday === 5;
    return [
      {key:"fajr",name:"الفجر",start:times.fajr,duration:NORMAL_PRAYER_NOTICE_MINUTES},
      {key:"dhuhr",name:isFriday ? "صلاة الجمعة" : "الظهر",start:times.dhuhr,duration:isFriday ? FRIDAY_PRAYER_NOTICE_MINUTES : NORMAL_PRAYER_NOTICE_MINUTES},
      {key:"asr",name:"العصر",start:times.asr,duration:NORMAL_PRAYER_NOTICE_MINUTES},
      {key:"maghrib",name:"المغرب",start:times.maghrib,duration:NORMAL_PRAYER_NOTICE_MINUTES},
      {key:"isha",name:"العشاء",start:times.isha,duration:NORMAL_PRAYER_NOTICE_MINUTES}
    ].map(prayer => ({
      ...prayer,
      end:new Date(prayer.start.getTime() + (prayer.duration * 60000))
    }));
  }catch{
    return [];
  }
}

function businessStatusFor(date, prayers){
  const parts = restaurantDateParts(date);
  const minute = parts.minuteOfDay;
  const isFriday = parts.weekday === 5;

  if(minute < 30){
    return {type:"open",title:"مفتوح الآن",note:"يستقبل الطلبات حتى 12:30 ص",isOpen:true};
  }

  if(isFriday){
    const fridayPrayer = prayers.find(prayer => prayer.key === "dhuhr");
    const fridayOpening = fridayPrayer?.end || null;
    const fridayOpeningMinute = fridayOpening
      ? restaurantDateParts(fridayOpening).minuteOfDay
      : 13 * 60;
    const fridayOpeningText = fridayOpening
      ? formatRestaurantTime(fridayOpening)
      : "بعد صلاة الجمعة";

    if(minute >= fridayOpeningMinute && minute < 15 * 60){
      return {type:"open",title:"مفتوح الآن",note:"يستقبل الطلبات حتى 3:00 م",isOpen:true};
    }
    if(minute >= 15 * 60 && minute < 16 * 60){
      return {type:"break",title:"استراحة",note:"يبدأ التجهيز مرة أخرى 4:00 م",isOpen:false};
    }
    if(minute >= 16 * 60){
      return {type:"open",title:"مفتوح الآن",note:"يستقبل الطلبات حتى 12:30 ص",isOpen:true};
    }
    return {
      type:"closed",
      title:"مغلق الآن",
      note:`يبدأ التجهيز بعد صلاة الجمعة ${fridayOpeningText}`,
      isOpen:false
    };
  }

  if(minute >= 11 * 60 && minute < 15 * 60){
    return {type:"open",title:"مفتوح الآن",note:"يستقبل الطلبات حتى 3:00 م",isOpen:true};
  }
  if(minute >= 15 * 60 && minute < 16 * 60){
    return {type:"break",title:"استراحة",note:"يبدأ التجهيز مرة أخرى 4:00 م",isOpen:false};
  }
  if(minute >= 16 * 60){
    return {type:"open",title:"مفتوح الآن",note:"يستقبل الطلبات حتى 12:30 ص",isOpen:true};
  }
  return {type:"closed",title:"مغلق الآن",note:"يبدأ التجهيز عند الفتح 11:00 ص",isOpen:false};
}

function getRestaurantStatus(date = new Date()){
  const prayers = prayerScheduleFor(date);
  const business = businessStatusFor(date, prayers);
  const activePrayer = prayers.find(prayer => date >= prayer.start && date < prayer.end);
  const businessIcon = business.type === "open" ? "●" : business.type === "break" ? "◐" : "○";
  if(!activePrayer || !business.isOpen) return {...business,icon:businessIcon};

  const isFridayPrayer = activePrayer.key === "dhuhr" && restaurantDateParts(date).weekday === 5;
  return {
    type:"prayer",
    title:isFridayPrayer ? "وقت صلاة الجمعة الآن" : "وقت الصلاة الآن",
    note:"يمكنك إرسال الطلب الآن، ويبدأ التجهيز بعد الصلاة",
    icon:"🕌",
    isOpen:false,
    prayer:activePrayer.key
  };
}

function updateStoreStatus(date = new Date()){
  if(!storeStatusBtn || !storeStatusTitle || !storeStatusNote || !storeStatusIcon) return;
  const status = getRestaurantStatus(date);
  storeStatusBtn.classList.remove("is-loading","is-open","is-prayer","is-break","is-closed");
  storeStatusBtn.classList.add(`is-${status.type}`);
  storeStatusBtn.dataset.state = status.type;
  storeStatusIcon.textContent = status.icon;
  storeStatusTitle.textContent = status.title;
  storeStatusNote.textContent = status.note;
  storeStatusBtn.setAttribute("aria-label", `${status.title}. ${status.note}. اضغط لعرض أوقات الدوام`);
}

storeStatusBtn?.addEventListener("click", () => {
  const expanded = storeStatusBtn.getAttribute("aria-expanded") === "true";
  storeStatusBtn.setAttribute("aria-expanded", String(!expanded));
  if(storeHoursPanel) storeHoursPanel.hidden = expanded;
});
updateStoreStatus();
window.setInterval(updateStoreStatus, 30000);
document.addEventListener("visibilitychange", () => {
  if(!document.hidden){
    updateStoreStatus();
  }
});

if(brandSplash){
  let splashFinished = false;
  const removeBrandSplash = () => {
    if(splashFinished) return;
    splashFinished = true;
    if(brandSplash.isConnected) brandSplash.remove();
    startOffersBadgeWindow();
  };
  ["contextmenu","dragstart","selectstart","auxclick"].forEach(eventName => {
    brandSplash.addEventListener(eventName, event => event.preventDefault(), {capture:true});
  });
  brandSplash.addEventListener("animationend", event => {
    if(event.animationName === "brandSplashOut") removeBrandSplash();
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(removeBrandSplash, reducedMotion ? 250 : 1850);
}else{
  startOffersBadgeWindow();
}
function setLocationStatus(type, text){
  locationStatus.className = `location-status delivery-location-compact ${type}`;
  locationStatusIcon.textContent = type === "success" ? "✅" : type === "error" ? "❌" : "⏳";
  locationStatusText.textContent = text;
  AlameedLanguage.refresh();
  retryLocationBtn.hidden = type !== "error";
}
function stopLocationWatcher(){
  if(locationWatchId !== null && navigator.geolocation){
    navigator.geolocation.clearWatch(locationWatchId);
  }
  locationWatchId = null;
  window.clearTimeout(locationWaitTimer);
  locationWaitTimer = 0;
}
function locationAccuracy(position){
  const accuracy = Number(position?.coords?.accuracy);
  return Number.isFinite(accuracy) && accuracy > 0 ? accuracy : Infinity;
}
async function getLocationName(latitude, longitude){
  try{
    const endpoint = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
    endpoint.searchParams.set("latitude", latitude);
    endpoint.searchParams.set("longitude", longitude);
    endpoint.searchParams.set("localityLanguage", "ar");
    const response = await fetch(endpoint.toString());
    if(!response.ok) return "";
    const data = await response.json();
    const district = data.locality || data.localityInfo?.administrative?.[4]?.name || "";
    const city = data.city || data.principalSubdivision || "";
    return [...new Set([district, city].filter(Boolean))].join(" - ");
  }catch{
    return "";
  }
}
async function finalizeLocation(serial){
  if(serial !== locationRequestSerial || !bestLocationPosition) return;
  const position = bestLocationPosition;
  bestLocationPosition = null;
  stopLocationWatcher();
  const {latitude, longitude} = position.coords;
  const accuracy = locationAccuracy(position);
  const link = `https://maps.google.com/?q=${latitude},${longitude}`;
  customerLocation = {link, latitude, longitude, address:"", accuracy};
  locationInput.value = link;
  setLocationStatus("success", "تم تحديد موقعك");
  const address = await getLocationName(latitude, longitude);
  if(serial !== locationRequestSerial || !address) return;
  customerLocation.address = address;
}
function requestLocation(){
  const serial = ++locationRequestSerial;
  stopLocationWatcher();
  bestLocationPosition = null;
  customerLocation = {link:"",latitude:null,longitude:null,address:"",accuracy:null};
  locationInput.value = "";
  if(!navigator.geolocation){
    setLocationStatus("error", "جهازك لا يدعم تحديد الموقع");
    return;
  }
  setLocationStatus("loading", "جارٍ تحديد موقعك...");
  locationWatchId = navigator.geolocation.watchPosition(position => {
    if(serial !== locationRequestSerial) return;
    const accuracy = locationAccuracy(position);
    if(!bestLocationPosition || accuracy < locationAccuracy(bestLocationPosition)){
      bestLocationPosition = position;
      setLocationStatus("loading", "جارٍ تحديد موقعك...");
    }
    if(accuracy <= LOCATION_TARGET_ACCURACY_METERS) finalizeLocation(serial);
  }, error => {
    if(serial !== locationRequestSerial) return;
    if(bestLocationPosition){
      finalizeLocation(serial);
      return;
    }
    stopLocationWatcher();
    const message = error.code === 1
      ? "لم يتم السماح بالوصول للموقع"
      : "تعذر تحديد الموقع، حاول مرة أخرى";
    setLocationStatus("error", message);
  }, {
    enableHighAccuracy: true,
    timeout: LOCATION_MAX_WAIT_MS,
    maximumAge: 0
  });
  locationWaitTimer = window.setTimeout(() => {
    if(serial !== locationRequestSerial) return;
    if(bestLocationPosition) finalizeLocation(serial);
    else{
      stopLocationWatcher();
      setLocationStatus("error", "تعذر تحديد الموقع، حاول مرة أخرى");
    }
  }, LOCATION_MAX_WAIT_MS);
}
retryLocationBtn.addEventListener("click", requestLocation);
function loadCart(){
  try{
    const value = JSON.parse(localStorage.getItem(CART_KEY));
    if(!Array.isArray(value)) return [];
    const lammaPrice = currentLammaPrice();
    const merged = [];
    value.forEach(item => {
      const price = item.name === LAMMA_ITEM_NAME ? lammaPrice : Number(item.price || 0);
      const key = cartItemKey(item.name,item.size,price,item.note || "",item.modifiers || {});
      const existing = merged.find(row => row.key === key);
      if(existing) existing.qty += Number(item.qty || 0);
      else merged.push({...item,key,price,qty:Number(item.qty || 0)});
    });
    localStorage.setItem(CART_KEY, JSON.stringify(merged));
    return merged;
  }catch{
    return [];
  }
}
function saveCart(){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function money(value){
  return Number(value).toLocaleString("en-US");
}
function sarIcon(extraClass = ""){
  const className = extraClass ? `sar-symbol ${extraClass}` : "sar-symbol";
  return `<span class="${className}" role="img" aria-label="ريال سعودي"></span>`;
}
function escapeHtml(value){
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[char]);
}
function isAlameedOffer(name){
  return String(name || "").startsWith(OFFER_ITEM_PREFIX);
}
function requiresPlateDeposit(name){
  return name === LAMMA_ITEM_NAME || isAlameedOffer(name);
}
const categoryCovers = [
  {category:"الدجاج - الرز", image:"rotisserie-whole-20261008.png"},
  {category:"المشاوي", image:"mixed-small-sauces-v5.jpg"},
  {category:"الشاورما", image:"arabi-spicy-small-ceramic-v13.png"},
  {category:"البيتزا", image:"pizza-shawarma-small-20261021.png"},
  {category:"الفطائر", image:"cheese-small-no-plate-20261013.png"},
  {category:"السندوتشات", image:"burger-cheese-approved-20261026.png"},
  {category:"المقبلات", image:"appetizers-large-approved-20261007.png"},
  {category:"الإيدامات", image:"food-oven-vegetables.jpg"},
  {category:"البطاط - الصوصات", image:""},
  {category:"الحلا", image:"kunafa-approved-20261011.png"},
  {category:"المشروبات", image:"category-drinks-approved-20261028.png"}
];
const categoryHome = document.getElementById("categoryHome");
const backToCategoriesMarkup = '<button type="button" class="back-to-categories" data-back-categories aria-label="رجوع للأقسام" title="رجوع للأقسام"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>';
function renderTabs(){
  // Keep the home DOM intact so scrolling back retains already loaded images.
  if(!categoryTabs.children.length){
    categoryTabs.innerHTML = categoryCovers.map((cover, index) => `
      <button type="button" class="category-cover" data-category="${escapeHtml(cover.category)}" aria-controls="menuArea">
        <span class="category-cover-photo" aria-hidden="true">${cover.image ? preparedPhotoMarkup(cover.image, 'category-prepared-photo', cover.category) : ''}</span>
        <span class="category-cover-name">${escapeHtml(cover.category)}</span>
      </button>`).join("");
  }
  categoryTabs.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-expanded', String(button.dataset.category === activeCategory)));
  syncOffersBadgeVisibility();
}
function renderMenu(){
  const normalized = searchTerm.trim().toLowerCase();
  menuArea.hidden = !activeCategory && !normalized;
  categoryHome.hidden = !menuArea.hidden;
  const homeChanged = document.documentElement.classList.contains("category-home-view") !== menuArea.hidden;
  document.documentElement.classList.toggle("category-home-view", menuArea.hidden);
  if(homeChanged){
    window.scrollTo({top:0, behavior:"instant"});
    window.dispatchEvent(new Event("resize"));
  }
  if(menuArea.hidden){ menuArea.innerHTML = ""; return; }
  const sections = normalized
    ? window.MENU_DATA.map(section => ({
        ...section,
        items: section.items.filter(item => (item.name.toLowerCase().includes(normalized) || (window.ALAMEED_EN[item.name] || "").toLowerCase().includes(normalized)))
      })).filter(section => section.items.length)
    : window.MENU_DATA.filter(section => section.category === activeCategory);
  if(!sections.length){
    menuArea.innerHTML = backToCategoriesMarkup + '<div class="empty-state">لم يتم العثور على صنف مطابق.</div>';
    return;
  }
  menuArea.innerHTML = backToCategoriesMarkup + sections.map(section => `
    <section class="catalog-section">
      <h2 class="catalog-title">${escapeHtml(section.category)}</h2>
      <div class="items-grid catalog-grid">
        ${section.items.map(item => {
          const min = Math.min(...item.variants.map(v => v.price));
          return `<article class="item-card catalog-card">
            <button class="product-open" type="button" data-product="${escapeHtml(item.name)}" aria-label="${escapeHtml(item.name)}">
              ${productImage(item, 'catalog-photo')}
              <span class="catalog-copy"><strong>${escapeHtml(item.name)}</strong>
              <small>${item.variants.length > 1 ? 'اختر الحجم والكمية' : 'عرض التفاصيل'}</small></span>
            </button>
            <div class="catalog-bottom"><span class="catalog-price"><small${item.variants.length === 1 ? ' aria-hidden="true"' : ''}>${item.variants.length > 1 ? 'يبدأ من' : '&nbsp;'}</small><b>${money(min)}</b>${sarIcon()}</span>
              ${item.variants.length === 1 ? `<div class="catalog-quantity" data-quick-name="${escapeHtml(item.name)}" role="group" aria-label="كمية ${escapeHtml(item.name)}"><button type="button" data-quick-delta="-1" aria-label="تقليل كمية ${escapeHtml(item.name)}">−</button><output aria-live="polite">0</output><button type="button" data-quick-delta="1" aria-label="إضافة ${escapeHtml(item.name)} للسلة">+</button></div>` : `<button type="button" class="catalog-add" data-product="${escapeHtml(item.name)}" aria-label="إضافة ${escapeHtml(item.name)}">+</button>`}
            </div>
          </article>`;
        }).join('')}
      </div>
    </section>`).join('');
  syncQuickQuantities();
}
function quickCartRows(name){
  return cart.filter(row => row.name === name);
}
function syncQuickQuantities(){
  document.querySelectorAll('[data-quick-name]').forEach(control => {
    const qty = quickCartRows(control.dataset.quickName).reduce((sum,row) => sum + Number(row.qty),0);
    control.querySelector('output').textContent = money(qty);
    control.querySelector('[data-quick-delta="-1"]').disabled = qty === 0;
  });
}
function findProduct(name){
  return window.MENU_DATA.flatMap(section => section.items).find(item => item.name === name);
}
function productImageSource(item, size){
  const variant = item?.variants?.find(option => option.size === size);
  if(variant?.image) return variant.image;
  if(size && item?.imageSize && size !== item.imageSize) return '';
  return item?.image || '';
}
function productImage(item, className, size){
  item = {...item, image:productImageSource(item, size)};
  if(item?.imageKind === 'drink') className += ' drink-photo';
  if(item?.imageKind === 'food') className += ' food-photo';
  if(item?.image && !className.includes('cart-product-photo')) return preparedPhotoMarkup(item.image, className, item.name || '');
  if(item?.image) return `<img class="${className}" src="${escapeHtml(item.image)}" draggable="false" alt="" width="960" height="960" loading="eager" decoding="async" onerror="this.style.visibility='hidden'">`;
  return `<div class="${className} product-placeholder" aria-hidden="true"><img src="brand-logo.png" alt="" width="96" height="96"><span>العميد</span></div>`;
}

menuArea.addEventListener("contextmenu", event => {
  if(event.target.closest(".offer-photo")) event.preventDefault();
});
function cartItemKey(name,size,price,note='',modifiers={}){
  const normalized = typeof normalizeModifiers === "function" ? normalizeModifiers(modifiers) : modifiers;
  return JSON.stringify([name,size,Number(price),note.trim(),normalized]);
}
function addToCart(name,size,price,qty=1,note='',modifiers={},basePrice=price){
  note = String(note).trim().slice(0,200);
  const normalizedModifiers = typeof normalizeModifiers === "function" ? normalizeModifiers(modifiers) : {addons:[],removals:[]};
  const key = cartItemKey(name,size,price,note,normalizedModifiers);
  const found = cart.find(item => item.key === key);
  if(found) found.qty += qty;
  else cart.push({key,name,size,price:Number(price),basePrice:Number(basePrice),qty,note,modifiers:normalizedModifiers});
  saveCart();
  updateCartUI();
  showToast(`تمت إضافة ${name}`);
}
function changeQty(key,delta){
  const item = cart.find(row => row.key === key);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) cart = cart.filter(row => row.key !== key);
  saveCart();
  updateCartUI();
  renderCart();
}
function removeItem(key){
  cart = cart.filter(row => row.key !== key);
  saveCart();
  updateCartUI();
  renderCart();
}
function plateDepositQty(){
  return cart
    .filter(item => requiresPlateDeposit(item.name))
    .reduce((sum,item) => sum + item.qty,0);
}
function totals(){
  const itemQty = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const productsTotal = cart.reduce((sum, item) => {
    return sum + (Number(item.price || 0) * Number(item.qty || 0));
  }, 0);
  const depositQty = plateDepositQty();
  const depositTotal = depositQty * PLATE_DEPOSIT;
  return {
    itemQty,
    productsTotal,
    depositQty,
    depositTotal,
    total: productsTotal + depositTotal
  };
}
function updateCartUI(){
  syncQuickQuantities();
  const info = totals();
  cartCount.textContent = money(info.itemQty);
  cartTotal.textContent = money(info.total);
  sheetTotal.textContent = money(info.total);
  if(sheetCount) sheetCount.textContent = money(info.itemQty);
  if(cartPreviewCount) cartPreviewCount.textContent = money(info.itemQty);
  cartModal.classList.toggle("cart-is-empty", cart.length === 0);
  clearCartBtn.hidden = cart.length === 0;
  if(toggleCartItemsBtn){
    toggleCartItemsBtn.disabled = cart.length === 0;
    toggleCartItemsBtn.classList.toggle("is-empty", cart.length === 0);
  }
}
function renderCart(){
  const info = totals();
  if(!cart.length){
    cartItems.innerHTML = '<div class="empty-state cart-empty"><span aria-hidden="true">🛒</span><strong>السلة فارغة</strong><small>أضف الأصناف التي تريدها ثم راجع طلبك هنا.</small></div>';
    updateCartUI();
    return;
  }
  cartItems.innerHTML = cart.map(item => {
    const product = findProduct(item.name);
    const showSize = product?.variants?.length > 1 && item.size && item.size !== "السعر" && item.size !== "حجم واحد";
    const hasDeposit = requiresPlateDeposit(item.name);
    const depositLine = hasDeposit
      ? `<div class="deposit-note"><span>تأمين الصحن ×${money(item.qty)}</span><strong>${money(PLATE_DEPOSIT * Number(item.qty || 0))}${sarIcon("sar-symbol-small")}</strong></div>`
      : "";
    const lineTotal = (Number(item.price || 0) * Number(item.qty || 0))
      + (hasDeposit ? PLATE_DEPOSIT * Number(item.qty || 0) : 0);
    return `
      <article class="cart-item cart-row">
        ${productImage(findProduct(item.name), "cart-product-photo", item.size)}
        <div class="cart-row-info">
          <div class="cart-row-heading">
            <h4>${escapeHtml(item.name)}</h4>
            <button class="remove-btn" type="button" data-remove="${escapeHtml(item.key)}" aria-label="حذف ${escapeHtml(item.name)}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/></svg></button>
          </div>
          ${showSize ? `<div class="cart-row-meta"><span class="size-badge">الحجم: ${escapeHtml(item.size)}</span></div>` : ""}
          ${depositLine}
          ${modifierSummaryHtml(item.modifiers)}
          ${item.note ? `<p class="item-note">${escapeHtml(item.note)}</p>` : ""}
        </div>
        <div class="cart-row-bottom">
          <div class="qty-controls" aria-label="تعديل الكمية">
            <button class="qty-btn" type="button" data-change="-1" data-key="${escapeHtml(item.key)}" aria-label="تقليل الكمية">−</button>
            <strong>${money(item.qty)}</strong>
            <button class="qty-btn" type="button" data-change="1" data-key="${escapeHtml(item.key)}" aria-label="زيادة الكمية">+</button>
          </div>
          <div class="cart-line-total">
            <span>إجمالي الصنف</span>
            <strong>${money(lineTotal)}${sarIcon("sar-symbol-small")}</strong>
          </div>
        </div>
      </article>
    `;
  }).join("");
  updateCartUI();
}

function setCartItemsExpanded(expanded){
  if(cartModal.querySelector(".cart-simple")){ cartItemsPanel.hidden = false; return; }
  if(!cartItemsPanel || !toggleCartItemsBtn) return;
  const shouldExpand = Boolean(expanded) && cart.length > 0;
  cartItemsPanel.hidden = !shouldExpand;
  toggleCartItemsBtn.setAttribute("aria-expanded", String(shouldExpand));
  toggleCartItemsBtn.classList.toggle("expanded", shouldExpand);
  const label = toggleCartItemsBtn.querySelector(".cart-items-toggle-copy strong");
  if(label) label.textContent = shouldExpand ? "إخفاء الأصناف المضافة" : "عرض الأصناف المضافة";
}
function setCheckoutExpanded(expanded, scrollToEnd = true){
  if(cartModal.querySelector(".cart-simple")){ checkoutPanel.hidden = false; return; }
  if(!checkoutPanel || !toggleCheckoutBtn) return;
  const shouldExpand = Boolean(expanded);
  checkoutPanel.hidden = !shouldExpand;
  toggleCheckoutBtn.setAttribute("aria-expanded", String(shouldExpand));
  toggleCheckoutBtn.classList.toggle("expanded", shouldExpand);
  const label = toggleCheckoutBtn.querySelector(".checkout-toggle-copy strong");
  if(label) label.textContent = shouldExpand ? "إخفاء بيانات الطلب" : "إكمال الطلب";
  if(shouldExpand && scrollToEnd){
    window.requestAnimationFrame(() => {
      const sheet = checkoutPanel.closest(".sheet");
      sheet?.scrollTo({top:sheet.scrollHeight,behavior:"smooth"});
    });
  }
}
function openCart(){
  cartModal.querySelector(".sheet")?.classList.remove("cart-expanded");
  renderCart();
  setCartItemsExpanded(false);
  setCheckoutExpanded(true, false);
  const sheet = cartModal.querySelector(".sheet");
  if(sheet) { sheet.scrollTop = 0; const scroller = sheet.querySelector(".cart-scroll"); if(scroller) scroller.scrollTop = 0; }
  cartModal.classList.add("open");
  cartModal.setAttribute("aria-hidden","false");
  document.body.classList.add("modal-open");
  document.body.style.overflow = "hidden";
}
function closeCart(){
  cartModal.classList.remove("open");
  cartModal.setAttribute("aria-hidden","true");
  document.body.classList.remove("modal-open");
  document.body.style.overflow = "";
}
function showToast(message){
  toast.textContent = message;
  AlameedLanguage.refresh();
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"),1700);
}
function selectedOrderType(){
  return document.querySelector('input[name="orderType"]:checked')?.value || "";
}
function selectedPaymentMethod(){
  return document.querySelector('input[name="paymentMethod"]:checked')?.value || "";
}
function syncPaymentMethod(){
  if(!bankTransferPanel) return;
  bankTransferPanel.hidden = selectedPaymentMethod() !== "تحويل بنكي";
}
function syncPaymentOptions(){
  const isDelivery = selectedOrderType() === "توصيل";
  if(networkPaymentOption){
    networkPaymentOption.hidden = isDelivery;
    const networkInput = networkPaymentOption.querySelector('input[name="paymentMethod"]');
    if(isDelivery && networkInput?.checked) networkInput.checked = false;
  }
  paymentTypes?.classList.toggle("delivery-mode", isDelivery);
  syncPaymentMethod();
}
async function writeBankIban(value = BANK_IBAN){
  let copied = false;
  try{
    await navigator.clipboard.writeText(value);
    copied = true;
  }catch{
    const helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    copied = document.execCommand("copy");
    helper.remove();
  }
  return copied;
}
async function copyBankIban(){
  const copied = await writeBankIban();
  if(!copied) return showToast("تعذر النسخ، اضغط مطولاً على الآيبان");
  showToast("تم نسخ رقم الآيبان");
  if(copyIbanBtn){
    copyIbanBtn.textContent = "تم النسخ ✓";
    window.setTimeout(() => { copyIbanBtn.textContent = "نسخ"; }, 1600);
  }
}
function prepareAlRajhiAppOpen(){
  void writeBankIban(BANK_IBAN_WITHOUT_COUNTRY_CODE);
  showToast("جاري فتح صفحة إضافة المستفيد");
}
function menuCategoryForOrderItem(name){
  const sections = Array.isArray(window.MENU_DATA) ? window.MENU_DATA : [];
  return sections.find(section => section.items?.some(item => item.name === name))?.category || "";
}
function completeOrderItemName(value){
  const name = String(value || "").trim();
  const category = menuCategoryForOrderItem(name);
  if(category === "الشاورما"){
    if(name.startsWith("ساندويتش")){
      const details = name.slice("ساندويتش".length).trim();
      return details ? `ساندوتش شاورما ${details}` : "ساندوتش شاورما";
    }
    if(name.startsWith("عربي")) return `شاورما ${name}`;
    if(name.startsWith("صحن إسكندر")) return name.replace("صحن إسكندر", "صحن شاورما إسكندر");
  }
  if(category === "السندوتشات" && /^(كباب دجاج|شيش دجاج|مسحب دجاج|تورتيلا دجاج)/.test(name)){
    return `ساندويتش ${name}`;
  }
  return name;
}
function orderItemLabel(item){
  const name = completeOrderItemName(item?.name);
  const size = String(item?.size || "").trim();
  return size && size !== "السعر" ? `${name} ${size}` : name;
}
function orderQuantityLine(label, qty){
  return `*${money(qty)}ـ* ${label}`;
}
function openWhatsAppInCurrentPage(url){
  const link = document.createElement("a");
  link.href = url;
  link.target = "_self";
  link.rel = "noopener";
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
function generateOrderNumber(){
  const datePart = new Date().toISOString().slice(5,10).replace("-", "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `${datePart}${randomPart}`;
}
function formatOrderDate(){
  return new Intl.DateTimeFormat("ar-SA", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date());
}
function sendOrder(){
  if(!cart.length){
    alert(AlameedLanguage.translate("لا يمكن إرسال الطلب، السلة فارغة."));
    return;
  }
  const orderType = selectedOrderType();
  if(!orderType){
    alert(AlameedLanguage.translate("يرجى اختيار نوع الطلب."));
    document.querySelector('.order-types input')?.focus();
    return;
  }
  const paymentMethod = selectedPaymentMethod();
  const notes = notesInput.value.trim();
  const placeName = placeNameInput.value.trim();
  if(orderType === "توصيل" && !customerLocation.link){
    alert(AlameedLanguage.translate("يرجى السماح بالوصول للموقع ثم إعادة المحاولة."));
    locationWrap.hidden = false;
    requestLocation();
    return;
  }
  if(orderType === "توصيل" && !placeName){
    alert(AlameedLanguage.translate("يرجى كتابة اسم المكان."));
    locationWrap.hidden = false;
    placeNameInput.focus();
    return;
  }
  if(!paymentMethod){
    alert(AlameedLanguage.translate("يرجى اختيار طريقة الدفع."));
    document.querySelector(".payment-box")?.scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }
  const remaining = SEND_DELAY_MS - (Date.now() - lastSend);
  if(remaining > 0){
    alert(AlameedLanguage.translate(`انتظر ${Math.ceil(remaining / 1000)} ثانية قبل إرسال طلب جديد.`));
    return;
  }
  lastSend = Date.now();
  const lines = ["          ```📦 طلب جديد```", ""];
  if(orderType === "توصيل"){
    lines.push(`             *🚚 توصيل: ${placeName}*`);
    lines.push(customerLocation.link);
  }else if(orderType === "محلي"){
    lines.push("              *# محلــي*");
  }else{
    lines.push("              *# استــلام*");
  }
  cart.forEach(item => {
    lines.push(orderQuantityLine(orderItemLabel(item), item.qty));
    const modifiers = normalizeModifiers(item.modifiers);
    if(modifiers.addons.length) lines.push(`  ↳ إضافات: ${modifiers.addons.map(option => option.name).join("، ")}`);
    if(modifiers.removals.length) lines.push(`  ↳ إزالة: ${modifiers.removals.join("، ")}`);
    if(item.note) lines.push(`  ↳ ${item.note}`);
  });
  if(notes){
    lines.push("", "*📝 الملاحظات:*", notes);
  }
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  closeCart();
  openWhatsAppInCurrentPage(url);
}
function selectCategory(category){
  if(!window.MENU_DATA.some(section => section.category === category)) return;
  activeCategory = activeCategory === category ? "" : category;
  setMenuLink(activeCategory);
  searchTerm = "";
  searchInput.value = "";
  renderTabs();
  renderMenu();
  if(!activeCategory) return;
  menuArea.scrollTop = 0;
}
categoryTabs.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if(!button) return;
  selectCategory(button.dataset.category);
});
offersBadge?.addEventListener("click", () => selectCategory("العروض"));
menuArea.addEventListener("click", event => {
  if(event.target.closest('[data-back-categories]')){
    activeCategory = "";
    setMenuLink("");
    searchTerm = "";
    searchInput.value = "";
    renderTabs();
    renderMenu();
    categoryTabs.querySelector('[data-category]')?.focus({preventScroll:true});
    return;
  }
  const quick = event.target.closest('[data-quick-delta]');
  if(quick){
    const name = quick.closest('[data-quick-name]').dataset.quickName;
    const item = findProduct(name);
    if(!item || item.variants.length !== 1) return;
    if(Number(quick.dataset.quickDelta) > 0){
      const variant = item.variants[0];
      addToCart(name,variant.size,variant.price);
    } else {
      const rows = quickCartRows(name);
      // Prefer reducing the plain quick-add row; keep customized rows separate.
      const row = rows.find(row => !row.note && !normalizeModifiers(row.modifiers).addons.length && !normalizeModifiers(row.modifiers).removals.length) || rows[rows.length-1];
      if(row) changeQty(row.key,-1);
    }
    return;
  }
  const button = event.target.closest("[data-product]");
  if(button) openProduct(button.dataset.product,button);
});
cartItems.addEventListener("click", event => {
  const qtyButton = event.target.closest("[data-change]");
  if(qtyButton){
    changeQty(qtyButton.dataset.key,Number(qtyButton.dataset.change));
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if(removeButton) removeItem(removeButton.dataset.remove);
});
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  renderMenu();
  menuArea.scrollTop = 0;
});
cartBar.addEventListener("click",openCart);
toggleCartItemsBtn?.addEventListener("click",() => {
  const expanded = toggleCartItemsBtn.getAttribute("aria-expanded") === "true";
  setCheckoutExpanded(false);
  setCartItemsExpanded(!expanded);
});
toggleCheckoutBtn?.addEventListener("click",() => {
  const expanded = toggleCheckoutBtn.getAttribute("aria-expanded") === "true";
  setCartItemsExpanded(false);
  setCheckoutExpanded(!expanded);
});
document.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click",closeCart));
clearCartBtn.addEventListener("click",() => {
  if(!cart.length) return;
  if(confirm(AlameedLanguage.translate("هل تريد إفراغ السلة؟"))){
    cart = [];
    saveCart();
    renderCart();
    setCartItemsExpanded(false);
  }
});
document.querySelectorAll('input[name="orderType"]').forEach(input => {
  input.addEventListener("change", () => {
    const isDelivery = selectedOrderType() === "توصيل";
    syncPaymentOptions();
    locationWrap.hidden = !isDelivery;
    if(isDelivery) requestLocation();
    else{
      ++locationRequestSerial;
      stopLocationWatcher();
    }
  });
});
document.querySelectorAll('input[name="paymentMethod"]').forEach(input => {
  input.addEventListener("change", syncPaymentMethod);
});
copyIbanBtn?.addEventListener("click", copyBankIban);
openAlRajhiBtn?.addEventListener("click", prepareAlRajhiAppOpen);
sendOrderBtn.addEventListener("click",sendOrder);
async function shareCurrentMenuLink(){
  const url = location.href;
  if(navigator.share){
    try {
      await navigator.share({title:document.title, url});
      return;
    } catch(error) {
      if(error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast("تم نسخ رابط المنيو");
  } catch {
    window.prompt(document.documentElement.lang === 'en' ? 'Copy link' : 'انسخ الرابط', url);
  }
}
shareBtn?.addEventListener('click', shareCurrentMenuLink);
document.getElementById('shareProductBtn').addEventListener('click', shareCurrentMenuLink);
refreshBtn?.addEventListener("click", () => {
  refreshBtn.disabled = true;
  refreshBtn.setAttribute("aria-busy", "true");
  refreshBtn.style.opacity = ".55";
  location.reload();
});

const systemThemePreference = window.matchMedia?.("(prefers-color-scheme: dark)");
systemThemePreference?.addEventListener?.("change", event => {
  if(!savedTheme()) applyTheme(event.matches ? "dark" : "light");
});
syncNationalTheme();
window.setInterval(() => {
  const previous = document.documentElement.dataset.nationalTheme === NATIONAL_THEME_NAME;
  const current = syncNationalTheme();
  if(previous !== current) paintBrowserChrome(document.documentElement.dataset.theme);
}, 60000);
applyTheme(document.documentElement.dataset.theme);
syncPaymentOptions();
renderTabs();
renderMenu();
updateCartUI();

// Discourage saving images without blocking ordering or normal page scrolling.
['contextmenu', 'dragstart'].forEach(type => {
  document.addEventListener(type, event => {
    if(event.target instanceof Element && event.target.closest('img, .catalog-photo, .detail-photo, .cart-product-photo, .hero-slide, .hero-media-shield, .offer-photo')) {
      event.preventDefault();
    }
  });
});

/* Preload original, unmodified images. No cache-busting image URLs. */
(() => {
  const retained = new Map();
  const sources = section => [...new Set(section.items.flatMap(item =>
    [item.image, ...(item.variants || []).map(v => v.image)]).filter(Boolean))];
  let queue = [];
  let running = 0;
  function pump(){
    while(running < 4 && queue.length){
      const src = queue.shift();
      if(retained.has(src)) continue;
      const img = new Image();
      retained.set(src, img);
      running++;
      img.decoding = 'async';
      img.fetchPriority = 'low';
      let finished = false;
      const done = () => { if(finished) return; finished = true; running--; pump(); };
      img.onload = () => { img.decode?.().catch(() => {}); done(); };
      img.onerror = () => { retained.delete(src); done(); };
      img.src = src;
    }
  }
  function prioritize(category){
    const section = window.MENU_DATA.find(s => s.category === category);
    if(!section) return;
    const first = sources(section);
    first.forEach(src => { const img = retained.get(src); if(img) img.fetchPriority = 'high'; });
    queue = [...first.filter(src => !retained.has(src)), ...queue.filter(src => !first.includes(src))];
    pump();
  }
  queue = [...new Set(window.MENU_DATA.flatMap(sources))];
  requestAnimationFrame(() => prioritize(activeCategory));
  ['pointerover', 'pointerdown', 'focusin'].forEach(type => categoryTabs.addEventListener(type, event => {
    const tab = event.target.closest('[data-category]');
    if(tab) prioritize(tab.dataset.category);
  }, {passive:true}));
})();

// Restrict sheet dragging to its handle so scrolling items remains independent.
(() => {
  const handle = document.getElementById("cartDragHandle");
  const sheet = cartModal.querySelector(".sheet");
  if(!handle || !sheet) return;
  let gesture = null;
  let ignoreClick = false;
  handle.addEventListener("pointerdown", event => {
    if(event.button !== 0) return;
    gesture = {id:event.pointerId, y:event.clientY, dy:0};
    ignoreClick = false;
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", event => {
    if(!gesture || gesture.id !== event.pointerId) return;
    gesture.dy = event.clientY - gesture.y;
    if(Math.abs(gesture.dy)>5) ignoreClick = true;
    sheet.style.setProperty("--cart-drag-y", Math.max(-24,gesture.dy)+"px");
  });
  const finish = (event, cancelled = false) => {
    if(!gesture || gesture.id !== event.pointerId) return;
    const dy = gesture.dy;
    gesture = null;
    sheet.style.removeProperty("--cart-drag-y");
    if(!cancelled){
      if(dy>65) closeCart();
      else if(dy>24) sheet.classList.remove("cart-expanded");
      else if(dy < -24) sheet.classList.add("cart-expanded");
    }
  };
  handle.addEventListener("pointerup", event => finish(event));
  handle.addEventListener("pointercancel", event => finish(event,true));
  handle.addEventListener("lostpointercapture", event => finish(event,true));
  handle.addEventListener("click", () => {if(ignoreClick){ignoreClick=false;return;}closeCart();});
  handle.addEventListener("keydown", event => {
    if(event.key === "ArrowUp"){event.preventDefault();sheet.classList.add("cart-expanded");}
    if(event.key === "ArrowDown"){event.preventDefault();sheet.classList.remove("cart-expanded");}
  });
})();


// Follow header height changes (language, store hours and orientation)
// without allowing product scrolling to move the header or the card frame.
(() => {
  const stack = document.querySelector(".sticky-stack");
  if (!stack) return;
  const updateMenuPanelBounds = () => {
    const top = Math.ceil(stack.getBoundingClientRect().bottom) + 8;
    document.documentElement.style.setProperty("--menu-panel-top", `${top}px`);
  };
  updateMenuPanelBounds();
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(updateMenuPanelBounds);
    observer.observe(stack);
  }
  window.addEventListener("resize", updateMenuPanelBounds);
  window.visualViewport?.addEventListener("resize", updateMenuPanelBounds);
  document.fonts?.ready.then(updateMenuPanelBounds);
})();


/* Navigate categories only after an unambiguous horizontal gesture.
   Vertical gestures, multi-touch, controls, search and dialogs stay independent. */
(() => {
  let gesture = null;
  let suppressClickUntil = 0;
  const interactive = 'button:not(.product-open), a, input, textarea, select, [data-quick-delta]';
  function blocked() {
    return !activeCategory || !!searchTerm.trim() || !!document.querySelector('dialog[open]');
  }
  menuArea.addEventListener('touchstart', event => {
    gesture = null;
    if (event.touches.length !== 1 || blocked() || event.target.closest(interactive)) return;
    const touch = event.touches[0];
    // Leave browser edge-navigation gestures alone.
    if (touch.clientX < 24 || touch.clientX > window.innerWidth - 24) return;
    gesture = {x: touch.clientX, y: touch.clientY, time: performance.now(), axis: ''};
  }, {passive: true});
  menuArea.addEventListener('touchmove', event => {
    if (!gesture) return;
    if (event.touches.length !== 1) { gesture = null; return; }
    const dx = event.touches[0].clientX - gesture.x;
    const dy = event.touches[0].clientY - gesture.y;
    if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 12) {
      gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.5 ? 'horizontal' : 'vertical';
    }
    if (gesture.axis === 'vertical') { gesture = null; return; }
    if (gesture.axis === 'horizontal' && event.cancelable) event.preventDefault();
  }, {passive: false});
  menuArea.addEventListener('touchend', event => {
    const start = gesture;
    gesture = null;
    if (!start || blocked() || !event.changedTouches.length || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 55 || Math.abs(dx) <= Math.abs(dy) * 1.5 || performance.now() - start.time > 1000) return;
    const categories = categoryCovers.map(cover => cover.category)
      .filter(category => window.MENU_DATA.some(section => section.category === category));
    const index = categories.indexOf(activeCategory);
    if (index < 0 || categories.length < 2) return;
    const rtl = document.documentElement.dir !== 'ltr';
    const direction = (rtl ? dx > 0 : dx < 0) ? 1 : -1;
    suppressClickUntil = performance.now() + 500;
    selectCategory(categories[(index + direction + categories.length) % categories.length]);
  }, {passive: true});
  menuArea.addEventListener('touchcancel', () => { gesture = null; }, {passive: true});
  menuArea.addEventListener('click', event => {
    if (performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();

function setMenuLink(category, item = ''){
  const url = new URL(location.href);
  for(const [key, value] of [['category', category], ['item', item]]){
    if(value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if(url.href !== location.href) history.replaceState(history.state, '', url);
}

// All entry points, including search and product swipes, use the catalog opener.
const openCatalogProduct = openProduct;
openProduct = function(name, trigger){
  openCatalogProduct(name, trigger);
  const section = window.MENU_DATA.find(group => group.items.some(item => item.name === name));
  if(section && productDialog.open) setMenuLink(section.category, name);
};
productDialog.addEventListener('close', () => {
  if(!productDialog.open) setMenuLink(activeCategory);
});

function restoreMenuLink(){
  const params = new URLSearchParams(location.search);
  const section = window.MENU_DATA.find(group => group.category === params.get('category'));
  if(productDialog.open) productDialog.close();
  searchTerm = searchInput.value = '';
  activeCategory = section?.category || '';
  renderTabs();
  renderMenu();
  menuArea.scrollTop = 0;
  const item = section?.items.find(entry => entry.name === params.get('item'));
  if(item){
    const trigger = Array.from(menuArea.querySelectorAll('[data-product]'))
      .find(button => button.dataset.product === item.name);
    openProduct(item.name, trigger);
  } else {
    setMenuLink(activeCategory);
  }
}
if(new URLSearchParams(location.search).has('category') || new URLSearchParams(location.search).has('item')) restoreMenuLink();
window.addEventListener('popstate', restoreMenuLink);
