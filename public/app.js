(() => {
  'use strict';

  const I18N = {
    en: {
      navHome: 'Home',
      navRides: 'Rides',
      navProfile: 'Profile',
      heroEyebrow: 'FARIDABAD ↔ GREATER NOIDA · CALL / WHATSAPP',
      heroTitle1: 'Faridabad → Greater Noida',
      heroTitle2: 'All Colleges & Knowledge Park',
      heroSubtitle:
        'Riddhi Shiddhi Cab Service — Direct Express Cabs from Faridabad to Knowledge Park I, II, III, V, Sharda, Galgotias, NIET, GNIOT, Bennett, GL Bajaj, IILM, NIU & Delhi NCR.',
      metricRated: 'Cab Service',
      metricPickup: 'Avg Pickup ETA',
      metricHidden: 'Andaaz kiraya',
      step1Title: 'Book Your Cab',
      onTimeBadge: '₹ Andaaz kiraya — booking par confirm hoga',
      modeLocal: 'Local City',
      modeAirport: 'Airport',
      modeOutstation: 'Outstation',
      modeRental: 'Hourly Rental',
      labelPickup: 'PICKUP LOCATION',
      labelDrop: 'DROP DESTINATION',
      step2Title: 'Select Vehicle',
      step3Title: 'Passenger Details',
      schedNow: 'Now',
      schedLater: 'Date / Time',
      labelName: 'Passenger Full Name *',
      labelPhone: 'Mobile Number (WhatsApp / Call) *',
      labelPassengers: 'Passengers',
      labelPayment: 'Payment Method',
      applyBtn: 'Apply',
      labelNotes: 'Driver ke liye note (Optional)',
      estTotal: 'Andaaz kiraya',
      confirmCta: 'Book Now',
      liveMapTitle: 'Live Map — Touch Karo',
      needInstantCab: 'Call / WhatsApp par booking?',
      dispatchSub: 'Faridabad ↔ Greater Noida · Call / WhatsApp karo',
      ridesTitle: 'Meri purani booking',
      bookNowBtn: 'Book a Cab Now →',
      statusLabels: {
        pending: 'Driver ka intezaar hai', confirmed: 'Driver ne accept kar liya',
        driver_arriving: 'Driver En Route',
        arrived: 'Arrived at Pickup',
        in_progress: 'Ride in Progress',
        completed: 'Completed',
        cancelled: 'Cancelled'
      }
    },
    hi: {
      navHome: 'Home',
      navRides: 'Rides',
      navProfile: 'Profile',
      heroEyebrow: 'FARIDABAD ↔ GREATER NOIDA · CALL / WHATSAPP',
      heroTitle1: 'Faridabad se Greater Noida',
      heroTitle2: 'All Colleges & Knowledge Park',
      heroSubtitle:
        'Riddhi Shiddhi Cab Service — Faridabad se Knowledge Park I, II, III, V, Sharda, Galgotias, NIET, GNIOT, Bennett, GL Bajaj, IILM, NIU aur Delhi NCR ke liye direct express cab.',
      metricRated: 'Cab Service',
      metricPickup: 'Avg Pickup Samay',
      metricHidden: 'Chhupe Charges',
      step1Title: 'Cab Book Karein',
      onTimeBadge: '₹ Andaaz kiraya — booking par confirm hoga',
      modeLocal: 'Local City',
      modeAirport: 'Airport Cab',
      modeOutstation: 'Outstation',
      modeRental: 'Hourly Rental',
      labelPickup: 'Kahan SE PICKUP CHAHIYE',
      labelDrop: 'Kahan CHHODNA HAI (DROP)',
      popularRoutes: 'Mashhoor Routes:',
      step2Title: 'Apni Gaadi Chunein',
      step3Title: 'Sawari aur Payment Jankari',
      schedNow: 'Abhi Pickup',
      schedLater: 'Baad Mein Schedule',
      labelName: 'Sawari ka Poora Naam *',
      labelPhone: 'Mobile Number (WhatsApp / Call) *',
      labelPassengers: 'Sawariyan',
      labelPayment: 'Payment Tarika',
      applyBtn: 'Lagayein',
      labelNotes: 'Driver ke liye note / Flight No. (Optional)',
      estTotal: 'Kul Kiraya',
      confirmCta: 'Book Now',
      liveMapTitle: 'Live Cab aur Route Map',
      needInstantCab: 'Call / WhatsApp par booking?',
      dispatchSub: 'Faridabad ↔ Greater Noida · Call / WhatsApp karo',
      ridesTitle: 'Meri purani booking',
      bookNowBtn: 'Abhi Cab Book Karein →',
      statusLabels: {
        pending: 'Driver ka intezaar hai', confirmed: 'Booking Pakki Hui',
        driver_arriving: 'Driver Raaste Mein Hai',
        arrived: 'Driver Pickup Par Pahucha',
        in_progress: 'Safar Jaari Hai',
        completed: 'Safar Poora Hua',
        cancelled: 'Radd (Cancelled)'
      }
    }
  };

  const STAGES = ['pending', 'confirmed', 'driver_arriving', 'arrived', 'in_progress', 'completed'];
  const STAGE_LABELS = ['Confirmed', 'Driver En Route', 'Arrived', 'On Trip', 'Completed'];

  const state = {
    lang: 'en',
    view: 'home',
    config: null,
    bookings: [],
    stats: null,
    tripType: 'local',
    tripSubType: 'oneway',
    rentalPackage: '8hr_80km',
    scheduleType: 'now',
    paymentMethod: 'cash',
    passengers: 2,
    promoCode: '',
    selectedVehicleId: 'ertiga',
    estimates: [],
    route: {
      distanceKm: 21.4,
      durationMin: 38,
      pickupLoc: null,
      dropLoc: null
    },
    activeTrackingBookingId: null,
    trackingTimer: null,
    ridesFilter: 'all',
    ratingBookingId: null,
    ratingStars: 5,
    receiptBookingId: null
  };

  // --- Helpers ---
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInr(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function formatDuration(mins) {
    const m = Math.max(1, Math.round(mins));
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem ? `${h} hr ${rem} min` : `${h} hr`;
  }

  function formatDateShort(iso) {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  }

  function showToast(msg, type = 'info') {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  async function api(path, options = {}) {
    const { headers, ...rest } = options;
    const res = await fetch(path, {
      ...rest,
      headers: { 'Content-Type': 'application/json', ...(headers || {}) }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function statusLabel(status) {
    const labels = I18N[state.lang]?.statusLabels || I18N.en.statusLabels;
    return labels[status] || status;
  }

  // --- Language Switch ---
  function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && I18N[state.lang][key]) {
        el.textContent = I18N[state.lang][key];
      }
    });
    document.querySelectorAll('#langToggleBtn .lang-pill').forEach((el) => {
      el.classList.toggle('active', el.dataset.lang === state.lang);
    });
    renderLiveTracking();
    renderMyRides();
  }


  // --- Profile & this-phone booking history (localStorage only; never other customers) ---
  function loadProfile() {
    try { return JSON.parse(localStorage.getItem('rsProfile') || '{}'); } catch { return {}; }
  }
  function saveProfile(name, phone) {
    localStorage.setItem('rsProfile', JSON.stringify({ name: name || '', phone: phone || '' }));
  }
  function loadLocalBookings() {
    try { const a = JSON.parse(localStorage.getItem('rsMyBookings') || '[]'); return Array.isArray(a) ? a : []; } catch { return []; }
  }
  function customerTokenFor(id) {
    const local = loadLocalBookings().find((x) => x.id === id);
    const inState = state.bookings.find((x) => x.id === id);
    return local?.customerToken || inState?.customerToken || '';
  }
  function tokenHeaders(id) {
    const tok = customerTokenFor(id);
    return tok ? { 'x-customer-token': tok } : {};
  }
  function paymentLabel(m) { return m === 'upi' ? 'UPI driver ko' : 'Cash'; }
  function rememberBooking(b, token) {
    if (!b || !b.id) return;
    const old = loadLocalBookings().find((x) => x.id === b.id);
    const entry = {
      id: b.id, pickup: b.pickup, drop: b.drop, vehicleName: b.vehicleName,
      vehicleId: b.vehicleId, tripType: b.tripType, tripSubType: b.tripSubType,
      distanceKm: b.distanceKm, durationMin: b.durationMin, scheduledTime: b.scheduledTime, createdAt: b.createdAt,
      status: b.status, otp: b.otp, customerName: b.customerName, customerPhone: b.customerPhone,
      paymentMethod: b.paymentMethod === 'upi' ? 'upi' : 'cash',
      rating: b.rating, feedback: b.feedback,
      customerToken: token || b.customerToken || old?.customerToken || '',
      fare: { total: b.fare?.total },
      driver: { name: b.driver?.name || '', phone: b.driver?.phone || '', vehicleModel: b.driver?.vehicleModel || '', plate: b.driver?.plate || b.driver?.carNumber || '' }
    };
    const list = loadLocalBookings().filter((x) => x.id !== b.id);
    list.unshift(entry);
    localStorage.setItem('rsMyBookings', JSON.stringify(list.slice(0, 50)));
    localStorage.setItem('lastBookingId', b.id);
  }

  // --- Customer notifications (v18): permission + poll own booking + banner/sound/vibrate ---
  const NOTIFY_MSGS = {
    confirmed: (b) => ['✅ Driver ne booking accept kar li!', `${b.driver?.name || 'Driver'} aa raha hai. OTP ${b.otp || ''} driver ko batana hai.`],
    driver_arriving: (b) => ['🚖 Driver raaste mein hai', `${b.driver?.name || 'Driver'} pickup ki taraf aa raha hai. Taiyaar raho.`],
    arrived: (b) => ['📍 Driver pickup par pahunch gaya', `${b.driver?.name || 'Driver'} bahar intezaar kar raha hai. OTP ${b.otp || ''} batao.`],
    in_progress: () => ['▶️ Ride shuru ho gayi', 'Safar shuru! Driver ki live location app mein dekh sakte ho.'],
    completed: (b) => ['🏁 Ride poori ho gayi', `Dhanyavaad! Kiraya ${formatInr(b.fare?.total || 0)} hai.`],
    cancelled: () => ['❌ Booking cancel ho gayi', 'Driver ne booking nahi li. Dobara book karo ya call karo: +91 9810248288']
  };
  let custAudioCtx = null;
  function unlockCustAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!custAudioCtx) custAudioCtx = new AC();
      if (custAudioCtx.state === 'suspended') custAudioCtx.resume();
    } catch (e) {}
  }
  // Accept voice (v20): ghanti + ladki voice "Booking accept ho gayi hai, driver aa raha hai"
  let custAcceptAudio = null;
  function getCustAcceptAudio() {
    if (!custAcceptAudio) {
      custAcceptAudio = new Audio('/assets/customer-accept.mp3');
      custAcceptAudio.preload = 'auto';
    }
    return custAcceptAudio;
  }
  function unlockCustAcceptAudio() {
    try {
      const a = getCustAcceptAudio();
      a.muted = true;
      const p = a.play();
      if (p && p.then) p.then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; });
      else { a.pause(); a.currentTime = 0; a.muted = false; }
    } catch (e) {}
  }
  function playCustAcceptVoice() {
    try {
      const a = getCustAcceptAudio();
      a.muted = false;
      a.currentTime = 0;
      const p = a.play();
      if (p && p.catch) p.catch(() => playCustDing(false));
    } catch (e) { playCustDing(false); }
  }
  document.addEventListener('pointerdown', unlockCustAudio);
  document.addEventListener('pointerdown', unlockCustAcceptAudio, { once: true });
  function playCustDing(bad) {
    try {
      unlockCustAudio();
      if (!custAudioCtx) return;
      const notes = bad ? [392, 311] : [880, 1175, 1568];
      notes.forEach((freq, i) => {
        const o = custAudioCtx.createOscillator();
        const g = custAudioCtx.createGain();
        o.type = 'sine'; o.frequency.value = freq;
        const t0 = custAudioCtx.currentTime + i * 0.18;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
        o.connect(g); g.connect(custAudioCtx.destination);
        o.start(t0); o.stop(t0 + 0.5);
      });
    } catch (e) {}
  }
  function notifySeenMap() {
    try { return JSON.parse(localStorage.getItem('rsNotifySeen') || '{}'); } catch { return {}; }
  }
  function setNotifySeen(id, status) {
    const m = notifySeenMap(); m[id] = status;
    const keys = Object.keys(m);
    if (keys.length > 50) keys.slice(0, keys.length - 50).forEach((k) => delete m[k]);
    try { localStorage.setItem('rsNotifySeen', JSON.stringify(m)); } catch (e) {}
  }
  let custBannerTimer = null;
  function showCustBanner(title, body, bad) {
    const el = $('custNotifyBanner');
    if (!el) return;
    $('custNotifyTitle').textContent = title;
    $('custNotifyBody').textContent = body;
    el.classList.toggle('bad', !!bad);
    el.hidden = false;
    clearTimeout(custBannerTimer);
    custBannerTimer = setTimeout(() => { el.hidden = true; }, 15000);
  }
  async function fireCustomerNotification(booking) {
    const maker = NOTIFY_MSGS[booking.status];
    if (!maker) return;
    const [title, body] = maker(booking);
    const bad = booking.status === 'cancelled';
    showCustBanner(title, body, bad);
    // Accept par ghanti+voice wali mp3 (usme ghanti pehle se hai), baaki status par sirf ghanti
    if (booking.status === 'confirmed') playCustAcceptVoice();
    else playCustDing(bad);
    try { if (navigator.vibrate) navigator.vibrate(bad ? [400, 150, 400] : [300, 120, 300, 120, 500]); } catch (e) {}
    if ('Notification' in window && Notification.permission === 'granted') {
      const opts = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: `rs-${booking.id}-${booking.status}`, renotify: true, vibrate: [300, 120, 300], data: { url: '/' } };
      try {
        const reg = ('serviceWorker' in navigator) ? await navigator.serviceWorker.getRegistration() : null;
        if (reg && reg.showNotification) await reg.showNotification(title, opts);
        else new Notification(title, opts);
      } catch (e) { try { new Notification(title, opts); } catch (e2) {} }
    }
  }
  function refreshNotifyButtons() {
    const supported = 'Notification' in window;
    const perm = supported ? Notification.permission : 'unsupported';
    const dismissed = (() => { try { return localStorage.getItem('rsNotifyDismissed') === '1'; } catch { return false; } })();
    const home = $('homeNotifyBanner');
    if (home) home.hidden = !supported || perm === 'granted' || dismissed;
    if ($('homeNotifySub') && perm === 'denied') $('homeNotifySub').textContent = 'Notification band hai. Phone ki Settings mein is app ki notification chalu karo.';
    const pb = $('profileNotifyBtn');
    if (pb) {
      if (!supported) { pb.textContent = '🔔 Is phone mein notification nahi chalegi'; pb.disabled = true; }
      else if (perm === 'granted') { pb.textContent = '✅ Booking Notification Chalu Hai'; pb.classList.add('on'); }
      else if (perm === 'denied') { pb.textContent = '🔔 Notification Band Hai — Settings Se Chalu Karo'; pb.classList.remove('on'); }
      else { pb.textContent = '🔔 Booking Notification Chalu Karo'; pb.classList.remove('on'); }
    }
  }
  async function requestCustomerNotification() {
    unlockCustAudio();
    if (!('Notification' in window)) { showToast('Is phone mein notification nahi chalegi.', 'error'); return; }
    if (Notification.permission === 'granted') {
      showToast('Notification pehle se chalu hai ✅', 'success');
      playCustDing(false);
      refreshNotifyButtons();
      return;
    }
    if (Notification.permission === 'denied') {
      showToast('Notification band hai. Phone ki Settings mein jaakar is app ki notification chalu karo.', 'error');
      refreshNotifyButtons();
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      try { localStorage.removeItem('rsNotifyDismissed'); } catch (e) {}
      if (perm === 'granted') {
        showToast('Notification chalu ho gaya ✅ Driver accept karega to khabar milegi.', 'success');
        playCustDing(false);
        try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) {}
      } else {
        showToast('Notification chalu nahi hua. Booking ki khabar app ke andar dikhegi.', 'info');
      }
    } catch (e) {
      showToast('Notification chalu nahi ho paya.', 'error');
    }
    refreshNotifyButtons();
  }
  let custPollBusy = false;
  async function pollCustomerBookings() {
    if (custPollBusy) return;
    const seen = notifySeenMap();
    const mine = loadLocalBookings().filter((b) => b && b.id &&
      (!['completed', 'cancelled'].includes(b.status) || (seen[b.id] && seen[b.id] !== b.status) || (!seen[b.id] && ['completed', 'cancelled'].includes(b.status) && b.id === localStorage.getItem('lastBookingId')))).slice(0, 3);
    if (!mine.length) return;
    custPollBusy = true;
    try {
      for (const local of mine) {
        try {
          const data = await api(`/api/bookings/${encodeURIComponent(local.id)}`, { headers: tokenHeaders(local.id) });
          const fresh = data.booking;
          if (!fresh || !fresh.status) continue;
          const prev = seen[fresh.id] || local.status || 'pending';
          if (fresh.status !== prev) {
            setNotifySeen(fresh.id, fresh.status);
            if (local.customerToken && !fresh.customerToken) fresh.customerToken = local.customerToken;
            rememberBooking(fresh);
            const idx = state.bookings.findIndex((x) => x.id === fresh.id);
            if (idx >= 0) state.bookings[idx] = fresh; else state.bookings.unshift(fresh);
            state.activeTrackingBookingId = fresh.id;
            renderLiveTracking(); renderMyRides(); updateBadges();
            if (NOTIFY_MSGS[fresh.status]) await fireCustomerNotification(fresh);
          } else if (!seen[fresh.id]) {
            setNotifySeen(fresh.id, fresh.status);
          }
        } catch (e) { /* booking server par nahi mili to chup raho */ }
      }
    } finally { custPollBusy = false; }
  }
  function startCustomerNotifications() {
    refreshNotifyButtons();
    $('homeNotifyBtn')?.addEventListener('click', requestCustomerNotification);
    $('profileNotifyBtn')?.addEventListener('click', requestCustomerNotification);
    $('homeNotifyClose')?.addEventListener('click', () => {
      try { localStorage.setItem('rsNotifyDismissed', '1'); } catch (e) {}
      refreshNotifyButtons();
    });
    $('custNotifyClose')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if ($('custNotifyBanner')) $('custNotifyBanner').hidden = true;
    });
    $('custNotifyBanner')?.addEventListener('click', () => {
      if ($('custNotifyBanner')) $('custNotifyBanner').hidden = true;
      switchView('rides');
    });
    pollCustomerBookings();
    setInterval(pollCustomerBookings, 8000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pollCustomerBookings(); });
  }

  function prefillFromProfile() {
    const pr = loadProfile();
    if (pr.name && !$('customerName').value) $('customerName').value = pr.name;
    if (pr.phone && !$('customerPhone').value) $('customerPhone').value = String(pr.phone).replace(/\D/g, '').slice(-10);
  }
  function showProfileSaved(pr) {
    if ($('profileSavedName')) $('profileSavedName').textContent = pr.name || '';
    if ($('profileSavedPhone')) $('profileSavedPhone').textContent = pr.phone ? `+91 ${String(pr.phone).replace(/\D/g, '').slice(-10)}` : '';
    if ($('profileSavedView')) $('profileSavedView').hidden = false;
    if ($('profileFormWrap')) $('profileFormWrap').hidden = true;
  }
  function showProfileForm() {
    if ($('profileSavedView')) $('profileSavedView').hidden = true;
    if ($('profileFormWrap')) $('profileFormWrap').hidden = false;
  }
  function renderProfile() {
    const pr = loadProfile();
    const phone = String(pr.phone || '').replace(/\D/g, '').slice(-10);
    if ($('profileName')) $('profileName').value = pr.name || '';
    if ($('profilePhone')) $('profilePhone').value = phone;
    // Saved profile hai to form nahi, saved view dikhao (save ke baad bhi aisa hi na lage)
    if (pr.name && phone.length === 10) showProfileSaved({ name: pr.name, phone });
    else showProfileForm();
    renderMyRides();
  }

  // --- View Navigation ---
  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll('.view-section').forEach((sec) => {
      const match = sec.id === `view-${viewName}`;
      sec.hidden = !match;
      sec.classList.toggle('active', match);
    });
    document.querySelectorAll('.nav-tab, .mob-nav-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    if (viewName === 'profile') renderProfile();
    if (viewName === 'rides') prefillFromProfile();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- WhatsApp Link Builder ---
  function buildWhatsAppUrl(text) {
    const phone = state.config?.brand?.whatsappRaw || '918860518404';
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function buildQuoteWhatsAppText() {
    const pickup = $('pickupInput').value.trim() || 'Not specified';
    const drop = $('dropInput').value.trim() || 'Not specified';
    const est = state.estimates.find((e) => e.vehicleId === state.selectedVehicleId) || state.estimates[0];
    return [
      `Hello ${state.config?.brand?.name || 'Riddhi Shiddhi Cab Service'},`,
      `I would like to book a cab (Faridabad to Greater Noida):`,
      `• Trip Type: ${state.tripType.toUpperCase()}${state.tripType === 'outstation' ? ` (${state.tripSubType})` : ''}`,
      `• Pickup: ${pickup}`,
      `• Drop: ${drop}`,
      `• Distance: ~${state.route.distanceKm} km (${formatDuration(state.route.durationMin)})`,
      est ? `• Preferred Cab: ${est.vehicleName} (Andaaz kiraya ${formatInr(est.total)} — booking par confirm hoga)` : '',
      `Please confirm availability.`
    ]
      .filter(Boolean)
      .join('\n');
  }

  function buildBookingWhatsAppText(b) {
    return [
      `🚖 *${state.config?.brand?.name || 'Riddhi Shiddhi Cab Service'}*`,
      `*Faridabad ↔ Greater Noida — Booking*`,
      ``,
      `🆔 Booking ID: *${b.id}*`,
      `🔐 Ride Start OTP: *${b.otp}*`,
      `📍 Pickup: ${b.pickup}`,
      `🏁 Drop: ${b.drop}`,
      `🚘 Vehicle: ${b.vehicleName || ''}${b.driver?.vehicleModel ? ` (${b.driver.vehicleModel})` : ''}${b.driver?.plate ? ` · ${b.driver.plate}` : ''}`,
      b.driver?.name ? `👨‍✈️ Driver: ${b.driver.name}${b.driver?.phone ? ` (${b.driver.phone})` : ''}` : '',
      `👤 Passenger: ${b.customerName} (${b.customerPhone})`,
      `🕒 Schedule: ${b.scheduledTime || 'Pick Up Now'}`,
      `💳 Payment: ${paymentLabel(b.paymentMethod)} · Andaaz kiraya: *${formatInr(b.fare?.total)}* (booking par confirm hoga)`,
      b.notes ? `📝 Note: ${b.notes}` : '',
      ``,
      `Call: +91 9810248288 | WhatsApp: +91 8860518404`
    ]
      .filter(Boolean)
      .join('\n');
  }

  // --- Contextual Mode Bar ---
  function renderContextualBar() {
    const bar = $('contextualBar');
    if (state.tripType === 'local') {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;

    if (state.tripType === 'airport') {
      bar.innerHTML = `
        <span class="ctx-label">Quick Airport / Station:</span>
        <button type="button" class="ctx-chip" data-airport="IGI Airport Terminal 3">IGI Terminal 3</button>
        <button type="button" class="ctx-chip" data-airport="IGI Airport Terminal 1">IGI Terminal 1</button>
        <button type="button" class="ctx-chip" data-airport="New Delhi Railway Station">New Delhi Rly Stn</button>
      `;
      bar.querySelectorAll('[data-airport]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.airport;
          if (/airport/i.test($('pickupInput').value) || !/airport|railway/i.test($('dropInput').value)) {
            $('dropInput').value = target;
          } else {
            $('pickupInput').value = target;
          }
          triggerEstimate();
        });
      });
    } else if (state.tripType === 'outstation') {
      bar.innerHTML = `
        <span class="ctx-label">Outstation Plan:</span>
        <button type="button" class="ctx-chip ${state.tripSubType === 'oneway' ? 'active' : ''}" data-sub="oneway">One-Way Drop (Pay 1 Side)</button>
        <button type="button" class="ctx-chip ${state.tripSubType === 'roundtrip' ? 'active' : ''}" data-sub="roundtrip">Round Trip (Min 250 km/day)</button>
      `;
      bar.querySelectorAll('[data-sub]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tripSubType = btn.dataset.sub;
          renderContextualBar();
          triggerEstimate();
        });
      });
    } else if (state.tripType === 'rental') {
      bar.innerHTML = `
        <span class="ctx-label">Rental Package:</span>
        <button type="button" class="ctx-chip ${state.rentalPackage === '4hr_40km' ? 'active' : ''}" data-pkg="4hr_40km">4 hr · 40 km</button>
        <button type="button" class="ctx-chip ${state.rentalPackage === '8hr_80km' ? 'active' : ''}" data-pkg="8hr_80km">8 hr · 80 km</button>
        <button type="button" class="ctx-chip ${state.rentalPackage === '12hr_120km' ? 'active' : ''}" data-pkg="12hr_120km">12 hr · 120 km</button>
      `;
      bar.querySelectorAll('[data-pkg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.rentalPackage = btn.dataset.pkg;
          renderContextualBar();
          triggerEstimate();
        });
      });
    }
  }

  // --- Autocomplete ---
  function setupAutocomplete(inputId, menuId) {
    const input = $(inputId);
    const menu = $(menuId);
    let debounceId = null;

    function renderList(filterText) {
      const q = (filterText || '').trim().toLowerCase();
      const locs = state.config?.locations || [];
      const matches = q
        ? locs.filter(
            (l) =>
              l.name.toLowerCase().includes(q) ||
              l.area.toLowerCase().includes(q) ||
              l.category.toLowerCase().includes(q)
          )
        : locs.slice(0, 8);

      if (matches.length === 0) {
        menu.innerHTML = `
          <div class="autocomplete-item">
            <div class="ac-main">
              <span class="ac-name">Use "${escapeHtml(filterText)}"</span>
              <span class="ac-area">Custom address</span>
            </div>
            <span class="ac-cat">Custom</span>
          </div>
        `;
      } else {
        menu.innerHTML = matches
          .map(
            (l) => `
          <button type="button" class="autocomplete-item" data-loc-name="${escapeHtml(l.name)}">
            <div class="ac-main">
              <span class="ac-name">${escapeHtml(l.name)}</span>
              <span class="ac-area">${escapeHtml(l.area)}</span>
            </div>
            <span class="ac-cat">${escapeHtml(l.category)}</span>
          </button>
        `
          )
          .join('');
      }

      menu.hidden = false;
      menu.querySelectorAll('.autocomplete-item').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const val = btn.dataset.locName || filterText;
          input.value = val;
          menu.hidden = true;
          triggerEstimate();
        });
      });
    }

    input.addEventListener('focus', () => renderList(input.value));
    input.addEventListener('input', () => {
      renderList(input.value);
      clearTimeout(debounceId);
      debounceId = setTimeout(() => triggerEstimate(), 260);
      const q = input.value.trim();
      if (q.length >= 3) {
        clearTimeout(input._mapT);
        input._mapT = setTimeout(async () => {
          try {
            const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&q=${encodeURIComponent(q)}`);
            const places = await r.json();
            if (!places.length || input.value.trim() !== q) return;
            menu.innerHTML = places.map((p) => {
              const name = p.display_name.split(',').slice(0, 3).join(',');
              return `<button type="button" class="autocomplete-item" data-loc-name="${escapeHtml(name)}"><div class="ac-main"><span class="ac-name">${escapeHtml(name)}</span><span class="ac-area">Map se</span></div><span class="ac-cat">India</span></button>`;
            }).join('');
            menu.hidden = false;
            menu.querySelectorAll('.autocomplete-item').forEach((btn) => {
              btn.addEventListener('mousedown', (e) => { e.preventDefault(); input.value = btn.dataset.locName; menu.hidden = true; triggerEstimate(); });
            });
          } catch (e) {}
        }, 600);
      }
    });
    input.addEventListener('blur', () => {
      setTimeout(() => {
        menu.hidden = true;
      }, 160);
    });
  }

  // --- Live Estimate & Fleet Rendering ---
  let estimateDebounce = null;
  function triggerEstimate() {
    clearTimeout(estimateDebounce);
    estimateDebounce = setTimeout(fetchEstimate, 120);
  }

  async function fetchEstimate() {
    const pickup = $('pickupInput').value.trim();
    const drop = $('dropInput').value.trim();
    const scheduledTime =
      state.scheduleType === 'scheduled' ? `${$('schedDate').value}T${$('schedTime').value}` : '';

    try {
      const data = await api('/api/estimate', {
        method: 'POST',
        body: JSON.stringify({
          pickup,
          drop,
          tripType: state.tripType,
          tripSubType: state.tripSubType,
          rentalPackage: state.rentalPackage,
          scheduledTime,
          promoCode: ''
        })
      });
      state.estimates = data.estimates || [];
      state.route = data.route || state.route;
      renderFleet();
      renderFareBreakdown();
      renderRouteSummaryAndMap();
      updateCheckoutSummary();
    } catch (err) {
      console.error(err);
    }
  }

  function renderFleet() {
    const container = $('fleetList');
    $('metaDistance').textContent = `${state.route.distanceKm} km`;
    $('metaDuration').textContent = formatDuration(state.route.durationMin);

    container.innerHTML = state.estimates
      .map((est) => {
        const isSelected = est.vehicleId === state.selectedVehicleId;
        return `
          <button
            type="button"
            class="fleet-card ${isSelected ? 'selected' : ''} ${est.featured ? 'featured-card' : ''}"
            data-vehicle="${est.vehicleId}"
          >
            <div class="fleet-thumb">
              <img src="${escapeHtml(est.image)}" alt="${escapeHtml(est.vehicleName)}" loading="lazy" />
            </div>
            <div class="fleet-info-row">
              <div>
                <div class="fleet-title">${escapeHtml(est.vehicleName)}</div>
                <div class="fleet-models">${escapeHtml(est.models)}</div>
              </div>
              <div class="fleet-price">${formatInr(est.total)}</div>
            </div>
            <div class="fleet-specs">
              <span>👤 ${est.seats} Seats</span>
              <span>❄️ AC</span>
              <span>🧳 ${est.luggage} Bags</span>
            </div>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.fleet-card').forEach((card) => {
      card.addEventListener('click', () => {
        state.selectedVehicleId = card.dataset.vehicle;
        const chosen = state.estimates.find((e) => e.vehicleId === state.selectedVehicleId);
        if (chosen && state.passengers > chosen.seats) {
          state.passengers = chosen.seats;
          $('passengerCountDisplay').textContent = String(state.passengers);
        }
        renderFleet();
        renderFareBreakdown();
        updateCheckoutSummary();
      });
    });
  }

  function renderFareBreakdown() {
    const box = $('fareBreakdownBox');
    const est = state.estimates.find((e) => e.vehicleId === state.selectedVehicleId) || state.estimates[0];
    if (!est) return;
    const b = est.breakdown;

    const rows = [];
    rows.push({ label: `Base Fare (${est.vehicleName})`, val: formatInr(b.baseFare) });
    if (b.distanceFare > 0) {
      rows.push({ label: `Distance Fare (${state.route.distanceKm} km)`, val: formatInr(b.distanceFare) });
    }
    if (b.airportFee > 0) {
      rows.push({ label: 'Airport Entry & Fastag Allowance', val: formatInr(b.airportFee) });
    }
    if (b.driverAllowance > 0) {
      rows.push({ label: 'Outstation Driver Allowance', val: formatInr(b.driverAllowance) });
    }
    if (b.nightCharge > 0) {
      rows.push({ label: 'Night Express Allowance (11 PM – 5 AM)', val: formatInr(b.nightCharge) });
    }
    const perSeat = state.passengers >= 2 ? Math.round(est.total / state.passengers) : null;

    box.innerHTML = `
      <div class="fb-title">Andaaz kiraya — booking par confirm hoga · ${escapeHtml(est.vehicleName)}</div>
      ${rows
        .map(
          (r) => `
        <div class="fb-row ${r.cls || ''}">
          <span>${escapeHtml(r.label)}</span>
          <span class="tabular">${escapeHtml(r.val)}</span>
        </div>
      `
        )
        .join('')}
      <div class="fb-row total">
        <span>Andaaz total</span>
        <strong class="tabular">${formatInr(est.total)}</strong>
      </div>
      ${
        perSeat
          ? `<div class="fb-row" style="color:#34d399;font-size:0.8rem;margin-top:4px;">
              <span>🎓 Group of ${state.passengers} passengers share</span>
              <strong class="tabular">~${formatInr(perSeat)} / seat</strong>
            </div>`
          : ''
      }
    `;
  }

  function updateCheckoutSummary() {
    const est = state.estimates.find((e) => e.vehicleId === state.selectedVehicleId) || state.estimates[0];
    if (!est) return;
    $('checkoutTotalAmount').textContent = formatInr(est.total);
    $('checkoutTotalNote').textContent = `Andaaz kiraya — booking par confirm hoga · ${paymentLabel(state.paymentMethod)}`;
  }

  // --- Interactive SVG Map ---
  function buildRouteCurve(a, b) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const bend = Math.min(48, Math.hypot(dx, dy) * 0.18);
    const cx = mx - dy * 0.12;
    const cy = my + (dx >= 0 ? -bend : bend);
    return `M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`;
  }

  function renderRouteSummaryAndMap() {
    const pName = $('pickupInput').value.trim() || 'Select pickup';
    const dName = $('dropInput').value.trim() || 'Select destination';
    $('summaryPickupText').textContent = pName;
    $('summaryDropText').textContent = dName;
    $('mapDistVal').textContent = `${state.route.distanceKm} km`;
    $('mapEtaVal').textContent = formatDuration(state.route.durationMin);

    const pLoc = state.route.pickupLoc || { x: 295, y: 185 };
    const dLoc = state.route.dropLoc || { x: 130, y: 255 };
    const curve = buildRouteCurve(pLoc, dLoc);

    $('mapRouteGlow').setAttribute('d', curve);
    $('mapRouteLine').setAttribute('d', curve);

    $('mapActivePins').innerHTML = `
      <!-- Pickup Pulsing Pin -->
      <g transform="translate(${pLoc.x}, ${pLoc.y})">
        <circle r="15" fill="rgba(16, 185, 129, 0.22)" />
        <circle r="7" fill="#10B981" stroke="#FFFFFF" stroke-width="2.2" />
      </g>
      <!-- Drop Pin -->
      <g transform="translate(${dLoc.x}, ${dLoc.y})">
        <circle r="16" fill="rgba(255, 107, 0, 0.24)" />
        <path d="M 0 -14 C -7 -14 -11 -9 -11 -3 C -11 5 0 13 0 13 C 0 13 11 5 11 -3 C 11 -9 7 -14 0 -14 Z" fill="#FF6B00" stroke="#FFFFFF" stroke-width="1.8" />
        <circle cx="0" cy="-4" r="3.4" fill="#FFFFFF" />
      </g>
    `;

    // Render live tracking marker if active booking exists
    const activeBooking = state.bookings.find((b) => b.id === state.activeTrackingBookingId);
    if (activeBooking && !['completed', 'cancelled'].includes(activeBooking.status)) {
      renderTrackingCabOnPath(curve, 0.28);
    } else {
      $('mapLiveTracker').innerHTML = '';
    }
  }

  function renderTrackingCabOnPath(curveD, fraction) {
    const pathEl = $('mapRouteLine');
    if (!pathEl || !curveD) return;
    pathEl.setAttribute('d', curveD);
    const totalLen = pathEl.getTotalLength ? pathEl.getTotalLength() : 0;
    if (!totalLen) return;
    const pt = pathEl.getPointAtLength(totalLen * Math.max(0.05, Math.min(0.95, fraction)));
    $('mapLiveTracker').innerHTML = `
      <g transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})">
        <circle r="18" fill="rgba(250, 204, 21, 0.25)" />
        <rect x="-13" y="-7" width="26" height="14" rx="4.5" fill="#FFFFFF" stroke="#FF6B00" stroke-width="2" />
        <rect x="-6" y="-10.5" width="12" height="4" rx="1.5" fill="#FACC15" />
        <text x="0" y="3" text-anchor="middle" font-size="6.5" font-weight="900" fill="#0B162C">TAXI</text>
      </g>
    `;
  }

  function startTrackingCabAnimation(booking) {
    clearInterval(state.trackingTimer);
    if (!booking || ['completed', 'cancelled'].includes(booking.status)) {
      $('mapLiveTracker').innerHTML = '';
      return;
    }
    let progress =
      booking.status === 'confirmed'
        ? 0.12
        : booking.status === 'driver_arriving'
          ? 0.35
          : booking.status === 'arrived'
            ? 0.05
            : 0.62;

    state.trackingTimer = setInterval(() => {
      const pathEl = $('mapRouteLine');
      if (!pathEl) return;
      const curveD = pathEl.getAttribute('d');
      if (!curveD) return;
      progress += booking.status === 'in_progress' ? 0.015 : 0.01;
      if (progress > 0.92) progress = booking.status === 'in_progress' ? 0.15 : 0.88;
      renderTrackingCabOnPath(curveD, progress);
    }, 700);
  }

  // --- Live Tracking Panel ---
  function renderLiveTracking() {
    const panel = $('liveTrackingPanel');
    const workspace = $('bookingWorkspace');
    const booking = state.bookings.find((b) => b.id === state.activeTrackingBookingId);

    if (!booking) {
      panel.hidden = true;
      workspace.hidden = false;
      clearInterval(state.trackingTimer);
      return;
    }

    panel.hidden = false;
    workspace.hidden = true;

    localStorage.setItem('lastBookingId',booking.id); const stageIdx = STAGES.indexOf(booking.status);
    const isCancelled = booking.status === 'cancelled';
    const initials = (booking.driver?.name || 'RS')
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const nextStatus =
      !isCancelled && stageIdx >= 0 && stageIdx < STAGES.length - 1 ? STAGES[stageIdx + 1] : null;

    panel.innerHTML = `
      <div class="lt-top">
        <div>
          <div class="lt-badge-group">
            <span class="status-pill status-${booking.status}">
              <span class="live-dot"></span>
              ${escapeHtml(statusLabel(booking.status))}
            </span>
            <strong class="tabular" style="color:var(--gold);font-size:1rem;">Booking #${escapeHtml(booking.id)}</strong>
          </div>
          <h2 style="margin:8px 0 2px;font-size:1.3rem;">
            ${isCancelled ? 'This ride was cancelled' : booking.status === 'completed' ? 'Trip Completed — Thank you for riding with Riddhi Shiddhi!' : booking.status === 'pending' ? 'Booking mil gayi — driver ka intezaar hai' : `${escapeHtml(booking.driver?.name || 'Driver')} aa raha hai`}
          </h2>
          <p style="margin:0;color:var(--text-secondary);font-size:0.88rem;">
            ${escapeHtml(booking.pickup)} → ${escapeHtml(booking.drop)} · ${booking.distanceKm} km · ${formatDuration(booking.durationMin)}
          </p>
        </div>
        <div class="lt-otp-box">
          <div>
            <small>Ride Start OTP</small>
            <div class="lt-otp-digits">${escapeHtml(booking.otp)}</div>
          </div>
        </div>
      </div>

      ${
        !isCancelled
          ? `
        <div class="lt-stepper">
          ${STAGES.map((st, idx) => {
            const cls = idx < stageIdx ? 'done' : idx === stageIdx ? 'current' : '';
            return `
              <div class="lt-step ${cls}">
                <div class="lt-step-bar"></div>
                <span>${STAGE_LABELS[idx]}</span>
              </div>
            `;
          }).join('')}
        </div>
      `
          : ''
      }

      <div class="lt-grid">
        <div class="lt-driver-box">
          <div class="lt-driver-head">
            <div class="driver-avatar">${initials}</div>
            <div>
              <strong style="font-size:1.02rem;">${escapeHtml(booking.driver?.name || 'Riddhi Shiddhi Driver')}</strong>
              <div style="font-size:0.8rem;color:var(--text-secondary);">Faridabad ↔ Greater Noida</div>
              ${booking.driver?.plate ? `<span class="driver-plate tabular">${escapeHtml(booking.driver.plate)}</span>` : '<span style="font-size:0.8rem;color:var(--text-secondary);">Gaadi number booking par confirm hoga</span>'}
            </div>
          </div>
          <div style="font-size:0.84rem;color:var(--text-secondary);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <span>🚘 <strong>${escapeHtml(booking.vehicleName)}</strong> (${escapeHtml(booking.driver?.vehicleModel || '')})</span>
            ${booking.driver?.phone ? `<span>📞 ${escapeHtml(booking.driver.phone)}</span>` : ''}
          </div>
        </div>

        <div class="lt-trip-box">
          <div class="fb-row"><span>Passenger</span><strong>${escapeHtml(booking.customerName)} (${escapeHtml(booking.customerPhone)})</strong></div>
          <div class="fb-row"><span>Schedule</span><strong>${escapeHtml(booking.scheduledTime || 'Pick Up Now')}</strong></div>
          <div class="fb-row"><span>Payment</span><strong>${paymentLabel(booking.paymentMethod)}</strong></div>
          <div class="fb-row total"><span>Andaaz kiraya</span><strong class="tabular">${formatInr(booking.fare?.total)}</strong></div><div class="fare-note">Andaaz kiraya — booking par confirm hoga</div>
        </div>
      </div>

      <div class="lt-actions">
        <a class="btn-wa-solid" href="${buildWhatsAppUrl(buildBookingWhatsAppText(booking))}" target="_blank" rel="noopener noreferrer">
          WhatsApp par bhejo — Send dabana hoga
        </a>
        <a class="btn-primary" href="tel:+919810248288">
          Call Cab Service (+91 9810248288)
        </a>
        <button type="button" class="btn-secondary" id="ltReceiptBtn">View / Print Receipt</button>
        ${
          ['pending', 'confirmed'].includes(booking.status)
            ? `<button type="button" class="btn-danger-outline" id="ltCancelBtn">Booking Cancel Karo</button>`
            : ''
        }
        <button type="button" class="btn-secondary" id="ltNewBookingBtn" style="margin-left:auto;">+ Book Another Cab</button>
      </div>
    `;

    $('ltReceiptBtn')?.addEventListener('click', () => openReceiptModal(booking.id));
    $('ltCancelBtn')?.addEventListener('click', async () => {
      await cancelBooking(booking.id);
    });
    $('ltNewBookingBtn')?.addEventListener('click', () => {
      state.activeTrackingBookingId = null;
      renderLiveTracking();
      renderRouteSummaryAndMap();
    });

    startTrackingCabAnimation(booking);
  }

  // --- Create / Update Bookings ---
  let bookingSubmitting = false;
  async function handleBookingSubmit(e) {
    e.preventDefault();
    if (bookingSubmitting) return;
    const errEl = $('formError');
    errEl.hidden = true;

    const customerName = $('customerName').value.trim();
    const rawPhone = $('customerPhone').value.replace(/\D/g, '');
    const pickup = $('pickupInput').value.trim();
    const drop = $('dropInput').value.trim();

    const showErr = (msg) => {
      errEl.textContent = msg;
      errEl.hidden = false;
      errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    if (!pickup || !drop) return showErr('Pickup aur drop dono likho.');
    if (pickup.trim().toLowerCase() === drop.trim().toLowerCase()) return showErr('Pickup aur drop ek hi jagah hai — drop alag chuno.');
    if (customerName.length < 2) return showErr('Please enter passenger full name.');
    if (!/^[6-9]\d{9}$/.test(rawPhone.slice(-10)) || rawPhone.length !== 10) return showErr('Sahi 10 digit mobile number likho (6-9 se shuru).');

    let scheduledTime = 'Pick Up Now';
    if (state.scheduleType === 'scheduled') {
      const d = $('schedDate').value;
      const tm = $('schedTime').value;
      if (!d || !tm) return showErr('Pickup ki date aur time chuno.');
      if (new Date(`${d}T${tm}`).getTime() <= Date.now()) return showErr('Ye time nikal gaya hai — aage ka time chuno ya Now dabao.');
      scheduledTime = `${d} · ${tm}`;
    }

    const btn = $('confirmBookingBtn');
    if (btn.disabled) return;
    bookingSubmitting = true;
    btn.disabled = true;

    try {
      const data = await api('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone: `+91 ${rawPhone.slice(0, 5)} ${rawPhone.slice(5, 10)}`,
          pickup,
          drop,
          tripType: state.tripType,
          tripSubType: state.tripSubType,
          rentalPackage: state.rentalPackage,
          vehicleId: state.selectedVehicleId,
          distanceKm: state.route.distanceKm,
          durationMin: state.route.durationMin,
          scheduleType: state.scheduleType,
          scheduledTime,
          passengers: state.passengers,
          paymentMethod: state.paymentMethod === 'upi' ? 'upi' : 'cash',
          promoCode: '',
          notes: $('tripNotes').value.trim()
        })
      });

      const created = data.booking;
      const customerToken = data.customerToken || created.customerToken || '';
      if (customerToken) created.customerToken = customerToken;
      saveProfile(customerName, rawPhone.slice(-10));
      rememberBooking(created, customerToken);
      setNotifySeen(created.id, created.status || 'pending');
      try { localStorage.removeItem('rsNotifyDismissed'); } catch (e) {}
      refreshNotifyButtons();
      setTimeout(pollCustomerBookings, 3000);
      state.bookings.unshift(created);
      state.activeTrackingBookingId = created.id;
      renderLiveTracking();
      renderRouteSummaryAndMap();
      updateBadges();
      showToast(`Booking ho gayi! #${created.id} · OTP ${created.otp}. WhatsApp khulega, Send dabana hoga.`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Free WhatsApp route: opens prefilled chat to +91 8860518404; customer taps Send.
      // If the browser blocks the popup, the green WhatsApp button above remains as fallback.
      const waWin = window.open(buildWhatsAppUrl(buildBookingWhatsAppText(created)), '_blank', 'noopener,noreferrer');
      if (!waWin) showToast('WhatsApp apne aap nahi khula. Upar hare WhatsApp button ko dabao, phir Send karo.', 'info');
    } catch (err) {
      showErr(err.message || 'Could not complete booking. Please try again.');
    } finally {
      bookingSubmitting = false;
      btn.disabled = false;
    }
  }

  async function cancelBooking(id) {
    if (!confirm('Booking cancel karni hai?')) return;
    const reason = (prompt('Cancel ki wajah likho (optional)') || '').trim();
    try {
      const data = await api(`/api/bookings/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: tokenHeaders(id),
        body: JSON.stringify({ status: 'cancelled', reason, cancelReason: reason })
      });
      const updated = data.booking;
      if (customerTokenFor(id) && !updated.customerToken) updated.customerToken = customerTokenFor(id);
      const idx = state.bookings.findIndex((b) => b.id === id);
      if (idx >= 0) state.bookings[idx] = updated; else state.bookings.unshift(updated);
      rememberBooking(updated);
      setNotifySeen(updated.id, updated.status);
      renderLiveTracking(); renderMyRides(); updateBadges();
      showToast('Booking cancel ho gayi.', 'success');
    } catch (err) { showToast(err.message || 'Cancel nahi hua, call karo: +91 9810248288', 'error'); }
  }

  function updateBadges() {
    const activeCount = state.bookings.filter((b) =>
      ['pending', 'confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(b.status)
    ).length;
    const rBadge = $('activeRidesBadge');
    if (rBadge) { rBadge.textContent = String(activeCount); rBadge.hidden = activeCount === 0; }
  }

  // --- My Rides View ---
  function renderMyRides() {
    const grid = $('myRidesGrid');
    const byId = new Map();
    loadLocalBookings().forEach((b) => byId.set(b.id, b));
    state.bookings.forEach((b) => byId.set(b.id, { ...(byId.get(b.id) || {}), ...b, customerToken: b.customerToken || byId.get(b.id)?.customerToken || '' }));
    let list = [...byId.values()];
    if (state.ridesFilter === 'active') {
      list = list.filter((b) => ['pending', 'confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(b.status));
    } else if (state.ridesFilter !== 'all') {
      list = list.filter((b) => b.status === state.ridesFilter);
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Abhi koi booking nahi hai</h3>
          <p style="color:var(--text-muted);margin-bottom:16px;">Isi phone se ki gayi booking yahan dikhegi.</p>
          <button type="button" class="btn-primary" id="emptyBookBtn">Book a Cab Now</button>
        </div>
      `;
      $('emptyBookBtn')?.addEventListener('click', () => {
        state.activeTrackingBookingId = null;
        renderLiveTracking();
        switchView('rides');
      });
      return;
    }

    grid.innerHTML = list
      .map((b) => {
        const isActive = ['pending', 'confirmed', 'driver_arriving', 'arrived', 'in_progress'].includes(b.status);
        return `
          <div class="ride-card">
            <div class="ride-card-head">
              <span class="ride-id tabular">#${escapeHtml(b.id)}</span>
              <span class="status-pill status-${b.status}">${escapeHtml(statusLabel(b.status))}</span>
            </div>
            <div class="ride-route">
              <div class="ride-route-line"><span class="s-dot s-pickup" style="margin:0;"></span> ${escapeHtml(b.pickup)}</div>
              <div class="ride-route-line"><span class="s-dot s-drop" style="margin:0;"></span> ${escapeHtml(b.drop)}</div>
            </div>
            <div class="ride-meta-row">
              <span>🚘 ${escapeHtml(b.vehicleName)} · ${b.distanceKm} km</span>
              <span>${escapeHtml(b.scheduledTime || formatDateShort(b.createdAt))}</span>
            </div>
            <div class="ride-meta-row">
              <span>OTP: <strong style="color:var(--taxi-yellow);letter-spacing:0.12em;">${escapeHtml(b.otp)}</strong> · ${escapeHtml(b.driver?.name || 'Driver')}</span>
              <span class="ride-price tabular">${formatInr(b.fare?.total)} <small>andaaz</small></span>
            </div>
            ${
              b.rating
                ? `<div style="font-size:0.8rem;color:var(--taxi-yellow);">Your Rating: ${'★'.repeat(b.rating)}${'☆'.repeat(5 - b.rating)} ${b.feedback ? `<span style="color:var(--text-muted);">“${escapeHtml(b.feedback)}”</span>` : ''}</div>`
                : ''
            }
            <div class="ride-actions">
              ${isActive ? `<button type="button" class="btn-primary btn-sm" data-track="${b.id}">Track Live</button>` : ''}
              <button type="button" class="btn-secondary btn-sm" data-receipt="${b.id}">Receipt</button>
              <a class="btn-wa-solid btn-sm" href="${buildWhatsAppUrl(buildBookingWhatsAppText(b))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              ${b.status === 'completed' && !b.rating ? `<button type="button" class="btn-secondary btn-sm" data-rate="${b.id}">★ Rate</button>` : ''}
              <button type="button" class="btn-secondary btn-sm" data-rebook="${b.id}">Rebook</button>
              ${['pending', 'confirmed'].includes(b.status) ? `<button type="button" class="btn-danger-outline" data-cancel="${b.id}">Booking Cancel Karo</button>` : ''}
            </div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-track]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.activeTrackingBookingId = btn.dataset.track;
        renderLiveTracking();
        switchView('rides');
      })
    );
    grid.querySelectorAll('[data-receipt]').forEach((btn) =>
      btn.addEventListener('click', () => openReceiptModal(btn.dataset.receipt))
    );
    grid.querySelectorAll('[data-rate]').forEach((btn) =>
      btn.addEventListener('click', () => openRateModal(btn.dataset.rate))
    );
    grid.querySelectorAll('[data-rebook]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const b = state.bookings.find((x) => x.id === btn.dataset.rebook) || loadLocalBookings().find((x) => x.id === btn.dataset.rebook);
        if (!b) return;
        state.activeTrackingBookingId = null;
        state.tripType = b.tripType || 'local';
        state.tripSubType = b.tripSubType || 'oneway';
        if (b.vehicleId) state.selectedVehicleId = b.vehicleId;
        $('pickupInput').value = b.pickup;
        $('dropInput').value = b.drop;
        $('customerName').value = b.customerName;
        $('customerPhone').value = String(b.customerPhone || '').replace(/\D/g, '').slice(-10);
        document.querySelectorAll('.trip-mode-btn').forEach((m) => m.classList.toggle('active', m.dataset.trip === state.tripType));
        renderContextualBar();
        renderLiveTracking();
        switchView('rides');
        triggerEstimate();
        showToast('Route pre-filled — review and confirm your rebooking!', 'info');
      })
    );
    grid.querySelectorAll('[data-cancel]').forEach((btn) =>
      btn.addEventListener('click', () => cancelBooking(btn.dataset.cancel))
    );
  }

  // --- Modals ---  // --- Modals ---
  function openReceiptModal(bookingId) {
    const b = state.bookings.find((x) => x.id === bookingId) || loadLocalBookings().find((x) => x.id === bookingId);
    if (!b) return;
    state.receiptBookingId = bookingId;

    $('receiptContent').innerHTML = `
      <div class="receipt-paper">
        <div class="receipt-top">
          <div class="receipt-brand">
            <h4>RIDDHI SHIDDHI CAB SERVICE</h4>
            <small>Faridabad ↔ Greater Noida · All Colleges &amp; Knowledge Park</small>
            <div style="font-size:0.78rem;color:#475569;margin-top:4px;">
              Call: +91 9810248288 · WhatsApp: +91 8860518404
            </div>
          </div>
          <div class="receipt-meta">
            <div><strong>Booking #${escapeHtml(b.id)}</strong></div>
            <div>Date: ${escapeHtml(formatDateShort(b.createdAt))}</div>
            <div>Status: <strong style="text-transform:uppercase;">${escapeHtml(b.status)}</strong></div>
          </div>
        </div>

        <div class="receipt-otp-strip">
          <span><strong>Ride Start OTP</strong> (Share with driver at pickup)</span>
          <strong class="tabular">${escapeHtml(b.otp)}</strong>
        </div>

        <div class="receipt-grid">
          <div><small>Passenger</small><strong>${escapeHtml(b.customerName)}</strong><div>${escapeHtml(b.customerPhone)}</div></div>
          <div><small>Driver &amp; Cab</small><strong>${escapeHtml(b.driver?.name || 'Assigned')}</strong><div>${escapeHtml(b.driver?.vehicleModel || b.vehicleName || '')}${b.driver?.plate ? ' · ' + escapeHtml(b.driver.plate) : ''}</div></div>
          <div><small>Pickup</small><strong>${escapeHtml(b.pickup)}</strong></div>
          <div><small>Destination</small><strong>${escapeHtml(b.drop)}</strong></div>
          <div><small>Trip Details</small><strong>${escapeHtml((b.tripType || 'local').toUpperCase())} · ${b.distanceKm} km (${formatDuration(b.durationMin)})</strong></div>
          <div><small>Schedule &amp; Payment</small><strong>${escapeHtml(b.scheduledTime || 'Pick Up Now')} · ${paymentLabel(b.paymentMethod)}</strong></div>
        </div>

        <div class="receipt-fares">
          <div class="rf-row"><span>Base Fare (${escapeHtml(b.vehicleName)})</span><span class="tabular">${formatInr(b.fare?.baseFare)}</span></div>
          ${b.fare?.distanceFare ? `<div class="rf-row"><span>Distance Fare</span><span class="tabular">${formatInr(b.fare.distanceFare)}</span></div>` : ''}
          ${b.fare?.airportFee ? `<div class="rf-row"><span>Airport Allowance</span><span class="tabular">${formatInr(b.fare.airportFee)}</span></div>` : ''}
          ${b.fare?.driverAllowance ? `<div class="rf-row"><span>Driver Allowance</span><span class="tabular">${formatInr(b.fare.driverAllowance)}</span></div>` : ''}
          ${b.fare?.nightCharge ? `<div class="rf-row"><span>Night Allowance</span><span class="tabular">${formatInr(b.fare.nightCharge)}</span></div>` : ''}
          <div class="rf-row rf-total">          <div class="rf-row rf-total"><span>Andaaz kiraya — booking par confirm hoga</span><span class="tabular">${formatInr(b.fare?.total)}</span></div>
        </div>

        <div class="receipt-foot">
          <span>Thank you for choosing Riddhi Shiddhi Cab Service!</span>
          <span>WhatsApp: +91 8860518404 | Call: +91 9810248288</span>
        </div>
      </div>
    `;

    $('receiptModal').hidden = false;
  }

  function openRateModal(bookingId) {
    const b = state.bookings.find((x) => x.id === bookingId) || loadLocalBookings().find((x) => x.id === bookingId);
    if (!b) return;
    state.ratingBookingId = bookingId;
    state.ratingStars = 5;
    $('rateRideSummary').textContent = `${b.vehicleName} · Driver: ${b.driver?.name || 'Driver'} · Booking #${b.id}`;
    $('rateFeedback').value = '';
    updateStarButtons();
    $('rateModal').hidden = false;
  }

  function updateStarButtons() {
    document.querySelectorAll('#starPicker .star-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.star) <= state.ratingStars);
    });
  }

  // --- Initialization  // --- Initialization & Event Binding ---
  async function init() {
    try {
      state.config = await api('/api/config');

      // Set default corridor: Faridabad Sector 15 -> Greater Noida Knowledge Park III
      $('pickupInput').value = 'Faridabad Sector 15 (Metro / Market)';
      $('dropInput').value = 'Knowledge Park III (Sharda / GL Bajaj / ITS Hub)';

      // Default schedule date/time to 2 hours from now
      const soon = new Date(Date.now() + 2 * 3600 * 1000);
      $('schedDate').value = soon.toISOString().slice(0, 10);
      $('schedTime').value = `${String(soon.getHours()).padStart(2, '0')}:${String(soon.getMinutes()).padStart(2, '0')}`;

      setupAutocomplete('pickupInput', 'pickupMenu');
      setupAutocomplete('dropInput', 'dropMenu');
      state.scheduleType = 'now';
      document.querySelectorAll('.sched-btn').forEach((b) => b.classList.toggle('active', b.dataset.sched === 'now'));
      $('schedulePicker').hidden = true;
      $('schedDate').min = new Date().toISOString().slice(0, 10);

      prefillFromProfile();
      renderProfile();
      startCustomerNotifications();
      await fetchEstimate();
    } catch (err) {
      console.error('Init failed:', err);
      showToast('Server se jud nahi paya. Call / WhatsApp karo.', 'error');
    }
  }

  // --- Wire DOM Events ---
  document.querySelectorAll('.nav-tab, .mob-nav-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  $('brandHomeBtn').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('home');
  });
  $('homeRidesBtn')?.addEventListener('click', () => switchView('rides'));
  document.querySelectorAll('[data-home-drop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('pickupInput').value = 'Faridabad Sector 15 (Metro / Market)';
      $('dropInput').value = btn.dataset.homeDrop;
      switchView('rides');
      triggerEstimate();
    });
  });
  $('profileRidesBtn')?.addEventListener('click', () => switchView('rides'));
  $('profileSaveBtn')?.addEventListener('click', () => {
    const name = $('profileName').value.trim();
    const phone = $('profilePhone').value.replace(/\D/g, '').slice(-10);
    if (name.length < 2) return showToast('Naam likho', 'error');
    if (!/^[6-9]\d{9}$/.test(phone)) return showToast('Sahi 10 digit mobile number likho (6-9 se shuru)', 'error');
    saveProfile(name, phone);
    $('customerName').value = name;
    $('customerPhone').value = phone;
    showProfileSaved({ name, phone });
  });

  $('profileEditBtn')?.addEventListener('click', () => {
    showProfileForm();
    $('profileName')?.focus();
  });

  // Language toggle
  $('langToggleBtn').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'hi' : 'en';
    applyLanguage();
    showToast(state.lang === 'hi' ? 'Language switched to Hinglish!' : 'Language switched to English!', 'info');
  });

  // Trip Mode tabs
  document.querySelectorAll('.trip-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tripType = btn.dataset.trip;
      document.querySelectorAll('.trip-mode-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      // Trip type badalne par pickup/drop nahi badlega (customer ki jagah wahi rahegi)
      renderContextualBar();
      triggerEstimate();
    });
  });

  // GPS button
  $('useGpsBtn').addEventListener('click', () => {
    if (!navigator.geolocation) return showToast('GPS is phone mein nahi hai', 'error');
    showToast('Location dhoondh rahe hain...', 'info');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=16`);
        const d = await r.json();
        $('pickupInput').value = (d.display_name || 'Meri location').split(',').slice(0, 3).join(',');
      } catch (e) { $('pickupInput').value = 'Meri location'; }
      triggerEstimate();
      showToast('Location mil gayi', 'success');
    }, () => showToast('Location ki permission do', 'error'));
  });

  // Swap button
  $('swapRouteBtn').addEventListener('click', () => {
    const tmp = $('pickupInput').value;
    $('pickupInput').value = $('dropInput').value;
    $('dropInput').value = tmp;
    triggerEstimate();
  });

  // Schedule Toggle
  document.querySelectorAll('.sched-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scheduleType = btn.dataset.sched;
      document.querySelectorAll('.sched-btn').forEach((b) => b.classList.toggle('active', b === btn));
      $('schedulePicker').hidden = state.scheduleType !== 'scheduled';
      triggerEstimate();
    });
  });
  $('schedDate').addEventListener('change', () => triggerEstimate());
  $('schedTime').addEventListener('change', () => triggerEstimate());

  // Passenger Stepper
  $('paxMinus').addEventListener('click', () => {
    if (state.passengers > 1) {
      state.passengers--;
      $('passengerCountDisplay').textContent = String(state.passengers);
    }
  });
  $('paxPlus').addEventListener('click', () => {
    const maxSeats = (state.estimates.find((e) => e.vehicleId === state.selectedVehicleId) || { seats: 6 }).seats;
    if (state.passengers < maxSeats) {
      state.passengers++;
      $('passengerCountDisplay').textContent = String(state.passengers);
    } else {
      showToast(`Selected cab seats up to ${maxSeats} passengers. Choose a larger SUV for more.`, 'info');
    }
  });

  // Payment Pills
  document.querySelectorAll('.pay-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.paymentMethod = btn.dataset.pay === 'upi' ? 'upi' : 'cash';
      document.querySelectorAll('.pay-pill').forEach((b) => b.classList.toggle('active', b === btn));
      updateCheckoutSummary();
    });
  });

  // Quick WhatsApp Quote button  // Quick WhatsApp Quote button
  $('quickWaQuoteBtn').addEventListener('click', () => {
    window.open(buildWhatsAppUrl(buildQuoteWhatsAppText()), '_blank', 'noopener,noreferrer');
  });

  // Checkout Submit
  $('checkoutForm').addEventListener('submit', handleBookingSubmit);

  // Filter bars (My Rides & Admin)
  $('ridesFilterBar').querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ridesFilter = btn.dataset.filter;
      $('ridesFilterBar').querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderMyRides();
    });
  });

  // Poster Modal triggers  // Poster Modal triggers
  const openPoster = () => {
    $('posterModal').hidden = false;
  };
  $('openPosterBtn').addEventListener('click', openPoster);
  $('zoomPosterBtn')?.addEventListener('click', openPoster);

  // PWA Install & Service Worker — one-tap install banner on Home
  let deferredPrompt = window.__deferredInstallPrompt || null;
  const isStandaloneApp = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const installBanner = $('homeInstallBanner');
  const installSub = $('homeInstallSub');
  const ua = navigator.userAgent || '';
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isInAppBrowser = /FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(ua);
  const installHelpText = () => {
    if (isInAppBrowser) return 'Chrome mein kholo, phir 3 dot ⋮ dabao, phir "Install app" dabao';
    if (isIOS) return 'Neeche Share button dabao, phir "Add to Home Screen" dabao';
    return 'Chrome mein kholo, 3 dot ⋮ dabao, phir "Install app" dabao';
  };
  const lsFlag = (k) => { try { return localStorage.getItem(k) === '1'; } catch (err) { return false; } };
  const setLsFlag = (k) => { try { localStorage.setItem(k, '1'); } catch (err) {} };
  // Purana session wala band bhi permanent kar do
  try { if (sessionStorage.getItem('rsInstallDismissed') === '1') setLsFlag('rsInstallDismissed'); } catch (err) {}
  if (isStandaloneApp()) setLsFlag('rsCustomerAppInstalled');
  const refreshInstallBanner = () => {
    if (!installBanner) return;
    const dismissed = lsFlag('rsInstallDismissed');
    const installed = lsFlag('rsCustomerAppInstalled');
    if (isStandaloneApp() || dismissed || installed) {
      installBanner.hidden = true;
      if (isStandaloneApp() || installed) $('installAppBtn').style.display = 'none';
      return;
    }
    installBanner.hidden = false;
    if (installSub) {
      installSub.textContent = deferredPrompt
        ? 'Home screen par icon aa jayega, booking ek tap mein khulegi'
        : installHelpText();
    }
    $('nativeInstallBox').hidden = !deferredPrompt;
  };
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.__deferredInstallPrompt = e;
    refreshInstallBanner();
  });
  window.addEventListener('appinstalled', () => {
    setLsFlag('rsCustomerAppInstalled');
    deferredPrompt = null;
    window.__deferredInstallPrompt = null;
    refreshInstallBanner();
    showToast('App install ho gaya! Home screen se kholo.', 'success');
  });
  const promptInstall = async () => {
    if (!deferredPrompt) {
      // No native prompt (iOS / in-app browser / not yet installable): show steps.
      if (installSub) installSub.textContent = installHelpText();
      $('installModal').hidden = false;
      return;
    }
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    window.__deferredInstallPrompt = null;
    promptEvent.prompt();
    const choice = await promptEvent.userChoice.catch(() => null);
    if (choice && choice.outcome === 'accepted') {
      setLsFlag('rsCustomerAppInstalled');
      if (installBanner) installBanner.hidden = true;
      $('installAppBtn').style.display = 'none';
    } else {
      refreshInstallBanner();
    }
    $('nativeInstallBox').hidden = true;
  };
  $('homeInstallBtn')?.addEventListener('click', promptInstall);
  $('homeInstallClose')?.addEventListener('click', () => {
    setLsFlag('rsInstallDismissed'); // ✕ = permanent band, dobara nahi dikhega
    if (installBanner) installBanner.hidden = true;
  });
  $('installAppBtn').addEventListener('click', () => {
    if (deferredPrompt) { promptInstall(); return; }
    $('installModal').hidden = false;
  });
  $('triggerNativeInstallBtn').addEventListener('click', promptInstall);
  // Browser tab mein khula ho par app pehle se installed hai to banner hata do
  if (navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then((apps) => {
      if (apps && apps.length) { setLsFlag('rsCustomerAppInstalled'); refreshInstallBanner(); }
    }).catch(() => {});
  }
  // Show banner right away (instruction text), upgrade to one-tap when prompt arrives.
  refreshInstallBanner();

  // Receipt actions
  $('receiptPrintBtn').addEventListener('click', () => window.print());
  $('receiptWaBtn').addEventListener('click', () => {
    const b = state.bookings.find((x) => x.id === state.receiptBookingId) || loadLocalBookings().find((x) => x.id === state.receiptBookingId);
    if (b) window.open(buildWhatsAppUrl(buildBookingWhatsAppText(b)), '_blank', 'noopener,noreferrer');
  });

  // Rate Modal interactions
  $('starPicker').querySelectorAll('.star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ratingStars = Number(btn.dataset.star);
      updateStarButtons();
    });
  });

  $('rateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.ratingBookingId) return;
    try {
      const data = await api(`/api/bookings/${encodeURIComponent(state.ratingBookingId)}/rate`, {
        method: 'POST',
        headers: tokenHeaders(state.ratingBookingId),
        body: JSON.stringify({
          rating: state.ratingStars,
          feedback: $('rateFeedback').value.trim()
        })
      });
      const idx = state.bookings.findIndex((b) => b.id === state.ratingBookingId);
      if (customerTokenFor(state.ratingBookingId) && !data.booking.customerToken) data.booking.customerToken = customerTokenFor(state.ratingBookingId);
      if (idx >= 0) state.bookings[idx] = data.booking;
      rememberBooking(data.booking);
      $('rateModal').hidden = true;
      renderMyRides();
      showToast('Thank you for rating Riddhi Shiddhi Cab Service!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not submit rating', 'error');
    }
  });

  // Close modals
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $(btn.dataset.closeModal).hidden = true;
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => (m.hidden = true));
    }
  });

  init();
})();

  setInterval(async () => {
    try {
      const bid = localStorage.getItem('lastBookingId')||''; let tok=''; try { const lb=(JSON.parse(localStorage.getItem('rsMyBookings')||'[]')).find(x=>x.id===bid); tok=lb?.customerToken||''; } catch(e) {}
      const r = await fetch('/api/driver-location?booking='+encodeURIComponent(bid), { headers: tok ? { 'x-customer-token': tok } : {} }); const d = await r.json();
      if (d.location && Date.now() - d.location.at < 600000) {
        let el = document.getElementById('driverLiveBar');
        if (!el) { el = document.createElement('a'); el.id = 'driverLiveBar'; el.target = '_blank'; el.style.cssText = 'position:fixed;bottom:90px;left:16px;z-index:9998;background:#16a34a;color:#fff;border-radius:24px;padding:12px 16px;font-weight:700;text-decoration:none'; document.body.appendChild(el); }
        el.href = `https://maps.google.com/?q=${d.location.lat},${d.location.lon}`;
        el.textContent = '🚖 Driver live location dekho';
      } else { const el=document.getElementById('driverLiveBar'); if(el) el.remove(); }
    } catch (e) {}
  }, 15000);
