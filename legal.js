// Fill in your business details here. They appear on both legal pages.
const SELLER={name:'[COMPANY / OWNER NAME]',address:'[BUSINESS ADDRESS]',email:'[CONTACT EMAIL]',phone:'[PHONE]',tax:'[TAX NUMBER / MERSİS]'};
document.querySelectorAll('[data-seller]').forEach(e=>e.textContent=SELLER[e.dataset.seller]);
