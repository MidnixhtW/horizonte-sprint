
/* ===== Shop art: a distinct icon for every item in every store ===== */
/* Style: 24x24 line icons in the card's rarity color. class f = soft fill, class s = solid. */
const ART_G={
/* supplies */
cup:'<path class="f" d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4"/>',
arepa:'<ellipse class="f" cx="12" cy="13" rx="8.5" ry="6.5"/><path d="M7 11l2.5 3.5M10 9l4 5.5M14 8.5l3 4.5"/><path d="M9 4c0 1.5 1.5 1.5 1.5 3M13 3.5c0 1.5 1.5 1.5 1.5 3"/>',
clue:'<circle class="f" cx="10" cy="10" r="6"/><path d="M14.5 14.5L20.5 20.5"/><path d="M7.5 8.5a3 3 0 0 1 2.5-1.8"/>',
bulb:'<path class="f" d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M9 18h6M10 21h4"/>',
xolo:'<path class="f" d="M4 2l5 7h6l5-7v8c0 3-2 5-4 6l-1.5 5h-5L8 16c-2-1-4-3-4-6z"/><circle class="s" cx="9.5" cy="11.5" r="1.1"/><circle class="s" cx="14.5" cy="11.5" r="1.1"/><path d="M10.5 18.5h3M12 16v2.5"/>',
ticket:'<path class="f" d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 8v8" stroke-dasharray="2 2"/>',
net:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
mnet:'<circle class="f" cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16M6.5 6.5l11 11M17.5 6.5l-11 11"/><circle cx="12" cy="12" r="3"/>',
gift:'<rect class="f" x="4" y="10" width="16" height="10" rx="1"/><rect x="3" y="7" width="18" height="3" rx="1"/><path d="M12 7v13M12 7c-2-4-6-3.5-5-1.2S12 7 12 7zm0 0c2-4 6-3.5 5-1.2S12 7 12 7z"/>',
xpv:'<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path class="f" d="M12 8.3l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.3-2.3 1.3.5-2.5-1.8-1.7 2.5-.3z"/>',
pesos:'<rect class="f" x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 10v4M6 9.5v.01M18 14.5v.01"/>',
wings:'<ellipse cx="12" cy="4" rx="3.5" ry="1.3"/><path class="f" d="M12 9C10 6 5 5 2.5 7c0 5 4 9.5 9.5 11 5.5-1.5 9.5-6 9.5-11C19 5 14 6 12 9z"/><path d="M12 9v9M7 10.5c1 2 2.5 3.5 4 4.5M17 10.5c-1 2-2.5 3.5-4 4.5"/>',
bait:'<path d="M15 3v11a4.5 4.5 0 0 1-9 0v-1.5"/><path d="M6 12.5l-2 2"/><path class="f" d="M15 6c3 0 5 1.2 5 3s-2 2.2-4 1.6c-1.5-.4-1-2.2 0-2.4"/><circle class="s" cx="15" cy="3" r="1"/>',
bone:'<path class="f" d="M8.5 5.5a2.5 2.5 0 1 0-3 3l10 10a2.5 2.5 0 1 0 3-3 2.5 2.5 0 1 0-3-3l-4-4a2.5 2.5 0 1 0-3-3z"/>',
medbag:'<rect class="f" x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4.5h6V7M12 10.5v6M9 13.5h6"/>',
coupon:'<path class="f" d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M9.5 15l5-6"/><circle cx="9" cy="9.5" r="1.1"/><circle cx="15" cy="14.5" r="1.1"/>',
scratch:'<rect x="3" y="5" width="18" height="14" rx="2"/><rect class="f" x="6" y="8" width="12" height="5" rx="1"/><path d="M7 16h4M14 16h3"/><path d="M15 8.5l-3 4" stroke-dasharray="1.5 1.5"/>',
hpass:'<rect class="f" x="4" y="4" width="16" height="16" rx="3"/><path d="M7 15h10M9 15a3 3 0 0 1 6 0M12 8v1.5M8 10l1 1M16 10l-1 1"/>',
chest:'<path class="f" d="M4 11h16v8H4z"/><path d="M4 11a8 5 0 0 1 16 0M4 14h16M8 6.5v4.5M16 6.5v4.5"/><rect x="10.5" y="12.5" width="3" height="3.5" rx=".6"/>',
lotto:'<circle class="f" cx="7.5" cy="15.5" r="4.5"/><circle cx="16.5" cy="15.5" r="4.5"/><circle class="f" cx="12" cy="7.5" r="4.5"/><path d="M11 6.5l1-1v4M15.5 14.5h2l-1.5 3M6.5 14.5h2v3h-2"/>',
tome:'<path class="f" d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11M9 8h6M9 11h4"/>',
star:'<path class="f" d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
letter:'<rect class="f" x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3 7l9 7 9-7"/><circle class="s" cx="12" cy="15.5" r="2"/>',
whistle:'<path class="f" d="M3 11h11a5 5 0 1 1-5 5H5a2 2 0 0 1-2-2z"/><path d="M14 11V8h4v3M17 16v.01"/><path d="M19.5 5l1.5-1.5M20 8.5h1.5"/>',
keyring:'<circle cx="8" cy="8" r="4.5"/><path class="f" d="M11.5 11l6 6-1.5 1.5-1.5-1.5-1.5 1.5-1.5-1.5 1.5-1.5-3-3z"/><circle class="s" cx="8" cy="8" r="1.2"/>',
juice:'<path class="f" d="M6 8h12l-1.5 12h-9z"/><path d="M14 8l2-5h3M6.5 12h11"/><circle cx="9.5" cy="15" r=".8"/><circle cx="13" cy="17" r=".8"/>',
backpack:'<path class="f" d="M6 9a6 6 0 0 1 12 0v11H6z"/><path d="M9.5 5V3.5h5V5M6 13h12M10 13v2.5h4V13"/>',
suitcase:'<rect class="f" x="3" y="7" width="18" height="12" rx="2"/><path d="M9 7V5h6v2M7 7v12M17 7v12"/>',
books:'<rect class="f" x="4" y="14" width="16" height="5" rx="1"/><rect x="5.5" y="9" width="13" height="5" rx="1"/><rect class="f" x="7" y="4" width="10" height="5" rx="1"/><path d="M8 16.5h8M9 11.5h6"/>',
compass:'<circle class="f" cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/><circle class="s" cx="12" cy="12" r="1"/>',
medal:'<path d="M8 3l4 7 4-7"/><circle class="f" cx="12" cy="15" r="5.5"/><path d="M12 12l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>',
sneaker:'<path class="f" d="M3 17V8h4l2 3 4 1.5 6 1.5a2 2 0 0 1 2 2v1z"/><path d="M3 17h18v2H3zM9 11l-1.5 2M11.5 12l-1.5 2"/>',
stetho:'<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M10 12v3a4 4 0 0 0 8 0v-2"/><circle class="f" cx="18" cy="10.5" r="2.5"/>',
wrench:'<path class="f" d="M14.5 3.5a5 5 0 0 0-5.8 6.6L3.5 15.3a2 2 0 0 0 2.8 2.8l5.2-5.2a5 5 0 0 0 6.6-5.8l-3 3-2.6-.6-.6-2.6z"/>',
bigcrate:'<path class="f" d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9M7.5 6l9 4"/>',
swordpack:'<path class="f" d="M6 9a6 6 0 0 1 12 0v11H6z"/><path d="M12 8v8M9.5 13.5h5M12 16v2"/>',
/* weapons */
pen:'<path class="f" d="M16.5 3.5l4 4L9 19l-5 1 1-5z"/><path d="M14 6l4 4M5 15l4 4"/>',
binder:'<rect class="f" x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 3v18M5 8h-1.5M5 12h-1.5M5 16h-1.5M12 8h4M12 11h3"/>',
laser:'<rect class="f" x="3" y="13" width="11" height="4" rx="2" transform="rotate(-30 8.5 15)"/><path d="M14 10l7-4" stroke-dasharray="2 1.5"/><circle class="s" cx="21" cy="5.5" r="1.2"/>',
laser2:'<rect class="f" x="2" y="13" width="13" height="5" rx="2.5" transform="rotate(-30 8.5 15.5)"/><path d="M15 9.5l6-3.5M15.5 11.5l5.5-1M15 8l3.5-5"/>',
clipboard:'<rect class="f" x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3" rx="1"/><path d="M8 10h8M8 13.5h8M8 17h5"/>',
dict:'<path class="f" d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11M9.5 12l2-5 2 5M10.2 10.5h2.6"/>',
machete:'<path class="f" d="M20 3c-4 1-9 5-12 9l3 3c4-3 8-7 9-12z"/><path d="M8 12l-4.5 4.5a1.5 1.5 0 0 0 2 2L10 14M6 14l2 2"/>',
stapler:'<path class="f" d="M3 14h14l3-3c0-2-2-3-4-3H5a2 2 0 0 0-2 2z"/><path d="M3 17h17v2H3zM6 14v3"/>',
multitool:'<rect class="f" x="3" y="10" width="14" height="5" rx="2.5"/><path d="M14 10l6-6M11 10l-2-6M8 15l-3 5"/><circle class="s" cx="6" cy="12.5" r=".9"/>',
radio:'<rect class="f" x="7" y="7" width="10" height="14" rx="2"/><path d="M9 7l-2-5M10 11h4M10 14h4M10 17h4"/>',
batons:'<path class="f" d="M5 20l5-12 2 .8-5 12z"/><path class="f" d="M19 20l-5-12-2 .8 5 12z"/><path d="M9 11l2 .8M15 11l-2 .8"/>',
crowbar:'<path d="M18 3c2 0 3 2 2 3.5L8 20.5c-.8.8-2.5.5-3-.5"/><path d="M5 20c-1-1-.5-2.5.5-3"/><path d="M17 3l1 2"/>',
baton:'<path class="f" d="M4 20l12-12 2 2-12 12z"/><path d="M14 10l-2-2 2-2 2 2M17.5 5.5l2-2"/>',
stylus:'<path class="f" d="M17 3l4 4-11 11-4 1 1-4z"/><path d="M4 21l2-2M15 5l4 4"/><circle class="s" cx="19" cy="5" r=".9"/>',
torch:'<rect class="f" x="3" y="13" width="10" height="5" rx="1.5"/><path d="M13 15.5h3l2-1.5"/><path d="M19 11c1.5 1 2 2.5 1 4-1 1-2.5.5-3-.5"/><path d="M6 13V10h4v3"/>',
sword:'<path class="f" d="M19 3l2 2-10 10-2-2z"/><path d="M7 13l4 4M5 19l3-3M4 18l2 2"/>',
railgun:'<rect class="f" x="2" y="10" width="15" height="5" rx="1"/><path d="M17 11h5M17 14h5M6 15l-1 5h3l1-5M9 10V7h4v3"/>',
strap:'<path class="f" d="M3 9h18v6H3z"/><path d="M8 9v6M10 12h11"/><rect x="5" y="10.5" width="3" height="3"/>',
screwdriver:'<path class="f" d="M3 21l3-1 6-6-2-2-6 6z"/><path d="M12 12l7-7M19 5l2-2"/><path d="M8.5 13.5l2 2"/>',
pliers:'<path class="f" d="M9 14l-5 7M15 14l5 7"/><path d="M9 14l3-11 3 11z"/><circle cx="12" cy="12" r="1.2"/>',
rivet:'<path class="f" d="M3 7h12v6H7l-1 7H3z"/><path d="M15 9h4M19 8v3M8 13l1 3"/>',
drill:'<path class="f" d="M4 6h11v6H9l-1 8H5l.5-8H4z"/><path d="M15 8h3M18 7.5l3 1.5-3 1.5z"/>',
borescope:'<rect class="f" x="3" y="4" width="8" height="10" rx="1.5"/><path d="M7 14v3c0 3 4 3 4 0s4-3 4 0v1.5"/><circle cx="16" cy="20" r="1.5"/><circle cx="7" cy="9" r="2"/>',
usb:'<rect class="f" x="7" y="9" width="10" height="12" rx="2"/><rect x="9" y="3" width="6" height="6"/><path d="M10.5 5v1M13.5 5v1"/>',
popper:'<path class="f" d="M3 21l4-11 7 7z"/><path d="M14 4v2M18 6l-1.5 1.5M20 10h-2M16 12l2 2M11 8l1-2"/>',
hook:'<path d="M12 3v9"/><path class="f" d="M12 12a4 4 0 1 1-4 4"/><rect x="9.5" y="2" width="5" height="3" rx="1"/>',
axe:'<path d="M5 21L17 5"/><path class="f" d="M13 4c3-1 6 1 7 4l-4 3c-1-2-2-4-3-7z"/>',
jack:'<path class="f" d="M3 19h18v2H3z"/><path d="M6 19l6-8 6 8M8 15.5h8M12 11V5M9 5h6"/>',
slingshot:'<path class="f" d="M11 21V13"/><path d="M11 13L6 4M11 13l5-9M6 4c2 4 8 4 10 0"/><circle class="s" cx="11" cy="7.5" r="1.4"/>',
welder:'<path class="f" d="M4 5h16v8a8 8 0 0 1-16 0z"/><rect x="7" y="8" width="10" height="3.5" rx="1"/><path d="M12 18v3M9 21h6"/>',
blaster:'<path class="f" d="M3 8h13l2 3H8l-1 8H4l1-8H3z"/><path d="M18 9.5h3M16 6l2-2"/>',
lightsaber:'<path class="f" d="M5 19l3-3 2 2-3 3z"/><path d="M10 14L20 4" stroke-width="3"/>',
cannon:'<path class="f" d="M3 10l15-5 1.5 4.5L6 15z"/><circle cx="8" cy="17" r="3.5"/><path d="M19.5 7l2-.5"/>',
/* armor */
belt:'<rect class="f" x="2" y="9" width="20" height="6" rx="1"/><rect x="9" y="8" width="6" height="8" rx="1"/><path d="M12 10.5v3M4 12h3M17 12h3"/>',
padvest:'<path class="f" d="M8 3l4 3 4-3 3 3v15H5V6z"/><path d="M12 6v15M5 11h14M5 16h14"/>',
rainsuit:'<path class="f" d="M8 4h8l3 4v13h-5v-6h-4v6H5V8z"/><path d="M9 4c0 2 1.5 3 3 3s3-1 3-3"/><path d="M20 2v2M22 5v2M2 3v2"/>',
exo:'<circle cx="12" cy="4.5" r="2"/><path class="f" d="M8 8h8l1 6h-3l-1 7h-2l-1-7H7z"/><path d="M5 9l3 0M19 9l-3 0M5 9v6M19 9v6"/>',
hoodjacket:'<path class="f" d="M8 4c0-1 8-1 8 0l4 4-2 3-2-1v11H8V10l-2 1-2-3z"/><path d="M8 4c0 3 2 5 4 5s4-2 4-5M12 9v12"/>',
hivis:'<path class="f" d="M8 3l4 4 4-4 3 3v15H5V6z"/><path d="M5 12h14M5 16h14"/><path d="M12 7v14" stroke-dasharray="2 1.5"/>',
shield:'<path class="f" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 7v10M8 11h8"/>',
kneepad:'<path class="f" d="M7 4h10v8a5 5 0 0 1-10 0z"/><path d="M7 8h10M9 18v3M15 18v3"/><circle cx="12" cy="12" r="1.5"/>',
goggles:'<path class="f" d="M3 10h18v4a2 2 0 0 1-2 2h-4l-1.5-2h-3L9 16H5a2 2 0 0 1-2-2z"/><path d="M3 11l-1-1M21 11l1-1M6 12h3M15 12h3"/>',
fleece:'<path class="f" d="M8 4l4 2 4-2 4 4-2 3-2-1v11H8V10l-2 1-2-3z"/><path d="M12 6v15M10.5 8l1.5 1 1.5-1"/>',
parka:'<path class="f" d="M7 6c0-3 10-3 10 0l3 3-2 3-1-1v10H7V11l-1 1-2-3z"/><path d="M7 6c1 2 3 3 5 3s4-1 5-3M12 9v12M9 15h1.5M13.5 15H15"/>',
lifevest:'<path class="f" d="M7 3h3l2 4 2-4h3l2 4v11a3 3 0 0 1-3 3h-3V9h-2v12H8a3 3 0 0 1-3-3V7z"/><path d="M5 13h5M14 13h5"/>',
ruana:'<path class="f" d="M12 3l9 8-2 9H5l-2-9z"/><path d="M12 3v8M9 5l3 6 3-6M5 20v1.5M8 20v1.5M11 20v1.5M14 20v1.5M17 20v1.5"/>',
motovest:'<path class="f" d="M8 3l4 3 4-3 3 3v15H5V6z"/><path d="M12 6v15"/><path d="M8 12h2v4M14 12h2v2h-2v2h2"/>',
heavysuit:'<path class="f" d="M6 6l6-3 6 3v6l-1 9H7l-1-9z"/><path d="M6 9h12M6 12h12M9 15h6M12 3v6"/>',
aegis:'<circle class="f" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle class="s" cx="12" cy="12" r="1.5"/>',
earplugs:'<path class="f" d="M6 6a3 3 0 0 1 6 0v3a3 3 0 0 1-6 0z"/><path class="f" d="M13 13a3 3 0 0 1 6 0v3a3 3 0 0 1-6 0z"/><path d="M9 12v2c0 3 4 4 7 5"/>',
glove:'<path class="f" d="M7 21v-4l-3-5c-.8-1.3 1-2.5 2-1.5L8 12V5a1.3 1.3 0 0 1 2.5 0v5V4a1.3 1.3 0 0 1 2.5 0v6V5a1.3 1.3 0 0 1 2.5 0v6-4a1.3 1.3 0 0 1 2.5 0v8c0 3-2 6-3 6z"/><path d="M7 18h9"/>',
poncho:'<path class="f" d="M9 5h6l6 11-4 2H7l-4-2z"/><path d="M9 5c0-2 6-2 6 0M12 8v10"/><path d="M4 2v2M20 3v2M18 1v1.5"/>',
bomber:'<path class="f" d="M8 4l4 2 4-2 4 4-2 3-2-1v9l-2 2H10l-2-2v-9l-2 1-2-3z"/><path d="M12 6v15M8 4c1 2 7 2 8 0M9.5 14h1.5"/>',
respirator:'<path class="f" d="M5 9c2-4 12-4 14 0v3c0 4-3 7-7 7s-7-3-7-7z"/><circle cx="8.5" cy="14" r="2.5"/><circle cx="15.5" cy="14" r="2.5"/><path d="M9 9h6M3 10l2 1M21 10l-2 1"/>',
quilt:'<rect class="f" x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M3 14.5h18M9 5v14M15 5v14"/>',
cargovest:'<path class="f" d="M8 3l4 3 4-3 3 3v15H5V6z"/><path d="M12 6v15"/><rect x="6.5" y="12" width="4" height="4"/><rect x="13.5" y="12" width="4" height="4"/><path d="M6.5 13.3h4M13.5 13.3h4"/>',
survvest:'<path class="f" d="M8 3l4 3 4-3 3 3v15H5V6z"/><path d="M12 6v15M15 10l2 2M17 10l-2 2"/><rect x="6.5" y="14" width="4" height="3"/>',
coveralls:'<path class="f" d="M7 3h10v7l1 11h-4l-2-8-2 8H6l1-11z"/><path d="M7 7h10M9 3v4M15 3v4M10 10h4"/>',
padvest3:'<path class="f" d="M8 3l4 3 4-3 3 3v15H5V6z"/><path d="M12 6v15M5 10h14M5 14h14M5 18h14"/>',
keeper:'<path class="f" d="M6 21v-5l-2-4V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V4a1.5 1.5 0 0 1 3 0v7V5.5a1.5 1.5 0 0 1 3 0V15l-2 6z"/><path d="M6 17h9"/>',
arctic:'<path class="f" d="M8 4l4 2 4-2 4 4-2 3-2-1v11H8V10l-2 1-2-3z"/><path d="M12 11v6M9.5 12.5l5 3M14.5 12.5l-5 3"/>',
blanket:'<path class="f" d="M3 7h15a3 3 0 0 1 3 3v8H6a3 3 0 0 1-3-3z"/><path d="M3 11h15a3 3 0 0 1 3 3M6 15h12"/>',
wayuu:'<path class="f" d="M5 9h14l-1 12H6z"/><path d="M8 9c0-5 8-5 8 0M5 13h14M7 16l2 2 2-2 2 2 2-2 2 2"/>',
hexplate:'<path class="f" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8l3 1.7v3.6L12 15l-3-1.7V9.7z"/>',
nanosuit:'<path class="f" d="M9 3h6l3 4v14H6V7z"/><path d="M6 11l3-2 3 2 3-2 3 2M6 15l3-2 3 2 3-2 3 2M6 19l3-2 3 2 3-2 3 2"/>',
helmet:'<path class="f" d="M4 15a8 8 0 0 1 16 0v3H4z"/><path d="M4 18h16M12 7v5M8 15h8M2.5 18h19"/>',
/* charms */
carriel:'<path class="f" d="M4 9h16l-1 11H5z"/><path d="M8 9c0-5 8-5 8 0M4 13h16M10 13v3h4v-3"/>',
azabache:'<path d="M12 2v4"/><path class="f" d="M8 6h8v5l-1 4H9l-1-4z"/><path d="M9 15l3 6 3-6M10 9h1M13 9h1"/><circle class="s" cx="12" cy="18" r="1"/>',
coin:'<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9v6M10 10.5c.5-1.5 4-1.5 4 0s-4 1.5-4 3 3.5 1.5 4 0"/>',
whistle2:'<path class="f" d="M3 12h10a4.5 4.5 0 1 1-4.5 4.5H5a2 2 0 0 1-2-2z"/><path d="M13 12V9.5h3V12M7 7l1-4M10 7l2-3"/>',
scapular:'<path d="M9 3c-3 3-3 6-2 9M15 3c3 3 3 6 2 9"/><rect class="f" x="5" y="12" width="6" height="8" rx="1"/><rect class="f" x="13" y="12" width="6" height="8" rx="1"/><path d="M8 14.5v3.5M6.8 15.6h2.4M16 14.5v3.5M14.8 15.6h2.4"/>',
scapular2:'<path d="M12 2c-4 2-5 6-4 10M12 2c4 2 5 6 4 10"/><rect class="f" x="7" y="12" width="10" height="9" rx="1.5"/><path d="M12 14v5M10 16h4"/>',
patch:'<path class="f" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8 11h8M8 14h8" stroke-dasharray="1.5 1.5"/><path d="M12 6.5v2"/>',
patch2:'<circle class="f" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.5" stroke-dasharray="1.5 1.5"/><path d="M9 14l3-5 3 5z"/>',
shades:'<path d="M2 9h20M12 9v1"/><path class="f" d="M3 9h8v2a4 4 0 0 1-8 0zM13 9h8v2a4 4 0 0 1-8 0z"/>',
eldorado:'<circle class="f" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 5.5v1.5M12 17v1.5M5.5 12H7M17 12h1.5M7.4 7.4l1.1 1.1M15.5 15.5l1.1 1.1M16.6 7.4l-1.1 1.1M8.5 15.5l-1.1 1.1"/>',
rabbitfoot:'<circle cx="12" cy="4" r="2"/><path d="M12 6v2.5"/><path class="f" d="M12 8.5c3 0 5 2.5 5 6s-2 6.5-5 6.5-5-3-5-6.5 2-6 5-6z"/><path d="M10 18v2.5M12 18.5v2.5M14 18v2.5"/>',
holycard:'<rect class="f" x="5" y="3" width="14" height="18" rx="2"/><path d="M12 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM8.5 18c0-3 1.5-5.5 3.5-5.5s3.5 2.5 3.5 5.5z"/><path d="M9.5 6.2a3.5 3.5 0 0 1 5 0"/>',
flagpin:'<path d="M6 21V3"/><path class="f" d="M6 4h13v4.5H6z"/><path d="M6 8.5h13v2.5H6zM6 11h13v2.5H6z"/>',
poporo:'<path class="f" d="M12 8c5 0 7 4 7 7s-3 6-7 6-7-3-7-6 2-7 7-7z"/><path d="M10 8V4h4v4M12 4V2M8.5 15h7"/>',
hourglass:'<path d="M6 3h12M6 21h12"/><path class="f" d="M7 3c0 5 10 5 10 9s-10 4-10 9h10c0-5-10-5-10-9s10-4 10-9z"/>',
coins:'<ellipse class="f" cx="10" cy="17" rx="6" ry="2.5"/><path d="M4 17v-3c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v3"/><ellipse cx="10" cy="14" rx="6" ry="2.5"/><circle class="f" cx="17" cy="8" r="4"/><path d="M17 6.5v3"/>',
starbadge:'<circle class="f" cx="12" cy="12" r="9"/><path d="M12 6.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 14.7l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/>',
coinpeso:'<circle class="f" cx="12" cy="12" r="8.5"/><path d="M12 6v12M15 8.5c-1-1-6-1.2-6 1s6 1.5 6 4-5 2-6.5 1"/>',
penny:'<circle class="f" cx="12" cy="12" r="8.5"/><path d="M12 12c-2-2-4 0-2 2s2-2 2-2zm0 0c2-2 4 0 2 2s-2-2-2-2zm0 0c-2 2 0 4 2 2s-2-2-2-2zm0 0c2 2 0 4-2 2s2-2 2-2z"/>',
ring:'<circle class="f" cx="12" cy="15" r="6"/><circle cx="12" cy="15" r="3.5"/><path d="M9 7l3-4 3 4-3 2.5z"/>',
pocketbook:'<rect class="f" x="6" y="4" width="12" height="16" rx="1.5"/><path d="M9 4v16M11.5 9h4M11.5 12h3"/><path d="M14 4v4l1-1 1 1V4"/>',
dice:'<rect class="f" x="4" y="4" width="16" height="16" rx="3"/><circle class="s" cx="8.5" cy="8.5" r="1.3"/><circle class="s" cx="12" cy="12" r="1.3"/><circle class="s" cx="15.5" cy="15.5" r="1.3"/><circle class="s" cx="15.5" cy="8.5" r="1.3"/><circle class="s" cx="8.5" cy="15.5" r="1.3"/>',
carnival:'<path class="f" d="M3 8c3-2 15-2 18 0-.5 5-3.5 8-6 8-1.5 0-2-1.5-3-1.5S10.5 16 9 16c-2.5 0-5.5-3-6-8z"/><path d="M6.5 10.5l3 .5M17.5 10.5l-3 .5M12 6l1-3 2 2M12 6l-1-3-2 2"/>',
condor:'<path class="f" d="M12 10c-3-3-7-4-10-3 2 3 5 5 10 6 5-1 8-3 10-6-3-1-7 0-10 3z"/><path d="M12 13v4M10 17h4M10.5 10l1.5-3 1.5 3"/>',
shadowbox:'<rect class="f" x="3" y="4" width="18" height="16" rx="1"/><rect x="6" y="7" width="12" height="10"/><path d="M12 9l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 11.3l2-.3z"/>',
pocillo:'<path class="f" d="M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M4 8h12M7 5c0-1 1-1 1-2M11 5c0-1 1-1 1-2"/><circle class="s" cx="10" cy="13" r="1.5"/>',
fountainpen:'<path class="f" d="M15 3l6 6-8 8-5-1-1-5z"/><path d="M7 11l-4 10 10-4M3 21l6-6"/><circle cx="10" cy="14" r="1.2"/>',
trophywrench:'<path class="f" d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4c0 3 1 4 3 4M17 5h3c0 3-1 4-3 4M12 13v4M8 21h8l-1-4H9z"/><path d="M10 6h4"/>',
plaque:'<rect class="f" x="4" y="3" width="16" height="18" rx="2"/><path d="M12 6l2 4h-4zM8 13h8M8 16h8M9.5 18.5h5"/><circle cx="12" cy="8.5" r="0"/>',
handshake:'<path class="f" d="M2 11l4-4 4 2 3-1 3 1 4-2 2 2-6 7-2 1-3-2-4-1z"/><path d="M10 9l-2 3c1 1 2 1 3 0l2-2M13 14l2 2M11 15.5l1.5 1.5"/>',
machete2:'<path class="f" d="M21 3c-5 1-10 5-12 9l2.5 2.5c4-2 8.5-6.5 9.5-11.5z"/><path d="M9 12l-6 6 3 3 6-6M5 16l3 3"/><circle class="s" cx="15" cy="9" r=".9"/>',
flag:'<path d="M5 21V3"/><path class="f" d="M5 4h14v4H5z"/><path d="M5 8h14v2.5H5zM5 10.5h14V13H5z"/>',
star2:'<path class="f" d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/><path d="M12 8v5"/>',
/* mods */
wind:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/>',
firstaid:'<rect class="f" x="3" y="6" width="18" height="14" rx="2"/><path d="M12 9.5v7M8.5 13h7M9 6V4h6v2"/>',
battery:'<rect class="f" x="3" y="7" width="16" height="10" rx="2"/><path d="M19 10h2v4h-2M12 8.5l-3 4h3l-1 3"/>',
stopwatch:'<circle class="f" cx="12" cy="14" r="7"/><path d="M10 3h4M12 3v4M12 14l3-3M18 7l1.5-1.5"/>',
uturn:'<path d="M7 20V9a5 5 0 0 1 10 0v6"/><path d="M14 12l3 3 3-3"/><path class="f" d="M4 20h6v1.5H4z"/>',
chevrons:'<path d="M5 20l7-5 7 5M5 14.5l7-5 7 5M5 9l7-5 7 5"/>',
lens:'<circle class="f" cx="10" cy="10" r="6.5"/><path d="M14.7 14.7L19 19M10 6.5a3.5 3.5 0 0 1 3.5 3.5"/><path d="M19 19l2 2"/>',
clover:'<path class="f" d="M12 12C9 12 6 10 7 7.5S11 6 12 9c1-3 4-4 5-1.5S15 12 12 12c3 0 5 3 2.5 4S12 15 12 12c0 3-2 5-4.5 4S9 12 12 12z"/><path d="M12 12c1 4 2 6 4 9"/>',
snowflake:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/><circle class="f" cx="12" cy="12" r="2"/>',
openbook:'<path class="f" d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1zM21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z"/><path d="M15 10l3 3M18 10l-3 3"/>',
crosshair:'<circle class="f" cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/><circle class="s" cx="12" cy="12" r="1.2"/>',
dice2:'<rect class="f" x="2.5" y="8" width="11" height="11" rx="2"/><rect x="10.5" y="4" width="11" height="11" rx="2"/><circle class="s" cx="6" cy="11.5" r="1"/><circle class="s" cx="10" cy="15.5" r="1"/><circle class="s" cx="14" cy="7.5" r="1"/><circle class="s" cx="18" cy="11.5" r="1"/><circle class="s" cx="16" cy="9.5" r="1"/>',
heartdrop:'<path class="f" d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M12 9.5c-1.5 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.5-2-2-4z"/>',
hand:'<path class="f" d="M8 21c-2-2-4-5-4-8l1-1c1 0 2 1 3 3V5a1.3 1.3 0 0 1 2.5 0v6V3.5a1.3 1.3 0 0 1 2.5 0V11V4.5a1.3 1.3 0 0 1 2.5 0V12V7a1.3 1.3 0 0 1 2.5 0v7c0 4-2 7-4 7z"/>',
lockon:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><circle class="f" cx="12" cy="12" r="4"/><circle class="s" cx="12" cy="12" r="1.2"/>',
drone:'<rect class="f" x="8" y="10" width="8" height="5" rx="1.5"/><path d="M8 11L4 8M16 11l4-3M8 14l-4 3M16 14l4 3M2 7h4M18 7h4M2 18h4M18 18h4"/><circle class="s" cx="12" cy="12.5" r="1"/>',
megaphone:'<path class="f" d="M3 10v4h3l9 5V5L6 10z"/><path d="M6 14l1.5 5h2.5l-1.5-4.5M18 9c1 1 1 5 0 6M20 7c2 2.5 2 7.5 0 10"/>',
brokencrown:'<path class="f" d="M3 8l4 4 5-6 5 6 4-4-2 11H5z"/><path d="M12 6l-1 5 2 2-1 6"/>',
map:'<path class="f" d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/><path d="M16.5 10l3 3M19.5 10l-3 3"/>',
netshield:'<circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3v14M5 5l10 10M15 5L5 15"/><path class="f" d="M17 13l4 1.5v3c0 2-1.8 3.5-4 4-2.2-.5-4-2-4-4v-3z"/>',
clinicard:'<rect class="f" x="3" y="5" width="18" height="14" rx="2"/><path d="M8 9.5v5M5.5 12h5M13 10h5M13 13h4M13 16h3"/>',
ticketup:'<path class="f" d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M12 15V9M9.5 11.5L12 9l2.5 2.5"/>',
greca:'<path class="f" d="M7 11h10l-1.5 10h-7z"/><path d="M8 11l1-7h6l1 7M6 4h12M17 14h2l1 3-3 1M10.5 21v-3h3v3"/>',
moon:'<path class="f" d="M20 15A8 8 0 1 1 9 4a6.5 6.5 0 0 0 11 11z"/><path d="M15 4h3l-3 3h3M19.5 9H21l-1.5 1.5H21"/>',
paw:'<ellipse class="f" cx="12" cy="16" rx="4.5" ry="3.8"/><ellipse class="f" cx="6" cy="10.5" rx="1.8" ry="2.4"/><ellipse class="f" cx="9.5" cy="6.5" rx="1.8" ry="2.4"/><ellipse class="f" cx="14.5" cy="6.5" rx="1.8" ry="2.4"/><ellipse class="f" cx="18" cy="10.5" rx="1.8" ry="2.4"/>',
horseshoe:'<path class="f" d="M5 4h4v7a3 3 0 0 0 6 0V4h4v7a7 7 0 0 1-14 0z"/><path d="M7 7v.01M17 7v.01M6.5 12v.01M17.5 12v.01"/>',
dumbbell:'<path d="M7 12h10"/><rect class="f" x="3" y="8" width="4" height="8" rx="1"/><rect class="f" x="17" y="8" width="4" height="8" rx="1"/><path d="M1.5 10.5v3M22.5 10.5v3"/>',
padlock:'<rect class="f" x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
crown:'<path class="f" d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 16h14"/><circle class="s" cx="12" cy="12.5" r="1.2"/>',
tv:'<rect class="f" x="3" y="7" width="18" height="12" rx="2"/><path d="M8 3l4 4 4-4M8 22h8M10 11l4 2-4 2z"/>',
doubledown:'<path d="M6 4v12M2.5 12.5L6 16l3.5-3.5M15 4v12M11.5 12.5L15 16l3.5-3.5"/><path class="f" d="M3 19h16v2H3z"/>',
owl:'<path class="f" d="M5 4l3 3h8l3-3v10c0 4-3 7-7 7s-7-3-7-7z"/><circle cx="9" cy="11" r="2"/><circle cx="15" cy="11" r="2"/><path d="M11 14h2l-1 1.5z"/>',
sunbird:'<path class="f" d="M4 18a8 8 0 0 1 16 0z"/><path d="M12 6V3M5 9L3 7M19 9l2-2M2 18h20"/><path d="M9 13l2-1.5 1 1 3-2"/>',
check:'<rect class="f" x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3" rx="1"/><path d="M8.5 13l2.5 2.5 4.5-5"/>',
bubbles:'<path class="f" d="M3 5h12v8H8l-3 3v-3H3z"/><path d="M15 9h6v8h-2v3l-3-3h-6v-4"/>',
lungs:'<path d="M12 3v8M12 8c-1 2-3 2-3 2M12 8c1 2 3 2 3 2"/><path class="f" d="M9 7c-3 0-5 4-5 9 0 3 1 4 3 4s2-2 2-4zM15 7c3 0 5 4 5 9 0 3-1 4-3 4s-2-2-2-4z"/>',
heartplus:'<path class="f" d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M12 9v6M9 12h6"/>',
clock:'<circle class="f" cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/><path d="M3 4l3-1M21 4l-3-1"/>',
hazard:'<path class="f" d="M12 3l10 17H2z"/><path d="M12 9v5M12 16.5v.5"/>',
crackbook:'<path class="f" d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11M12 5l-2 3 3 2-2 3"/>',
apple:'<path class="f" d="M12 8c-2-2-7-1.5-7 4s3.5 9 5.5 8.5c.8-.2 1-.5 1.5-.5s.7.3 1.5.5C15.5 21 19 17 19 12s-5-6-7-4z"/><path d="M12 8c0-2 1-4 3-5M12 7c-1-1.5-3-2-4-1.5"/>',
binoculars:'<circle class="f" cx="7" cy="15" r="4"/><circle class="f" cx="17" cy="15" r="4"/><path d="M9 6h6M5 13l2-7h2l1 6M19 13l-2-7h-2l-1 6M10 13h4"/>',
storefront:'<path class="f" d="M4 10h16v10H4z"/><path d="M3 10l2-6h14l2 6c0 1.5-1.5 2.5-3 2.5s-3-1-3-2.5c0 1.5-1.5 2.5-3 2.5s-3-1-3-2.5c0 1.5-1.5 2.5-3 2.5S3 11.5 3 10M10 20v-5h4v5"/>',
calcheck:'<rect class="f" x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
momentum:'<circle class="f" cx="15" cy="13" r="6"/><path d="M2 9h6M3 13h5M2 17h6M15 10v3l2 2"/>',
goal:'<path d="M3 20V6h18v14"/><path class="f" d="M3 6l4 3h10l4-3"/><path d="M7 9v11M12 9v11M17 9v11M3 13h18M3 17h18" stroke-width=".9"/><circle class="s" cx="12" cy="17" r="1.6"/>',
/* spire agüeros */
chain:'<rect class="f" x="2" y="9" width="10" height="6" rx="3" transform="rotate(-30 7 12)"/><rect x="12" y="9" width="10" height="6" rx="3" transform="rotate(-30 17 12)"/><path d="M9.5 12.5l5-2.5"/>',
braid:'<path d="M5 3c0 4 14 5 14 9s-14 5-14 9M19 3c0 4-14 5-14 9s14 5 14 9"/><circle class="s" cx="12" cy="7.2" r="1"/><circle class="s" cx="12" cy="16.8" r="1"/>',
weak:'<circle class="f" cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2l-1 5 2 2-2 3 1 2"/>',
glass:'<path class="f" d="M7 3h10c0 6-2 9-5 9s-5-3-5-9z"/><path d="M12 12v8M8 21h8M5 2l2 3M19 2l-2 3"/>',
first:'<path class="f" d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
cross:'<path class="f" d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
ironclad:'<path class="f" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><circle class="s" cx="8" cy="8" r=".9"/><circle class="s" cx="16" cy="8" r=".9"/><circle class="s" cx="12" cy="17" r=".9"/><path d="M8 12h8"/>',
plusclock:'<circle class="f" cx="11" cy="13" r="7.5"/><path d="M11 9v4l2.5 1.5M19 2v5M16.5 4.5h5"/>',
mirror:'<ellipse class="f" cx="12" cy="9.5" rx="6" ry="7"/><path d="M12 16.5V22M9 22h6M9.5 7l2-2M10 10l4-4"/>',
numbers:'<rect class="f" x="3" y="5" width="18" height="14" rx="2"/><path d="M6.5 10l1.5-1v6M10.5 9.5c1-1.5 3-1 3 .5 0 1.5-3 3-3 5h3M16 9h2.5l-1.5 2c1.5 0 2 1 2 2s-1 2-2.5 1.5"/>',
fang:'<path class="f" d="M3 5h18c0 4-2 6-5 6l-1.5 7-1.5-7h-2L9.5 18 8 11c-3 0-5-2-5-6z"/>',
metronome:'<path class="f" d="M9 3h6l4 18H5z"/><path d="M12 17l5-11M7.5 16h9"/>',
note:'<path d="M9 18V5l11-2v13"/><circle class="f" cx="6.5" cy="18" r="2.5"/><circle class="f" cx="17.5" cy="16" r="2.5"/>',
blessing:'<path class="f" d="M12 21c-4-3-7-6-7-10l3-1 4 4 4-4 3 1c0 4-3 7-7 10z"/><path d="M12 2v7M9 4.5h6"/>',
laststand:'<path d="M6 21V3"/><path class="f" d="M6 4c4-2 7 2 13 0v9c-6 2-9-2-13 0z"/><path d="M3 21h8"/>',
hoard:'<ellipse class="f" cx="12" cy="18" rx="8" ry="3"/><path d="M5 17c0-4 3-7 7-7s7 3 7 7"/><circle cx="9" cy="12" r="2"/><circle cx="14" cy="10" r="2"/><circle cx="12" cy="6.5" r="2"/>',
speed:'<path class="f" d="M5 17V8h4l2 3 4 1.5 5 1.5a2 2 0 0 1 2 2v1z"/><path d="M5 17h17v2H5zM1 10h3M2 13h2"/>',
heal:'<path class="f" d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M7 12h3l1.5-3 2 5 1.5-2H17"/>'
};
const ART_TIER={bronze:"#d08a4a",silver:"#cbd5e1",gold:"#fbbf24",platinum:"#a5f3fc",diamond:"#7dd3fc"};
const ART_ITEM={coffee:"cup",mre:"arepa",intel:"clue",hook:"bulb",wingman:"xolo",wing:"xolo",pass:"ticket",net:"net",mnet:"mnet"};
const ART_GEAR={pen:"pen",binder:"binder",laser:"laser",belt:"belt",vest:"padvest",mopp:"rainsuit",quantum:"carriel",exo:"exo",stim:"azabache",coin:"coin",star:"star2",whistle:"whistle",
 wrench:"wrench",clip:"clipboard",goldafh:"dict",apecs:"hoodjacket",plate:"hivis",tags:"scapular",patch:"patch",shades:"shades",saber:"machete",shield:"shield",cmsaf:"eldorado",
 stapler:"stapler",multitool:"multitool",lmr:"radio",wands:"batons",crashbar:"crowbar",baton:"baton",stylus:"stylus",plasma:"torch",excalibur:"sword",railgun:"railgun",
 kneepads:"kneepad",eyepro:"goggles",pcu:"fleece",goretex:"parka",lpu:"lifevest",ghillwrap:"ruana",iotv:"motovest",bombarmor:"heavysuit",aegis:"aegis",
 rabbitfoot:"rabbitfoot",compass:"compass",creedcard:"holycard",guidonpin:"flagpin",oldtags:"scapular2",gremwhistle:"whistle2",bronzestar:"poporo",hourglass:"hourglass",coinset:"coins",chiefstar:"starbadge",
 gw0:"strap",gw1:"screwdriver",gw2:"pliers",gw3:"rivet",gw4:"drill",gw5:"borescope",gw6:"usb",gw7:"popper",gw8:"hook",gw9:"axe",gw10:"jack",gw11:"slingshot",gw12:"laser2",gw13:"welder",gw14:"blaster",gw15:"lightsaber",gw16:"cannon",
 ga0:"earplugs",ga1:"glove",ga2:"poncho",ga3:"bomber",ga4:"respirator",ga5:"quilt",ga6:"cargovest",ga7:"survvest",ga8:"coveralls",ga9:"padvest3",ga10:"keeper",ga11:"arctic",ga12:"blanket",ga13:"wayuu",ga14:"hexplate",ga15:"nanosuit",ga16:"helmet",
 gc0:"patch2",gc1:"coinpeso",gc2:"penny",gc3:"ring",gc4:"pocketbook",gc5:"dice",gc6:"carnival",gc7:"condor",gc8:"shadowbox",gc9:"pocillo",gc10:"fountainpen",gc11:"trophywrench",gc12:"plaque",gc13:"handshake",gc14:"machete2",gc15:"flag"};
const ART_MOD={secondwind:"wind",medkit:"firstaid",overcharge:"battery",quickdraw:"stopwatch",comeback:"uturn",combo:"chevrons",scholar:"lens",clover:"clover",freeze:"snowflake",raider:"openbook",hunter:"crosshair",dice:"dice2",
 siphon:"heartdrop",steady:"hand",autoaim:"lockon",recon:"drone",hype:"megaphone",bossbreaker:"brokencrown",treasure:"map",netsaver:"netshield",clinicpass:"clinicard",passboost:"ticketup",coffeemaker:"greca",rested:"moon",
 bigbounty:"paw",luckystreak:"horseshoe",drillpay:"dumbbell",lockbonus:"padlock",dice:"medal",comboking:"crown",quizhost:"tv",quizdd:"doubledown",nightowl:"owl",earlybird:"sunbird",assessor:"check",briefer:"bubbles",survivor:"lungs",
 extraheart:"heartplus",timebank:"clock",survpay:"hazard",shockpay:"crackbook",tutor:"apple",scoutluck:"binoculars",chestluck:"storefront",reportin:"calcheck",momentum:"momentum",mxbonus:"goal"};
const ART_DOC={chain:"chain",interleave:"braid",weakpoint:"weak",glass:"glass",first:"first",medic:"cross",ironclad:"ironclad",qm:"storefront",speed:"speed",overtime:"plusclock",ward:"mirror",numbers:"numbers",
 veteran:"medal",hoarder:"hoard",laststand:"laststand",recon:"binoculars",vamp:"fang",discipline:"metronome",tempo:"note",blessing:"blessing"};
const ART_KIT={kdeploy:"suitcase",kboard:"books",krecon:"compass",ksurv:"medbag",kelite:"medal",kpt:"sneaker",kclinic:"stetho",khangar:"wrench",kcapture:"mnet",kmega:"bigcrate",starter:"backpack",bosskit:"swordpack",
 fieldhosp:"medbag",hosppro:"medbag",coupon:"coupon",drone:"whistle",warp:"keyring",stimpack:"juice",xp500:"star",xp1500:"letter",care10:"gift"};
const artSvg=(g,col)=>`<svg viewBox="0 0 24 24" aria-hidden="true"${col?` style="color:${col}"`:""}>${ART_G[g]||ART_G.bigcrate}</svg>`;
const artPair=(a,b)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-.5 4.5) scale(.6)" stroke-width="2.5">${ART_G[a]}</g><g transform="translate(10 4.5) scale(.6)" stroke-width="2.5">${ART_G[b]}</g><path d="M11.2 10.7v2.6M9.9 12h2.6"/></svg>`;
const artBadge=t=>t?`<span class="pqty">${t}</span>`:"";
const qtyOf=s=>{const m=String(s).match(/\((\d[\d,]*)/)||String(s).match(/(\d+)-pack/);return m?"×"+m[1]:""};
const tierOf=n=>{const m=/bronze|silver|gold|platinum|diamond/i.exec(n);return m?ART_TIER[m[0].toLowerCase()]:""};
/* Supplies, boosters and San Andresito deals */
function boostArt(k,n,d){n=n||"";
  if(ART_KIT[k])return artSvg(ART_KIT[k]);
  const kit=/^z?k([a-z]+?)(field|depot)$/.exec(k);
  if(kit){const ks=Object.keys(ART_ITEM);for(const a of ks)if(kit[1].startsWith(a)&&ART_ITEM[kit[1].slice(a.length)])return artPair(ART_ITEM[a],ART_ITEM[kit[1].slice(a.length)])+artBadge(kit[2]==="depot"?"Depot":"Field")}
  if(/Horizonte Pass/i.test(n))return artSvg("hpass")+artBadge(qtyOf(n));
  if(/scratch/i.test(n))return artSvg("scratch",tierOf(n))+artBadge(qtyOf(n));
  if(/lottery/i.test(n))return artSvg("lotto")+artBadge(qtyOf(n)||(/10-pack/.test(n)?"×10":""));
  if(/mystery crate/i.test(n))return artSvg("chest",tierOf(n));
  if(/XP voucher|XP booster/i.test(n))return artSvg("xpv")+artBadge(qtyOf(n));
  if(/Pesos (voucher|booster)/i.test(n))return artSvg("pesos")+artBadge(qtyOf(n));
  if(/ángel|angel/i.test(n))return artSvg("wings")+artBadge(qtyOf(n));
  if(/bait/i.test(n))return artSvg("bait")+artBadge(qtyOf(n));
  if(/care package/i.test(n))return artSvg("gift")+artBadge(qtyOf(n));
  if(/treat/i.test(n))return artSvg("bone")+artBadge(qtyOf(n)||((/(\d+) treats/.exec(d||"")||[])[1]?"×"+/(\d+) treats/.exec(d)[1]:""));
  if(/tome/i.test(n))return artSvg("tome")+artBadge(qtyOf(n));
  const it=/^[bzd]?(coffee|mre|intel|hook|wingman|wing|pass|net|mnet)(\d+)?$/.exec(k)||/^(mnet|pass)(\d)$/.exec(k);
  if(it){const q=(/(\d+)/.exec(d||"")||[])[1];return artSvg(ART_ITEM[it[1]])+artBadge(q?"×"+q:"")}
  return artSvg("bigcrate")}
function itemArt(type,k){
  if(type==="i")return artSvg(ART_ITEM[k]||"bigcrate");
  if(type==="c")return artSvg("gift");
  if(type==="g"){const m=/^(g[wac]\d+)([tp])$/.exec(k),base=m?m[1]:k;return artSvg(ART_GEAR[base]||({weapon:"sword",armor:"shield",charm:"star2"})[(GEAR[k]||{}).slot])+artBadge(m?(m[2]==="t"?"★":"★★"):"")}
  if(type==="md"){const M=MODS[k]||{},base=M.base||k;return artSvg(ART_MOD[base]||"battery")}
  if(type==="b"){const B=BOOSTS[k]||{};return boostArt(k,B.n,B.d)}
  if(type==="bm"){const o=BMPOOL.find(x=>x.k===k)||{};if(o.look)return lookPrev(o.look);if(o.k&&o.k[0]==="d"&&BOOSTS[o.k.slice(1)])return itemArt("b",o.k.slice(1));
    return ({xp2:()=>artSvg("xpv")+artBadge("×30"),cash2:()=>artSvg("pesos")+artBadge("×30"),bait:()=>artSvg("bait")+artBadge("×5"),revive:()=>artSvg("wings"),mnet3:()=>artSvg("mnet")+artBadge("×3"),treat5:()=>artSvg("bone")+artBadge("×5"),pass2:()=>artSvg("ticket")+artBadge("×2")}[k]||(()=>artSvg("bigcrate")))()}
  if(type==="doc")return artSvg(ART_DOC[k]||"first");
  return artSvg("bigcrate")}
/* Art for any shop code like "g:pen" (used by the deal of the day) */
function codeArt(code){const[t,k]=String(code).split(":");if(t==="l")return lookPrev(k);if(t==="p")return `<canvas class="pcv" data-petp="${k}" width="18" height="18"></canvas>`;
  if(t==="th"||t==="ui"||t==="ar"||t==="or")return artSvg("map");return itemArt(t==="u"?"g":t,k)}
/* Rename the few leftover sci-fi/military items so they fit the barrio */
(function(){const ren=(o,k,n,d)=>{if(o&&o[k]){o[k].n=n;if(d)o[k].d=d}};
  ren(GEAR,"quantum","Carriel paisa");ren(GEAR,"stim","Azabache de la suerte");ren(GEAR,"exo","Chaqueta de cuero");
  [BOOSTS,typeof BXSUP!=="undefined"?BXSUP:null].forEach(O=>{if(!O)return;
    ren(O,"drone","Silbato de Xolo");ren(O,"warp","Llavero de la suerte");
    if(O.stimpack){O.stimpack.n="Jugo de lulo";O.stimpack.d="Fresh lulo juice. Instantly restores full HP.";O.stimpack.f=()=>{st.hp=maxHP();toast("¡Qué rico! Jugo de lulo: HP fully restored.")}}
    ren(O,"xp1500","Carta de recomendación")});
  /* San Andresito copies boosters by value, so refresh those copies too */
  BMPOOL.forEach(o=>{const B=o.k&&o.k[0]==="d"&&BOOSTS[o.k.slice(1)];if(B){o.n=B.n+" (black market)";o.f=B.f}})})();
/* What kind of supply a booster card is, instead of calling everything a "Booster" */
function boostTag(k){const B=BOOSTS[k]||{},n=B.n||"";
  if(/^z?k[a-z]+(field|depot)$/.test(k)||/^k|starter|bosskit/.test(k)||/kit/i.test(n))return "Kit";
  if(/XP voucher|XP booster|Pesos (voucher|booster)/i.test(n))return "Voucher";
  if(/Horizonte Pass/i.test(n))return "Pass XP";
  if(/scratch|lottery|mystery crate/i.test(n))return "Luck";
  if(/care package/i.test(n))return "Mystery";
  if(/ángel|angel/i.test(n))return "Protection";
  if(/treat/i.test(n))return "Pet";
  if(/bait/i.test(n))return "Bait";
  if(/coupon/i.test(n))return "Coupon";
  if(/tome|^xp\d/i.test(n+k)||/Bonus XP|Carta/.test(n))return "XP";
  if(/fieldhosp|hosppro|stimpack/.test(k))return "Healing";
  return "Bundle"}
/* A supply-tent row with its picture on the left */
const lrowArt=(art,n,d,act)=>`<div class="item liart-row"><span class="liart">${art}</span><div style="min-width:0;flex:1"><b>${esc(n)}</b><div class="small muted">${esc(d)}</div></div>${act}</div>`;

