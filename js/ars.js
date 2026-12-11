/* ASSURICH Referrer Scheme (ARS): the app address is set only here. */
window.ARS_APP_URL = "https://ars.assurich.com";
document.querySelectorAll("[data-ars-link]").forEach(link => { link.href = window.ARS_APP_URL; });
